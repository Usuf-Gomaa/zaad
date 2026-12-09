import { t as tr, useLanguage } from "../../i18n";
import { useState } from "react";

import { NavLink } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";

import { tripLabel } from "../../i18n/user-labels";

import { db, uid } from "../../db";
import { stages } from "../../content/stages";
import { EvidenceSheet as Evidence } from "../../components/EvidenceSheet";
import { ReligiousContent } from "../../features/umrah/ReligiousContent";

import type { Gender } from "../../content/schema";
import {
  Intro,
  PersistedCheckbox,
  useAction,
} from "../../components/PersonalTools";
export default function Umrah() {
  useLanguage();
  const trips = useLiveQuery(() => db.trips.toArray(), []) || [],
    prefs = useLiveQuery(() => db.preferences.get("trip"), []);
  const tripId = prefs?.value || trips[0]?.id || "first";
  const progress =
    useLiveQuery(
      () => db.progress.where("tripId").equals(tripId).toArray(),
      [tripId],
    ) || [];
  const [stage, setStage] = useState(0),
    [audience, setAudience] = useState<Gender>("all"),
    [evidence, setEvidence] = useState(false);
  const a = useAction();
  const trip = trips.find((t) => t.id === tripId);
  return (
    <>
      <Intro eyebrow={tr("رحلة خطوة بخطوة")} title={tr("مراحل العمرة")}>
        {tr(
          " متابعة شخصية مستقلة لكل رحلة. التأشير هنا لا يحكم بصحة النسك أو اكتماله شرعاً. ",
        )}
      </Intro>
      <aside className="notice">
        {tr(
          " هذا دليل تعليمي، وليس فتوى شخصية. في الحالات الخاصة أو عند الشك في صحة النسك، اسأل أهل العلم. ",
        )}
      </aside>
      <section className="card">
        <div className="inline">
          <label>
            {tr(" الرحلة ")}
            <select
              aria-label={tr("الرحلة")}
              value={tripId}
              onChange={(e) => {
                const inputValue = e.currentTarget.value;
                void a.run(() =>
                  db.preferences.put({ id: "trip", value: inputValue }),
                );
              }}
            >
              {trips.map((t) => (
                <option value={t.id} key={t.id}>
                  {tripLabel(t)}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={() => {
              const title = prompt(tr("اسم الرحلة الجديدة"));
              if (title?.trim())
                void a.run(async () => {
                  const id = uid();
                  await db.trips.put({
                    id,
                    title: title.slice(0, 200),
                    startedAt: "",
                  });
                  await db.preferences.put({ id: "trip", value: id });
                });
            }}
          >
            {tr(" رحلة جديدة ")}
          </button>
          <label>
            {tr(" موعد الرحلة ")}
            <input
              aria-label={tr("موعد الرحلة")}
              type="datetime-local"
              value={trip?.startedAt || ""}
              onChange={(e) => {
                const inputValue = e.currentTarget.value;
                void a.run(() =>
                  db.trips.update(tripId, { startedAt: inputValue }),
                );
              }}
            />
          </label>
          <label>
            {tr(" عرض اختياري ")}
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as Gender)}
            >
              <option value="all">{tr("المشترك")}</option>
              <option value="women">{tr("للنساء")}</option>
              <option value="men">{tr("للرجال")}</option>
            </select>
          </label>
        </div>
        <p>
          {progress.filter((p) => p.done).length}
          {tr(" من ٦ مراحل مؤشّر عليها")}
        </p>
        <progress max={6} value={progress.filter((p) => p.done).length} />
        <button
          onClick={() => {
            if (
              confirm(
                tr(
                  "تصفير متابعة هذه الرحلة فقط؟ لن تُحذف الدعوات أو الرحلات الأخرى.",
                ),
              )
            )
              void a.run(() =>
                db.progress.where("tripId").equals(tripId).delete(),
              );
          }}
        >
          {tr(" تصفير متابعة الرحلة ")}
        </button>
      </section>
      <div className="grid stages">
        <section className="card stage-list" aria-label={tr("المراحل")}>
          {stages.map((s, i) => (
            <button
              key={s.id}
              className={stage === i ? "selected" : ""}
              onClick={() => setStage(i)}
            >
              <span>{i + 1}</span>
              {tr(s.title)}
              {progress.some((p) => p.stepId === s.id && p.done) && " ✓"}
            </button>
          ))}
        </section>
        <section className="card">
          <span className="eyebrow">
            {tr("المرحلة ")}
            {stage + 1}
            {tr(" من ٦")}
          </span>
          <h2>{tr(stages[stage].title)}</h2>
          <NavLink className="button" to="/faq">
            {tr("faq.title")}
          </NavLink>
          <p>{tr(stages[stage].note)}</p>
          <label className="check ritual">
            <PersistedCheckbox
              key={`${tripId}:${stages[stage].id}`}
              checked={progress.some(
                (p) => p.stepId === stages[stage].id && p.done,
              )}
              save={(done) =>
                db.progress.put({
                  id: `${tripId}:${stages[stage].id}`,
                  tripId,
                  stepId: stages[stage].id,
                  done,
                })
              }
            />
            {tr(" سجّلت انتهاء متابعتي لهذه المرحلة ")}
          </label>
          <ReligiousContent
            key={`${stages[stage].id}:${audience}`}
            stageId={stages[stage].id}
            gender={audience}
          />
          <button onClick={() => setEvidence(true)}>
            {tr(" حالة الأدلة والمراجعة ")}
          </button>
          <div className="actions">
            <button disabled={stage === 0} onClick={() => setStage(stage - 1)}>
              {tr(" السابق ")}
            </button>
            <button disabled={stage === 5} onClick={() => setStage(stage + 1)}>
              {tr(" التالي ")}
            </button>
          </div>
        </section>
      </div>
      <p role="alert">{tr(a.error)}</p>
      {evidence && <Evidence close={() => setEvidence(false)} />}
    </>
  );
}
