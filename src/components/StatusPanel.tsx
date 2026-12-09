import { t, useLanguage } from "../i18n";
export function StatusPanel({
  kind,
  title,
  message,
  retry,
}: {
  kind: "loading" | "empty" | "unavailable" | "error";
  title: string;
  message?: string;
  retry?: () => void;
}) {
  useLanguage();
  return (
    <section
      className={`card state-${kind}`}
      role={
        kind === "error" ? "alert" : kind === "loading" ? "status" : undefined
      }
      aria-busy={kind === "loading"}
    >
      {kind === "loading" ? <p>{t(title)}</p> : <h1>{t(title)}</h1>}
      {message && <p>{t(message)}</p>}
      {retry && <button onClick={retry}>{t("common.retry")}</button>}
    </section>
  );
}
