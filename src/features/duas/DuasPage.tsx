import { t as tr, useLanguage } from "../../i18n";
import { useEffect, useState } from "react";

import { useLiveQuery } from "dexie-react-hooks";
import { BookOpen, Plus } from "lucide-react";

import { categoryLabel } from "../../i18n/user-labels";

import { registerUpdateGuard } from "../../pwa/write-barrier";

import { db, uid } from "../../db";

import { SupplicationLibrary } from "../../features/duas/SupplicationLibrary";

import { Intro, useAction } from "../../components/PersonalTools";
import { DuaEditor } from "./DuaEditor";
export default function Duas() {
  useLanguage();
  const categories = useLiveQuery(() => db.categories.toArray(), []) || [],
    duas = useLiveQuery(() => db.duas.orderBy("order").toArray(), []) || [];
  const [selected, setSelected] = useState<string>(),
    [focusNew, setFocusNew] = useState<string>(),
    [search, setSearch] = useState(""),
    [cat, setCat] = useState("all"),
    [newCategory, setNewCategory] = useState("");
  const a = useAction();
  useEffect(
    () =>
      registerUpdateGuard("new-category", () => {
        if (newCategory.trim()) throw Error("update.blockedForm");
      }),
    [newCategory],
  );
  const dua = duas.find((d) => d.id === selected);
  return (
    <>
      <Intro eyebrow={tr("دفترك الخاص")} title={tr("دعواتي")}>
        {tr(" لك، ولمن تحب. اكتب بحرية؛ تحفظ كلماتك تلقائياً على هذا الجهاز. ")}
      </Intro>
      <SupplicationLibrary />
      <div className="grid dua-grid">
        <section className="card">
          <button
            className="primary"
            onClick={() =>
              void a.run(async () => {
                const id = uid();
                await db.duas.put({
                  id,
                  categoryId: categories[0].id,
                  text: "",
                  notes: "",
                  pinned: false,
                  order: Date.now(),
                  origin: "personal",
                  updatedAt: Date.now(),
                });
                setSearch("");
                setCat("all");
                setSelected(id);
                setFocusNew(id);
              })
            }
          >
            <Plus size={20} />
            {tr(" دعاء جديد ")}
          </button>
          <label>
            {tr(" ابحث في دعواتك ")}
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label>
            {tr(" التصنيف ")}
            <select aria-label={tr("التصنيف")} value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">{tr("كل الدعوات")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {categoryLabel(c)}
                </option>
              ))}
            </select>
          </label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newCategory.trim())
                void a.run(async () => {
                  await db.categories.put({
                    id: uid(),
                    name: newCategory.trim(),
                  });
                  setNewCategory("");
                });
            }}
          >
            <label>
              {tr(" تصنيف جديد ")}
              <input
                maxLength={200}
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
            </label>
            <button>{tr("إضافة تصنيف")}</button>
          </form>
          {categories.map((c) => (
            <details key={c.id}>
              <summary>{categoryLabel(c)}</summary>
              <label>
                {tr(" اسم التصنيف ")}
                <input
                  defaultValue={categoryLabel(c)}
                  maxLength={200}
                  onBlur={(e) => {
                    const inputValue = e.currentTarget.value;
                    if (inputValue.trim())
                      void a.run(() =>
                        db.categories.update(c.id, {
                          name: inputValue.trim(),
                        }),
                      );
                  }}
                />
              </label>
            </details>
          ))}
          <div className="dua-list">
            {[...duas]
              .sort(
                (a, b) =>
                  Number(b.pinned) - Number(a.pinned) || a.order - b.order,
              )
              .filter(
                (d) =>
                  (cat === "all" || cat === d.categoryId) &&
                  (d.text + d.notes).includes(search),
              )
              .map((d) => (
                <button
                  className={selected === d.id ? "selected" : ""}
                  key={d.id}
                  onClick={() => { setFocusNew(undefined); setSelected(d.id); }}
                >
                  {d.pinned ? "★ " : ""}
                  {d.text.slice(0, 70) || tr("دعاء جديد")}
                  <small>
                    {categories.find((c) => c.id === d.categoryId)
                      ? categoryLabel(
                          categories.find((c) => c.id === d.categoryId)!,
                        )
                      : ""}
                  </small>
                </button>
              ))}
          </div>
          <p role="alert">{tr(a.error)}</p>
        </section>
        {dua ? (
          <DuaEditor
            key={dua.id}
            focusOnOpen={focusNew === dua.id}
            initial={dua}
            close={() => setSelected(undefined)}
          />
        ) : (
          <section className="card empty">
            <BookOpen size={42} />
            <h2>{tr("مساحة للدعاء")}</h2>
            <p>{tr("اختر دعاءً أو ابدأ دعاءً جديداً.")}</p>
            <p>
              {tr(
                "لا تتضمن هذه النسخة أدعية منسوبة إلى النبي \uFDFA قبل مراجعتها.",
              )}
            </p>
          </section>
        )}
      </div>
    </>
  );
}
