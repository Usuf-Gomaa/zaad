import { ModuleIcon } from "../../components/ModuleIcon";
import { NavLink } from "react-router-dom";
import { modules } from "../../app/modules";
import { t, useLanguage } from "../../i18n";
import { useModulePreferences } from "./useModulePreferences";
export function DashboardLinks() {
  useLanguage();
  const { preferences, error } = useModulePreferences();
  const pinned = preferences
    .filter((p) => p.pinned)
    .sort((a, b) => a.order - b.order)
    .map((p) => modules.find((m) => m.id === p.id))
    .filter((m) => m && m.availability !== "planned");
  const shown = (
    pinned.length
      ? pinned
      : modules.filter((m) => ["personal_duas", "umrah"].includes(m.id))
  ).slice(0, 3);
  return (
    <section className="dashboard-links" aria-label={t("modules.quick")}>
      <h2>{t("modules.quick")}</h2>
      <div className="quick-grid">
        {shown.map(
          (module) =>
            module && (
              <NavLink className="button" key={module.id} to={module.path}>
                <ModuleIcon id={module.id} size={20} />
                {t(module.titleKey)}
              </NavLink>
            ),
        )}
      </div>
      {error && <p role="status">{t("storage.module.unavailable")}</p>}
      <NavLink className="button" to="/modules">
        {t("modules.explore")}
      </NavLink>
    </section>
  );
}
