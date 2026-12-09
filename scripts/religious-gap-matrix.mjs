import { readFileSync, writeFileSync } from "node:fs";
import {
  reviewRecords,
  reviewSources,
} from "../src/content/review-v2/records.ts";
import { publicationIssues } from "../src/content/publication.ts";
const rows = reviewRecords.map((r) => {
  const gaps = [
    !r.stepsAr.length && "structured steps missing (do not infer from prose)",
    !r.evidence.length && "candidate evidence missing",
    r.evidence.some((e) => !e.verified) &&
      "candidate evidence verification pending",
    !r.sourceCoverageConfirmed && "complete claim coverage unconfirmed",
    !r.disputes.length &&
      "disputed-view scope needs scholarly assessment (absence is not consensus)",
    !r.genderNotes.length &&
      "gender applicability needs assessment (absence is not no difference)",
    !r.translations?.en && "English religious translation missing",
    "qualified approval pending",
  ]
    .filter(Boolean)
    .join("; ");
  return `| ${r.id} | ${r.stageId || "—"} / ${r.category} | ${r.editorialReview?.bodyStatus || "unspecified"} | ${r.stepsAr.length} | ${r.evidence.map((e) => e.sourceId).join(", ") || "none"} | ${r.evidence.filter((e) => e.verified).length}/${r.evidence.length} | ${r.sourceObservations?.length || 0} / ${r.sourceObservations?.filter(o => o.quotationAr).length || 0} | ${r.evidence.filter((e) => e.exactArabicText).length}/${r.evidence.length} | ${r.evidence.filter((e) => e.hadithGrade && e.gradeCitation).length} | ${r.editorialReview?.researchNotesAr.length || 0} / ${r.editorialNotes.length} | ${gaps} | ${[...new Set(publicationIssues(r, reviewSources))].join("; ")} |`;
});
const output = `# Umrah religious-content gap matrix — acceptance refinement

Generated from the existing effective review records, without modifying them. Exactly ${reviewRecords.length} stable IDs: 34 rites, 16 FAQ drafts and one supplication candidate. This inventory is complete for the current corpus, not a claim that every jurisprudential question is covered. No new source retrieval, claim verification, grade, translation verification or approval was performed.

All records remain needs_review; all sourceCoverageConfirmed flags remain false. Candidate source existence, partial retrieval observations, verified evidence, complete claim coverage and qualified approval are separate states. Quotation presence below does not mean exact quotation/context/location verification. Grade count means populated grade+citation fields, not independent grade verification. Missing disputes/gender notes require assessment, not invented differences or claims of consensus. Arabic originals and English meanings require separate review.

The protected reader retains the actual research/reference notes and reviewer feedback. Counts below identify pending material without copying unapproved normative text into this public engineering document. Review each reference's exact URL, locator, quotation, surrounding context, claim alignment and permissions in the protected evidence viewer; then record independent qualified findings. Source observations remain partial and never satisfy publication gating. Existing correction flags remain unresolved; no reviewer responses are exported by this script.

| Stable ID | Stage / category | Body state | Structured steps | Candidate source IDs | Evidence verified/total | Partial observations / quotes | Quote present/total | Grade+citation fields | Research/editorial notes | Outstanding gaps | Publication blockers |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
${rows.join("\n")}

## Stage-level presentation and review handoff

The reusable GuidanceSequence numbers existing records without reordering or rewriting them; GuidanceSteps displays only supplied structured steps. The public reader receives only records passing the existing per-locale publication gate. The protected editorial reader may display draft Arabic steps under its existing unapproved warning; absent steps are not generated from narrative prose. Stage progress remains personal tracking, not proof of ritual validity. English draft fallback stays explicitly unverified.

Before any public promotion: resolve each record's listed blockers, research and original correction flags; assess legal classification, applicability, disagreements and gender guidance; verify Arabic text/context and independently verify any English meaning; obtain actual qualified reviewer identity/qualifications/date and explicit coverage. Re-run publication/leak tests. Do not merely flip statuses to populate an empty guide. No Hajj records or new IDs were added.
`;
const path = "docs/RELIGIOUS_CONTENT_GAP_MATRIX.md";
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8") !== output)
    throw Error(
      "Gap matrix is stale; run node scripts/religious-gap-matrix.mjs",
    );
} else writeFileSync(path, output);
console.log(
  `PASS: wrote gap inventory for ${rows.length} unchanged stable records; no approvals generated.`,
);
