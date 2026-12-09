import { isEditorialEnvironment } from "../../content/editorial-mode";
import { t as tr, useLanguage } from "../../i18n";
import { useState } from "react";

import { NavLink } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";

import { db, seed, today, exportBackup, restoreBackup } from "../../db";

import { EvidenceSheet as Evidence } from "../../components/EvidenceSheet";

import { Intro, useAction } from "../../components/PersonalTools";
import { ModuleStoragePanel } from "../modules/ModuleStoragePanel";
export default function More() {
  useLanguage();
  const prefs = useLiveQuery(() => db.preferences.toArray(), []) || [];
  const [message, setMessage] = useState(""),
    [evidence, setEvidence] = useState(false),
    [persist, setPersist] = useState("");
  const a = useAction();
  async function backup() {
    const b = await exportBackup();
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(b, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `zaad-${today()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("تم تجهيز النسخة للتنزيل. تحقق من حفظ الملف.");
  }
  return (
    <>
      <Intro eyebrow={tr("على جهازك، ولك وحدك")} title={tr("المزيد")}>
        {tr(" إعدادات بسيطة، ووضوح في الخصوصية والمصادر. ")}
      </Intro>
      <p>
        <NavLink className="button" to="/modules">
          {tr("modules.explore")}
        </NavLink>
      </p>
      <div className="grid">
        <ModuleStoragePanel />
        <section className="card">
          <h2>{tr("النسخ الاحتياطي")}</h2>
          <p>
            {tr(
              " احفظ نسخة دورية. قد تُحذف البيانات عند إزالة التطبيق أو مسح المتصفح أو إخلاء النظام للمساحة. ",
            )}
          </p>
          <button className="primary" onClick={() => void a.run(backup, false)}>
            {tr(" تصدير نسخة JSON ")}
          </button>
          <label className="file-picker">
            {tr(" استعادة نسخة (تستبدل البيانات الحالية) ")}
            <span className="button">{tr("file.choose")}</span>
            <input
              type="file"
              aria-label={tr("استعادة نسخة (تستبدل البيانات الحالية)")}
              accept="application/json,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  if (file.size > 10 * 1024 * 1024)
                    throw Error("الحد الأقصى ١٠ ميغابايت");
                  const text = await file.text();
                  if (
                    confirm(
                      tr(
                        "استبدال جميع البيانات بهذه النسخة؟ صدّر بياناتك الحالية أولاً.",
                      ),
                    )
                  ) {
                    await restoreBackup(text);
                    setMessage("تمت الاستعادة");
                  }
                } catch (error) {
                  setMessage(
                    error instanceof Error
                      ? error.message
                      : tr("تعذرت الاستعادة"),
                  );
                }
                e.target.value = "";
              }}
            />
          </label>
          <p role="status">{tr(message)}</p>
          <button
            onClick={() => {
              void navigator.storage
                ?.persist?.()
                .then((granted) =>
                  setPersist(
                    granted
                      ? tr("تم منح التخزين المستمر")
                      : tr(
                          "لم يمنح المتصفح التخزين المستمر؛ احتفظ بنسخة احتياطية.",
                        ),
                  ),
                );
            }}
          >
            {tr(" طلب الاحتفاظ بالتخزين ")}
          </button>
          <p role="status">{tr(persist)}</p>
          <button
            className="danger"
            onClick={() => {
              if (confirm(tr("storage.personal.deleteConfirm")))
                void a.run(async () => {
                  await db.transaction("rw", db.tables, async () => {
                    for (const t of db.tables) await t.clear();
                  });
                  await seed();
                  setMessage("حُذفت البيانات المحلية");
                });
            }}
          >
            {tr("storage.personal.delete")}
          </button>
        </section>
        <section className="card">
          {isEditorialEnvironment && (
            <p>
              <NavLink to="/review">
                {tr(" مساحة المراجعة التحريرية (تطوير فقط) ")}
              </NavLink>
            </p>
          )}
          <h2>{tr("المظهر والقراءة")}</h2>
          <label>
            {tr(" حجم النص ")}
            <select
              value={prefs.find((p) => p.id === "scale")?.value || "18px"}
              onChange={(e) => {
                const inputValue = e.currentTarget.value;
                void a.run(() =>
                  db.preferences.put({ id: "scale", value: inputValue }),
                );
              }}
            >
              <option value="18px">{tr("عادي")}</option>
              <option value="21px">{tr("كبير")}</option>
              <option value="24px">{tr("كبير جداً")}</option>
            </select>
          </label>
          <label>
            {tr(" المظهر ")}
            <select
              value={prefs.find((p) => p.id === "theme")?.value || "light"}
              onChange={(e) => {
                const inputValue = e.currentTarget.value;
                void a.run(() =>
                  db.preferences.put({ id: "theme", value: inputValue }),
                );
              }}
            >
              <option value="light">{tr("فاتح")}</option>
              <option value="dark">{tr("داكن")}</option>
            </select>
          </label>
          <h2>{tr("التثبيت ودون الاتصال")}</h2>
          <p>
            {tr(
              " بعد فتح التطبيق أول مرة واكتمال تحميله، تعمل الشاشات والبيانات المحلية دون اتصال. جرّب فتحه في وضع الطيران قبل السفر. ",
            )}
          </p>
          <p>
            {tr(
              " Android: من قائمة المتصفح اختر \u00ABتثبيت التطبيق\u00BB أو \u00ABإضافة إلى الشاشة الرئيسية\u00BB. iPhone: في Safari اختر مشاركة ثم \u00ABإضافة إلى الشاشة الرئيسية\u00BB. ",
            )}
          </p>
          <p>
            {tr(
              " التثبيت والتخزين يعتمدان على المتصفح والنظام. الروابط الخارجية وحدها تحتاج اتصالاً. ",
            )}
          </p>
        </section>
        <section className="card">
          <h2>{tr("خصوصيتك")}</h2>
          <p>
            {tr(
              " لا حسابات ولا إعلانات ولا تحليلات ولا عدادات. الدعوات والخطة تبقى في IndexedDB على هذا الجهاز. لا تُرسل نصوصك إلى خادم. قد يسجل مستضيف الموقع طلبات ملفات التطبيق وفق سياسته. ",
            )}
          </p>
          <h2>{tr("عن زاد")}</h2>
          <p>
            {tr(
              " مبادرة تعليمية مستقلة وغير رسمية. ليست خدمة تصاريح أو جهة إفتاء. الحج غير متاح في هذه النسخة. ",
            )}
          </p>
          <button onClick={() => setEvidence(true)}>
            {tr(" المصادر ومنهج المراجعة ")}
          </button>
        </section>
        <section className="card">
          <h2>{tr("faq.title")}</h2>
          <p>{tr("faq.intro")}</p>
          <NavLink className="button" to="/faq">
            {tr("faq.title")}
          </NavLink>
          <hr />
          <h2>{tr("support.title")}</h2>
          <NavLink className="button" to="/support">
            {tr("support.open")}
          </NavLink>
        </section>
      </div>
      <p role="alert">{tr(a.error)}</p>
      {evidence && <Evidence close={() => setEvidence(false)} />}
    </>
  );
}
