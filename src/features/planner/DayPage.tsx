import { t as tr, useLanguage, getLanguage } from "../../i18n";
import { useEffect, useState } from "react";

import { NavLink } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { BookOpen, Plus } from "lucide-react";

import { registerUpdateGuard } from "../../pwa/write-barrier";

import { db, uid, today, type Task } from "../../db";

import {
  Intro,
  PersistedCheckbox,
  useAction,
} from "../../components/PersonalTools";
import { DashboardLinks } from "../modules/DashboardLinks";
export default function Day() {
  useLanguage();
  const [date, setDate] = useState(today()),
    [title, setTitle] = useState(""),
    [time, setTime] = useState(""),
    [category, setCategory] = useState(""),
    [archive, setArchive] = useState(false);
  const tasks =
    useLiveQuery(() => db.tasks.orderBy("order").toArray(), []) || [];
  const a = useAction();
  useEffect(
    () =>
      registerUpdateGuard("new-task", () => {
        if (title.trim()) throw Error("update.blockedForm");
      }),
    [title],
  );
  const visible = tasks.filter(
    (t) => t.date === date && t.archived === archive,
  );
  async function move(t: Task, delta: number) {
    const other = visible[visible.indexOf(t) + delta];
    if (other)
      await db.transaction("rw", db.tasks, async () => {
        await db.tasks.update(t.id, { order: other.order });
        await db.tasks.update(other.id, { order: t.order });
      });
  }
  return (
    <>
      <Intro
        eyebrow={new Intl.DateTimeFormat(getLanguage(), {
          dateStyle: "full",
        }).format(new Date())}
        title={tr("يومك، على مهل")}
      >
        {tr(" رتّب ما يعينك في رحلتك. خطتك مرنة، ولك أن تبدأ بصفحة فارغة. ")}
      </Intro>
      <DashboardLinks />
      <div className="grid">
        <section className="card">
          <div className="section-head">
            <h2>{tr("خطة اليوم")}</h2>
            <label>
              {tr(" التاريخ ")}
              <input
                aria-label={tr("تاريخ الخطة")}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </div>
          <p>
            {visible.filter((t) => t.done).length}
            {tr(" من ")}
            {visible.length}
            {tr(" مهام شخصية مكتملة ")}
          </p>
          <progress
            max={visible.length || 1}
            value={visible.filter((t) => t.done).length}
          />
          <form
            className="planner-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim())
                void a.run(async () => {
                  await db.tasks.put({
                    id: uid(),
                    title: title.trim(),
                    details: "",
                    date,
                    time,
                    category,
                    done: false,
                    archived: false,
                    order: Date.now(),
                  });
                  setTitle("");
                });
            }}
          >
            <label>
              {tr(" مهمة جديدة ")}
              <input
                required
                onInvalid={(e) =>
                  e.currentTarget.setCustomValidity(tr("validation.required"))
                }
                onInput={(e) => e.currentTarget.setCustomValidity("")}
                maxLength={1000}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tr("مثلاً: تجهيز حقيبة الرحلة")}
              />
            </label>
            <div className="inline">
              <label>
                {tr(" وقت اختياري ")}
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </label>
              <label>
                {tr(" التصنيف ")}
                <input
                  maxLength={200}
                  value={category}
                  placeholder={tr("شخصي")}
                  onChange={(e) => setCategory(e.target.value)}
                  list="categories"
                />
              </label>
              <datalist id="categories">
                {[tr("شخصي"), tr("سفر"), tr("راحة"), tr("تجهيز")].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </datalist>
              <button className="primary" aria-label={tr("إضافة مهمة")}>
                <Plus size={20} />
                {tr(" إضافة ")}
              </button>
            </div>
          </form>
          <button onClick={() => setArchive(!archive)}>
            {archive ? tr("عرض الخطة") : tr("عرض الأرشيف")}
          </button>
          {!visible.length && (
            <p className="empty">
              {tr("مساحة ليومك. أضف أول مهمة حين تكون مستعداً.")}
            </p>
          )}
          {visible.map((t, i) => (
            <article className="task" key={t.id}>
              <label className="check">
                <PersistedCheckbox
                  checked={t.done}
                  save={(done) => db.tasks.update(t.id, { done })}
                />
                <span className={t.done ? "done" : ""}>
                  {t.time && <small>{t.time} · </small>}
                  {t.title}
                  <small>{t.category}</small>
                </span>
              </label>
              <details>
                <summary>{tr("تعديل المهمة")}</summary>
                <label>
                  {tr(" العنوان ")}
                  <input
                    defaultValue={t.title}
                    onBlur={(e) => {
                      const inputValue = e.currentTarget.value;
                      void a.run(() =>
                        db.tasks.update(t.id, { title: inputValue }),
                      );
                    }}
                  />
                </label>
                <label>
                  {tr(" ملاحظات ")}
                  <textarea
                    defaultValue={t.details}
                    onBlur={(e) => {
                      const inputValue = e.currentTarget.value;
                      void a.run(() =>
                        db.tasks.update(t.id, { details: inputValue }),
                      );
                    }}
                  />
                </label>
                <label>
                  {tr(" الوقت ")}
                  <input
                    type="time"
                    defaultValue={t.time}
                    onBlur={(e) => {
                      const inputValue = e.currentTarget.value;
                      void a.run(() =>
                        db.tasks.update(t.id, { time: inputValue }),
                      );
                    }}
                  />
                </label>
                <label>
                  {tr(" التصنيف ")}
                  <input
                    defaultValue={t.category}
                    onBlur={(e) => {
                      const inputValue = e.currentTarget.value;
                      void a.run(() =>
                        db.tasks.update(t.id, { category: inputValue }),
                      );
                    }}
                  />
                </label>
                <button
                  disabled={i === 0}
                  onClick={() => void a.run(() => move(t, -1))}
                >
                  {tr(" تقديم ")}
                </button>
                <button
                  disabled={i === visible.length - 1}
                  onClick={() => void a.run(() => move(t, 1))}
                >
                  {tr(" تأخير ")}
                </button>
                <button
                  onClick={() =>
                    void a.run(() =>
                      db.tasks.update(t.id, { archived: !t.archived }),
                    )
                  }
                >
                  {archive ? tr("استعادة") : tr("أرشفة")}
                </button>
              </details>
            </article>
          ))}
          <p role="alert">{tr(a.error)}</p>
        </section>
        <aside className="card accent">
          <BookOpen />
          <h2>{tr("دعوة تحملها معك")}</h2>
          <p>
            {tr("كلماتك، وأسماء من تحب، في دفتر خاص محفوظ على هذا الجهاز.")}
          </p>
          <NavLink className="button" to="/duas">
            {tr(" افتح دعواتي ")}
          </NavLink>
          <hr />
          <h3>{tr("متابعة مستقلة للمناسك")}</h3>
          <p>{tr("مهامك اليومية منفصلة عن تسجيل مراحل رحلتك.")}</p>
          <NavLink to="/umrah">{tr("انتقل إلى مراحل العمرة")}</NavLink>
        </aside>
      </div>
    </>
  );
}
