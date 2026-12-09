import { beforeEach, afterEach, expect, it } from "vitest";
import {
  ModuleDatabase,
  ModuleRepositories,
  parseModuleBackup,
  validateModuleBackup,
  type ModuleBackup,
} from "./modules";
import { db, seed, exportBackup, validateBackup, saves } from "./index";
import { editorialDb } from "../features/review/review-db";
import {
  freezeWrites,
  prepareUpdate,
  releaseUpdate,
} from "../pwa/write-barrier";
let database: ModuleDatabase, repository: ModuleRepositories;
const fixture = (): ModuleBackup => ({
  format: "zaad-modules",
  version: 1,
  exportedAt: "2026-12-09T12:00:00Z",
  data: {
    preferences: [
      { id: "personal_duas", pinned: true, order: 1, updatedAt: 1 },
    ],
    dailySelections: [
      {
        id: "quran:2026-12-09",
        module: "quran",
        localDay: "2026-12-09",
        recordId: "fixture-only",
        edition: "test-1",
        shown: true,
        selectedAt: 1,
      },
    ],
  },
});
beforeEach(async () => {
  freezeWrites(false);
  await saves.enqueue(async () => {});
  await seed();
  database = new ModuleDatabase(`m04-test-${crypto.randomUUID()}`);
  repository = new ModuleRepositories(database);
});
afterEach(async () => {
  freezeWrites(false);
  await saves.enqueue(async () => {});
  await database.delete();
});
it("keeps old schemas and personal/editorial data and backup v2 separate", async () => {
  const text = "دعاء شخصي 🌿\nEnglish note  ";
  await db.duas.put({
    id: "m04-personal",
    text,
    notes: text,
    categoryId: "0",
    pinned: false,
    order: 1,
    origin: "personal",
    updatedAt: 1,
  });
  const before = await exportBackup(),
    feedback = await editorialDb.feedback.toArray();
  await repository.restore(JSON.stringify(fixture()));
  expect((await exportBackup()).data).toEqual(before.data);
  expect(await editorialDb.feedback.toArray()).toEqual(feedback);
  expect(db.verno).toBe(2);
  expect(editorialDb.verno).toBe(1);
  expect(database.verno).toBe(1);
  const modules = await repository.exportBackup();
  expect(modules.format).toBe("zaad-modules");
  expect(modules.version).toBe(1);
  expect(() => validateBackup(modules)).toThrow();
  expect(() => validateModuleBackup(before)).toThrow();
  expect(modules.data).toEqual(fixture().data);
});
it("validates entire files and unknown fields before writing", async () => {
  const invalid = fixture() as unknown as Record<string, unknown>;
  invalid.unrecognized = true;
  await expect(repository.restore(JSON.stringify(invalid))).rejects.toThrow(
    "storage.module.invalid",
  );
  const bad = fixture();
  bad.data.dailySelections[0].localDay = "2026-02-30";
  await expect(repository.restore(JSON.stringify(bad))).rejects.toThrow(
    "storage.module.invalid",
  );
  const duplicates = fixture();
  duplicates.data.preferences.push({ ...duplicates.data.preferences[0] });
  await expect(repository.restore(JSON.stringify(duplicates))).rejects.toThrow(
    "storage.module.invalid",
  );
  expect(() => parseModuleBackup("{")).toThrow();
  expect(() => parseModuleBackup(" ".repeat(2 * 1024 * 1024 + 1))).toThrow(
    "storage.module.tooLarge",
  );
  expect(await database.preferences.count()).toBe(0);
  expect(await database.dailySelections.count()).toBe(0);
});
it("rolls back earlier inserts on a conflict, preserving all existing data", async () => {
  await repository.preferences.put({
    id: "personal_duas",
    pinned: false,
    order: 2,
    updatedAt: 2,
  });
  const incoming = fixture();
  incoming.data.preferences.unshift({
    id: "planner",
    pinned: true,
    order: 1,
    updatedAt: 1,
  });
  await expect(repository.restore(JSON.stringify(incoming))).rejects.toThrow(
    "storage.module.conflict",
  );
  expect(await database.preferences.get("planner")).toBeUndefined();
  expect((await database.preferences.get("personal_duas"))?.pinned).toBe(false);
  expect(await database.dailySelections.count()).toBe(0);
  expect((await repository.exportBackup()).data.preferences).toHaveLength(1);
});
it("recovers from a quota/transaction failure without a partial restore or deleting another database", async () => {
  const before = await exportBackup();
  const quota = () => {
    throw new DOMException("Synthetic quota failure", "QuotaExceededError");
  };
  database.dailySelections.hook("creating", quota);
  await expect(repository.restore(JSON.stringify(fixture()))).rejects.toThrow();
  expect(await database.preferences.count()).toBe(0);
  expect(await database.dailySelections.count()).toBe(0);
  expect((await repository.exportBackup()).data.preferences).toEqual([]);
  database.dailySelections.hook("creating").unsubscribe(quota);
  await expect(repository.restore(JSON.stringify(fixture()))).resolves.toBe(2);
  expect((await exportBackup()).data).toEqual(before.data);
});
it("imports idempotently and does not silently replace a same-day selection", async () => {
  await repository.restore(JSON.stringify(fixture()));
  await expect(repository.restore(JSON.stringify(fixture()))).resolves.toBe(0);
  const changed = {
    ...fixture().data.dailySelections[0],
    recordId: "different-fixture",
  };
  expect((await repository.rememberSelection(changed)).recordId).toBe(
    "fixture-only",
  );
});
it("blocks queued and direct module writes while a safe update lease is active", async () => {
  freezeWrites(true);
  await expect(
    repository.preferences.put(fixture().data.preferences[0]),
  ).rejects.toThrow("update.locked");
  await expect(
    database.preferences.put(fixture().data.preferences[0]),
  ).rejects.toThrow("update.locked");
  freezeWrites(false);
  await expect(
    repository.preferences.put(fixture().data.preferences[0]),
  ).resolves.toBe("personal_duas");
});
it("waits for queued module work before freezing writes for update activation", async () => {
  let finish!: () => void;
  const gate = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const pending = saves.enqueue(async () => {
    await gate;
    await database.preferences.put(fixture().data.preferences[0]);
  });
  let prepared = false;
  const preparation = prepareUpdate(
    () => saves.drain(),
    () => {},
  ).then(() => {
    prepared = true;
  });
  await new Promise((resolve) => setTimeout(resolve, 5));
  expect(prepared).toBe(false);
  finish();
  await pending;
  await preparation;
  expect(prepared).toBe(true);
  expect(await database.preferences.count()).toBe(1);
  releaseUpdate(() => {});
});
