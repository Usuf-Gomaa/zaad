import { t, useLanguage } from "../i18n";
import type { ReactNode } from "react";
export function GuidanceSequence({ children }: { children: ReactNode }) {
  useLanguage();
  return (
    <ol
      className="microsteps guidance-sequence"
      aria-label={t("guidance.steps")}
    >
      {children}
    </ol>
  );
}
// Presentation only: callers supply already-gated content; no inferred ritual steps.
export function GuidanceSteps({ steps }: { steps: readonly string[] }) {
  useLanguage();
  if (!steps.length) return null;
  return (
    <ol className="guidance-steps" aria-label={t("guidance.steps")}>
      {steps.map((step, index) => (
        <li key={index}>
          <span className="step-number" aria-hidden="true">
            {index + 1}
          </span>
          <p>{step}</p>
        </li>
      ))}
    </ol>
  );
}
