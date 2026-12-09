import { t as tr, useLanguage } from "../../i18n";
import { useEffect, useRef, useState } from "react";

import { useLiveQuery } from "dexie-react-hooks";

import { categoryLabel } from "../../i18n/user-labels";

import { db, saveDraft, saves, type Dua } from "../../db";

export function DuaEditor({
  initial,
  close,
  focusOnOpen = false,
}: {
  initial: Dua;
  focusOnOpen?: boolean;
  close: () => void;
}) {
  useLanguage();
  const textField = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!focusOnOpen) return;
    const field = textField.current;
    field?.focus({ preventScroll: true });
    field?.scrollIntoView?.({ block: "center", behavior: "instant" });
  }, [focusOnOpen]);
  const [dua, setDua] = useState(initial),
    [status, setStatus] = useState("تم الحفظ"),
    [focus, setFocus] = useState(false);
  const categories = useLiveQuery(() => db.categories.toArray(), []) || [];
  const latest = useRef(initial),
    revision = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dirty = useRef(false);
  const flush = () => {
    clearTimeout(timer.current);
    if (!dirty.current) return;
    dirty.current = false;
    const snapshot = { ...latest.current },
      r = revision.current;
    void saveDraft(snapshot)
      .then(() => {
        if (r === revision.current) setStatus("تم الحفظ");
      })
      .catch(() => {
        dirty.current = true;
        setStatus("تعذر الحفظ");
      });
  };
  useEffect(() => {
    const hide = () => flush();
    window.addEventListener("pagehide", hide);
    window.addEventListener("zaad:flush", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      flush();
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("zaad:flush", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  function change(p: Partial<Dua>) {
    const next = { ...latest.current, ...p, updatedAt: Date.now() };
    latest.current = next;
    setDua(next);
    revision.current++;
    dirty.current = true;
    setStatus("جارٍ الحفظ");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 300);
  }
  return (
    <section className={`card editor ${focus ? "focus" : ""}`}>
      <div className="section-head">
        <span className="badge">{tr("دعاء شخصي")}</span>
        <span role="status" className={status === "تعذر الحفظ" ? "error" : ""}>
          {tr(status)}
        </span>
      </div>
      <label>
        {tr(" التصنيف ")}
        <select
          value={dua.categoryId}
          onChange={(e) => change({ categoryId: e.target.value })}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {categoryLabel(c)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {tr(" نص الدعاء ")}
        <textarea
          dir="auto"
          aria-label={tr("نص الدعاء")}
          className="prayer"
          ref={textField}
          maxLength={100000}
          value={dua.text}
          onChange={(e) => change({ text: e.target.value })}
          onBlur={flush}
          placeholder={tr("اللهم\u2026")}
        />
      </label>
      <label>
        {tr(" ملاحظات خاصة ")}
        <textarea
          maxLength={100000}
          aria-label={tr("ملاحظات خاصة")}
          dir="auto"
          value={dua.notes}
          onChange={(e) => change({ notes: e.target.value })}
          onBlur={flush}
        />
      </label>
      <div className="actions">
        <button onClick={() => change({ pinned: !dua.pinned })}>
          {dua.pinned ? tr("إلغاء التثبيت") : tr("تثبيت")}
        </button>
        <button onClick={() => change({ order: Date.now() * -1 })}>
          {tr(" تقديم للقائمة ")}
        </button>
        <button onClick={() => setFocus(!focus)}>
          {focus ? tr("إنهاء التركيز") : tr("وضع التركيز")}
        </button>
        <button
          onClick={() => {
            void navigator.clipboard
              .writeText(dua.text)
              .catch(() => setStatus("تعذر النسخ"));
          }}
        >
          {tr(" نسخ ")}
        </button>
        <button onClick={() => window.print()}>{tr("طباعة")}</button>
        {status === "تعذر الحفظ" && (
          <button onClick={flush}>{tr("إعادة الحفظ")}</button>
        )}
        <button
          className="danger"
          onClick={() => {
            if (confirm(tr("حذف هذا الدعاء نهائياً؟"))) {
              clearTimeout(timer.current);
              flush();
              void saveDraft(latest.current)
                .then(() =>
                  saves.enqueue(() =>
                    db.transaction("rw", db.duas, db.duaDrafts, async () => {
                      await db.duas.delete(dua.id);
                      await db.duaDrafts.delete(dua.id);
                    }),
                  ),
                )
                .then(close)
                .catch(() => setStatus("تعذر الحفظ"));
            }
          }}
        >
          {tr(" حذف ")}
        </button>
      </div>
    </section>
  );
}
