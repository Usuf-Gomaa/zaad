import React, { useState, useEffect } from "react";
import { t as tr, useLanguage } from "../i18n";
import { useUpdateGuard } from "../pwa/useUpdateGuard";
import { saves } from "../db";
export function PersistedCheckbox({
  checked,
  save,
}: {
  checked: boolean;
  save: (done: boolean) => Promise<unknown>;
}) {
  useLanguage();
  const [value, setValue] = useState(checked),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => setValue(checked), [checked]);
  useUpdateGuard(!!error);
  return (
    <>
      <input
        type="checkbox"
        checked={value}
        disabled={busy}
        onChange={async (e) => {
          const next = e.target.checked;
          setValue(next);
          setBusy(true);
          setError("");
          try {
            await saves.enqueue(() => save(next));
          } catch {
            setValue(checked);
            setError("تعذر الحفظ؛ حاول مجدداً");
          } finally {
            setBusy(false);
          }
        }}
      />
      {busy && <small role="status">{tr("جارٍ الحفظ")}</small>}
      {error && <small role="alert">{tr(error)}</small>}
    </>
  );
}
export function useAction() {
  const [error, setError] = useState("");
  useUpdateGuard(!!error);
  return {
    error,
    run: async (fn: () => Promise<unknown>, queued = true) => {
      try {
        await (queued ? saves.enqueue(fn) : fn());
        setError("");
      } catch {
        setError("تعذر الحفظ. احتفظ بنسخة من النص وحاول مجدداً.");
      }
    },
  };
}
export function Intro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  useLanguage();
  return (
    <section className="intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{children}</p>
    </section>
  );
}
