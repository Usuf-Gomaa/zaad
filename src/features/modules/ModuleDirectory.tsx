import { ModuleIcon } from "../../components/ModuleIcon";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { modules, type ModuleDescriptor } from "../../app/modules";
import { t, useLanguage } from "../../i18n";
import { moduleRepositories } from "../../db/modules";
import { useModulePreferences } from "./useModulePreferences";
import { useUpdateGuard } from "../../pwa/useUpdateGuard";
export default function ModuleDirectory() {
  useLanguage();
  const { preferences, error: readError, retry } = useModulePreferences();
  const [error, setError] = useState(false),
    [busy, setBusy] = useState(false);
  useUpdateGuard(error);
  async function toggle(module: ModuleDescriptor) {
    setBusy(true);
    setError(false);
    const previous = preferences.find((p) => p.id === module.id);
    try {
      await moduleRepositories.preferences.put({
        id: module.id,
        pinned: !previous?.pinned,
        order: previous?.order ?? Date.now(),
        updatedAt: Date.now(),
      });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <section className="intro">
        <h1>{t("modules.title")}</h1>
        <p>{t("modules.intro")}</p>
      </section>
      {readError && (
        <aside role="alert">
          <p>{t("storage.module.unavailable")}</p>
          <button onClick={retry}>{t("common.retry")}</button>
        </aside>
      )}
      {error && <p role="alert">{t("storage.module.saveError")}</p>}
      <div className="module-grid">
        {modules.map((module) => (
          <article
            className="card module-card"
            key={module.id}
            data-module-id={module.id}
          >
            <span className="badge">
              {t(`modules.status.${module.availability}`)}
            </span>
            <h2>
              <ModuleIcon id={module.id} />
              {t(module.titleKey)}
            </h2>
            <p>{t(module.descriptionKey)}</p>
            <NavLink className="button" to={module.path}>
              {t(
                module.availability === "planned"
                  ? "modules.viewPlan"
                  : "modules.open",
                { module: t(module.titleKey) },
              )}
            </NavLink>
            {module.availability !== "planned" && (
              <button
                disabled={busy || readError}
                aria-pressed={
                  !!preferences.find((p) => p.id === module.id)?.pinned
                }
                onClick={() => void toggle(module)}
              >
                {t("modules.pin", { module: t(module.titleKey) })}
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
