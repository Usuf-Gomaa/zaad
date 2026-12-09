import { useEffect, useRef, useState } from "react";
import { isAuthenticatedStaging } from "../../content/editorial-mode";
import { moduleRepositories, parseModuleBackup } from "../../db/modules";
import {
  detectCapabilities,
  originStorageEstimate,
} from "../../shared/capabilities";
import { t, useLanguage } from "../../i18n";
import { ContentPackManager } from "../../content-packs/manager";
import {
  approvedPackCatalog,
  type PackReceipt,
} from "../../content-packs/contracts";
import { useUpdateGuard } from "../../pwa/useUpdateGuard";
const size = (bytes: number | null) =>
  bytes === null ? "—" : `${(bytes / 1024 / 1024).toFixed(2)} MiB`;
export function ModuleStoragePanel() {
  useLanguage();
  const [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [estimate, setEstimate] = useState<{
    usage: number | null;
    quota: number | null;
  } | null>(null);
  const [packs, setPacks] = useState<PackReceipt[]>([]);
  const manager = useRef<ContentPackManager | null>(null);
  const capabilities = detectCapabilities();
  useUpdateGuard(busy || !!error);
  async function refresh() {
    setEstimate(await originStorageEstimate());
    if (manager.current) setPacks(await manager.current.installed());
  }
  useEffect(() => {
    if (capabilities.offlineCache && !isAuthenticatedStaging)
      manager.current = new ContentPackManager(caches);
    void refresh().catch(() => setError("packs.storageError"));
  }, []);
  async function exportModules() {
    setBusy(true);
    setError("");
    try {
      if (!capabilities.fileDownload)
        throw Error("storage.module.filesUnavailable");
      const backup = await moduleRepositories.exportBackup();
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(backup, null, 2)], {
          type: "application/json",
        }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `zaad-module-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("storage.module.exported");
    } catch (e) {
      setError(
        e instanceof Error && e.message.startsWith("storage.")
          ? e.message
          : "storage.module.error",
      );
    } finally {
      setBusy(false);
    }
  }
  async function restore(file: File) {
    setBusy(true);
    setError("");
    try {
      if (file.size > 2 * 1024 * 1024) throw Error("storage.module.tooLarge");
      const text =
        typeof file.text === "function"
          ? await file.text()
          : await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                typeof reader.result === "string"
                  ? resolve(reader.result)
                  : reject(Error("storage.module.invalid"));
              reader.onerror = () => reject(reader.error);
              reader.readAsText(file);
            });
      parseModuleBackup(text);
      if (!window.confirm(t("storage.module.restoreConfirm"))) return;
      await moduleRepositories.restore(text);
      setMessage("storage.module.restored");
      await refresh();
    } catch (e) {
      setError(
        e instanceof Error && e.message.startsWith("storage.")
          ? e.message
          : "storage.module.error",
      );
    } finally {
      setBusy(false);
    }
  }
  async function removePack(id: string) {
    if (!manager.current || !window.confirm(t("packs.removeConfirm"))) return;
    setBusy(true);
    setError("");
    try {
      await manager.current.remove(id);
      await refresh();
      setMessage("packs.removed");
    } catch {
      setError("packs.storageError");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card" aria-label={t("storage.module.title")}>
      <h2>{t("storage.module.title")}</h2>
      <p>{t("storage.module.boundary")}</p>
      <button
        disabled={busy || !capabilities.fileDownload}
        onClick={() => void exportModules()}
      >
        {t("storage.module.export")}
      </button>
      <label className="file-picker">
        {t("storage.module.restore")}
        <span className="button">{t("file.choose")}</span>
        <input
          type="file"
          accept="application/json,.json"
          disabled={busy || !capabilities.fileImport}
          aria-label={t("storage.module.restore")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void restore(file);
          }}
        />
      </label>
      {(!capabilities.fileDownload || !capabilities.fileImport) && (
        <p role="status">{t("storage.module.filesUnavailable")}</p>
      )}
      {message && <p role="status">{t(message)}</p>}
      {error && (
        <aside role="alert">
          <p>{t(error)}</p>
          <button
            onClick={() => {
              setError("");
              void refresh().catch(() => setError("packs.storageError"));
            }}
          >
            {t("common.retry")}
          </button>
        </aside>
      )}
      <h3>{t("storage.usage")}</h3>
      <p>{t("storage.usageScope")}</p>
      {estimate ? (
        <p>
          {t("storage.usageNumbers", {
            used: size(estimate.usage),
            quota: size(estimate.quota),
          })}
        </p>
      ) : (
        <p>{t("storage.estimateUnavailable")}</p>
      )}
      <button
        disabled={busy}
        onClick={() =>
          void refresh().catch(() => setError("packs.storageError"))
        }
      >
        {t("storage.refresh")}
      </button>
      <h3>{t("packs.title")}</h3>
      {isAuthenticatedStaging ? (
        <p>{t("staging.online")}</p>
      ) : !capabilities.offlineCache ? (
        <p>{t("packs.unsupported")}</p>
      ) : (
        <>
          <p>{t("packs.boundary")}</p>
          {!approvedPackCatalog.length && <p>{t("packs.noApproved")}</p>}
          {!packs.length && <p>{t("packs.empty")}</p>}
          {packs.map((pack) => (
            <article key={pack.manifest.id}>
              <h4>
                {pack.manifest.id} · {pack.manifest.edition}
              </h4>
              <p>
                {size(
                  pack.manifest.assets.reduce((n, asset) => n + asset.bytes, 0),
                )}
              </p>
              <button
                disabled={busy}
                onClick={() => void removePack(pack.manifest.id)}
              >
                {t("packs.remove")}
              </button>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
