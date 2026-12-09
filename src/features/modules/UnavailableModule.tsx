import { ModuleIcon } from "../../components/ModuleIcon";
import { NavLink } from "react-router-dom";
import { getModule, type ModuleId } from "../../app/modules";
import { t, useLanguage } from "../../i18n";
export default function UnavailableModule({ id }: { id: ModuleId }) {
  useLanguage();
  const module = getModule(id);
  return (
    <section className="card unavailable-module" data-unavailable-module={id}>
      <span className="badge">
        {t("modules.status.planned")}
      </span>
      <h1>
        <ModuleIcon id={id} size={30} />
        {t(module.titleKey)}
      </h1>
      <p>{t(module.descriptionKey)}</p>
      <p role="status">{t("modules.unavailable")}</p>
      <NavLink className="button" to="/modules">
        {t("modules.back")}
      </NavLink>
      <NavLink className="button" to="/duas">
        {t("modules.personalLink")}
      </NavLink>
    </section>
  );
}
