import Dexie, { type Table } from "dexie";
import { isModuleId, type ModuleId } from "../app/modules";
import { validCivilDay } from "../shared/civil-day";
import { queuedMutation, type Repository } from "../shared/repository";
import { trackTransaction, writesFrozen } from "../pwa/write-barrier";
import { saves } from "./index";
export type ModulePreference = {
  id: ModuleId;
  pinned: boolean;
  order: number;
  updatedAt: number;
};
export type DailySelection = {
  id: string;
  module: "quran" | "dua";
  localDay: string;
  recordId: string;
  edition: string;
  shown: boolean;
  selectedAt: number;
};
export type ModuleBackup = {
  format: "zaad-modules";
  version: 1;
  exportedAt: string;
  data: { preferences: ModulePreference[]; dailySelections: DailySelection[] };
};
export class ModuleDatabase extends Dexie {
  preferences!: Table<ModulePreference>;
  dailySelections!: Table<DailySelection>;
  constructor(name = "zaad-modules") {
    super(name);
    this.use({
      stack: "dbcore",
      name: "zaad-module-commit-barrier",
      create: (down) => ({
        ...down,
        transaction(stores, mode, options) {
          if (mode === "readwrite" && writesFrozen())
            throw Error("update.locked");
          const transaction = down.transaction(stores, mode, options);
          if (mode === "readwrite")
            trackTransaction(transaction as IDBTransaction);
          return transaction;
        },
      }),
    });
    this.version(1).stores({
      preferences: "id",
      dailySelections: "id,module,localDay",
    });
  }
}
// Dexie opens lazily on first use; no existing database is migrated or reset.
export const moduleDb = new ModuleDatabase();
const keysExactly = (record: Record<string, unknown>, keys: string[]) =>
  Object.keys(record).length === keys.length &&
  keys.every((key) => Object.hasOwn(record, key));
const finite = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;
export function validateModuleBackup(raw: unknown): ModuleBackup {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw Error("storage.module.invalid");
  const b = raw as Record<string, unknown>;
  if (
    !keysExactly(b, ["format", "version", "exportedAt", "data"]) ||
    b.format !== "zaad-modules" ||
    b.version !== 1 ||
    typeof b.exportedAt !== "string" ||
    !Number.isFinite(Date.parse(b.exportedAt))
  )
    throw Error("storage.module.invalid");
  if (!b.data || typeof b.data !== "object" || Array.isArray(b.data))
    throw Error("storage.module.invalid");
  const data = b.data as Record<string, unknown>;
  if (!keysExactly(data, ["preferences", "dailySelections"]))
    throw Error("storage.module.invalid");
  for (const table of ["preferences", "dailySelections"]) {
    const rows = data[table];
    if (!Array.isArray(rows) || rows.length > 20000)
      throw Error("storage.module.invalid");
    const ids = new Set();
    for (const row of rows) {
      if (
        !row ||
        typeof row !== "object" ||
        Array.isArray(row) ||
        typeof row.id !== "string" ||
        ids.has(row.id)
      )
        throw Error("storage.module.invalid");
      ids.add(row.id);
      if (table === "preferences") {
        if (
          !keysExactly(row, ["id", "pinned", "order", "updatedAt"]) ||
          !isModuleId(row.id) ||
          typeof row.pinned !== "boolean" ||
          !finite(row.order) ||
          !finite(row.updatedAt)
        )
          throw Error("storage.module.invalid");
      } else if (
        !keysExactly(row, [
          "id",
          "module",
          "localDay",
          "recordId",
          "edition",
          "shown",
          "selectedAt",
        ]) ||
        !["quran", "dua"].includes(row.module) ||
        !validCivilDay(row.localDay) ||
        row.id !== `${row.module}:${row.localDay}` ||
        typeof row.recordId !== "string" ||
        !/^[A-Za-z0-9._:-]{1,160}$/.test(row.recordId) ||
        typeof row.edition !== "string" ||
        !/^[A-Za-z0-9._+-]{1,64}$/.test(row.edition) ||
        typeof row.shown !== "boolean" ||
        !finite(row.selectedAt)
      )
        throw Error("storage.module.invalid");
    }
  }
  return JSON.parse(JSON.stringify(raw)) as ModuleBackup;
}
export function parseModuleBackup(text: string) {
  if (new Blob([text]).size > 2 * 1024 * 1024)
    throw Error("storage.module.tooLarge");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw Error("storage.module.invalid");
  }
  return validateModuleBackup(data);
}
export class ModuleRepositories {
  preferences: Repository<ModulePreference>;
  constructor(readonly database = moduleDb) {
    this.preferences = {
      get: (id) => database.preferences.get(id),
      list: () => database.preferences.toArray(),
      put: (preference) => {
        const b = validateModuleBackup({
          format: "zaad-modules",
          version: 1,
          exportedAt: new Date().toISOString(),
          data: { preferences: [preference], dailySelections: [] },
        });
        return queuedMutation(() =>
          database.preferences.put(b.data.preferences[0]),
        );
      },
    };
  }
  async exportBackup(): Promise<ModuleBackup> {
    // Never call from inside an already enqueued mutation.
    await saves.drain();
    return this.database.transaction("r", this.database.tables, async () => ({
      format: "zaad-modules",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        preferences: await this.database.preferences.toArray(),
        dailySelections: await this.database.dailySelections.toArray(),
      },
    }));
  }
  async restore(text: string) {
    const backup = parseModuleBackup(text); // Validate everything before any write.
    const outcome = await queuedMutation(async () => {
      try {
        const imported = await this.database.transaction(
          "rw",
          this.database.tables,
          async () => {
            let imported = 0;
            for (const name of ["preferences", "dailySelections"] as const) {
              const table = this.database.table(name);
              for (const row of backup.data[name]) {
                const existing = await table.get(row.id);
                if (existing) {
                  const same =
                    Object.keys(row).every(
                      (key) =>
                        JSON.stringify(existing[key]) ===
                        JSON.stringify(
                          (row as unknown as Record<string, unknown>)[key],
                        ),
                    ) &&
                    Object.keys(existing).length === Object.keys(row).length;
                  if (!same) throw Error("storage.module.conflict");
                } else {
                  await table.add(row);
                  imported++;
                }
              }
            }
            return imported;
          },
        );
        return { ok: true as const, imported };
      } catch (error) {
        return { ok: false as const, error };
      }
    });
    // A failed import has fully rolled back; keep read-only exports/navigation recoverable.
    if (!outcome.ok) throw outcome.error;
    return outcome.imported;
  }
  // Foundation only: callers must supply a publishable selection, never unapproved text.
  rememberSelection(selection: DailySelection) {
    const backup = validateModuleBackup({
      format: "zaad-modules",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: { preferences: [], dailySelections: [selection] },
    });
    return queuedMutation(() =>
      this.database.transaction(
        "rw",
        this.database.dailySelections,
        async () => {
          const prior = await this.database.dailySelections.get(selection.id);
          if (prior) return prior; // Same local day must not silently replace an existing choice.
          await this.database.dailySelections.add(
            backup.data.dailySelections[0],
          );
          return backup.data.dailySelections[0];
        },
      ),
    );
  }
}
export const moduleRepositories = new ModuleRepositories();
