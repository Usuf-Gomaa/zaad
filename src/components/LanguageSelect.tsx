import { useState } from "react";
import { getLanguage, t, useLanguage, type Language } from "../i18n";
import { selectLanguage } from "../i18n/preferences";
import { Languages } from "lucide-react";
export function LanguageSelect() {
  useLanguage();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="language-select">
      <label>
        <span className="language-label">
          <Languages size={18} aria-hidden="true" />
          {t("language")}
        </span>
        <select
          aria-label={t("language")}
          value={getLanguage()}
          disabled={busy}
          dir="ltr"
          aria-busy={busy}
          onChange={async (e) => {
            const next = e.currentTarget.value as Language;
            setBusy(true);
            try {
              await selectLanguage(next);
              setError(false);
            } catch {
              setError(true);
            } finally {
              setBusy(false);
            }
          }}
        >
          <option value="ar" lang="ar">
            العربية
          </option>
          <option value="en" lang="en">
            English
          </option>
        </select>
      </label>
      <small className="language-status" aria-live="polite">
        {busy ? t("language.saving") : ""}
      </small>
      {error && <small role="alert">{t("language.failed")}</small>}
    </div>
  );
}
