# Religious review master plan — immediate private handoff

M03 / 2026-12-09. Research/editorial document; no religious approvals issued. Reviewer roles are unassigned until the owner identifies real qualified people. The operational review is ready to begin, but no invitation/message has been sent and no response is claimed.

## Current actual state

There are 51 stable records: 34 rites, 16 FAQ answers and DUA-Q2-201. All are needs_review, sourceCoverageConfirmed=false, with no qualified reviewer identity/date or approved English religious records. Forty-three narrative drafts are not necessarily complete scholarship. Seven are research briefs: B04, B06, B07, C04, D03, E02 and F04; DUA-Q2-201 has final exact text pending. Twenty-two records have no attached candidate evidence. The current overlay has no structured disputed-position entries. Fourteen original correction flags remain correction_required.

Five partial observations for B02, F01, F04, FAQ14 and DUA-Q2-201 cite four source pages. Their check metadata is dated 2026-11-23 and identifies automated retrieval, not a qualified scholar. M03 exports those observations without renewing their date or implying a new source check. All effective Evidence.verified flags remain false. Historical A01 evidence is segregated as previous-version context; it does not establish revised claims.

## Standalone private review package

Local directory: `.private-editorial/M03/2026-12-09/` (Git-ignored, never a deploy root).

| File | Contents |
| --- | --- |
| `UMRAH_SCHOLAR_REVIEW.md` | Arabic-first standalone guide containing all actual summary/full text, briefs, sources/observations, blockers, prior evidence context and blank response fields |
| `UMRAH_SCHOLAR_REVIEW.json` | All 51 effective record objects, complete prior records clearly segregated, source registry, 14 flags, source fingerprints and structured blank responses |
| `MANIFEST.json` | Counts, original input fingerprints and SHA-256 hashes of package files |
| `README.md` | Arabic handling/return instructions and privacy warning |

No browser databases, personal du'as, existing reviewer notes or credentials are read to create this package. Original source records are unchanged. Markdown retains actual incomplete briefs; JSON preserves current fields without inventing a full answer. Responses are separate from original text. Git ignore is accidental-upload protection, **not encryption, authentication or access revocation**. The owner chooses a secure channel and authorized recipient, retains an untouched original and a separately named returned response. Do not auto-upload the directory to GitHub, a public drive or hosting.

## Per-record review protocol

1. Confirm exact record ID/edition and the attached source-document fingerprint; read full actual wording, not only the title/summary.
2. Identify each normative claim, audience and context. Supply missing primary/reference locators and permitted short quotations; distinguish source existence, limited text observation, complete claim coverage and qualified approval.
3. Reconcile legal classification/school scope, alternative views, source strength, gender/illness/travel/necessity exceptions and practical versus normative advice. Missing alternatives are not evidence of consensus.
4. Check exact liturgical wording and repetition counts directly. Do not infer a special circuit, date, count or mandatory sequence from an otherwise authentic text.
5. Enter actual name/qualifications, date, scope, corrections, evidence and remaining conditions into `reviewerResponse`; fields are blank by design. Keep approval restricted to the actual text/claims reviewed. A reviewer may request research rather than approve.
6. Reconcile responses editorially without overwriting the original. Any changed wording needs scope confirmation. Record conflicts/questions for another qualified decision, never let an automatic import select a religious opinion.
7. Only after complete genuine review does a separately authorized code/content change update reviewed fields and explicit public allowlists. Feedback/export alone never changes statuses. English meaning requires independent bilingual review where included; Quran translation is out of current scope.

The export has 15 consolidated decision questions: the nine existing pilgrimage questions plus six expansion/source/calendar decisions. They cover adopted fiqh approach, tawaf purity, women's scenarios, restrictions/exceptions, crowding, liturgical wording/counts, substitution/miqat/forgotten hair removal, misleading validity language, bilingual review, Quran source/slogan, adhkar/Ruqyah standards, prayer authority, fasting date/exclusion policy, Hajj scope and daily-selection presentation. Every question has empty response/identity/date fields.

## Separate new-module inventories

| Inventory | Immediate review/sourcing task |
| --- | --- |
| [Quran](content-inventories/QURAN_REVIEW_SPEC.md) | 114 surah slots, exact edition/permission/orthography/counts, basmala and slogan comparison |
| [Adhkar](content-inventories/ADHKAR_REVIEW_SPEC.md) | 42 occasion categories, itemized reports/grades/variants/counts and digital-source permissions |
| [Dua](content-inventories/DUA_REVIEW_SPEC.md) | Separate personal prose from Quranic/Sunnah material; daily selection is organizational |
| [Ruqyah](content-inventories/RUQYAH_REVIEW_SPEC.md) | Review text, context, actions/counts and outcome/medical-boundary wording |
| [Fasting](content-inventories/FASTING_REVIEW_SPEC.md) | Schedules, prohibited-day/exception interactions, Hijri/local dates and conflicts |
| [Hajj](content-inventories/HAJJ_REVIEW_SPEC.md) | Independent type/stage paths and exceptional cases; no Umrah-derived automatic approval |

Prayer timing source/method questions are specified in [prayer/reminder design](NOTIFICATIONS_AND_PRAYER_TIMES_SPEC.md). All inventories are research scope, not authenticated new corpora. They can proceed with fixture-only UI engineering after M04 approval; public packs must wait for actual permissions/review.

## Priority and roles

- **Owner now:** choose actual qualified reviewer(s), confirm the source/school and reviewer handback policy, share the existing package privately, and secure actual consent to the task. This is a required external action, not an already completed review.
- **Content editor:** prioritize wording that could imply invalidity, prohibition, penalties or mandatory ritual sequences; reconcile the 14 flags and 22 missing-source records; keep exact source editions and changes traceable.
- **Qualified pilgrimage reviewer:** decide the 51 existing records and relevant Hajj pathways; use other specialists where their scope requires.
- **Quran text verifier:** independently compare selected Arabic corpus/slogan and typography; not merely run hashes.
- **Hadith specialist / qualified content reviewer:** validate report references, grades, contexts and repetition counts; no automated authenticity assignment.
- **Bilingual reviewer:** assess any planned non-Quran English religious meaning independently. English UI translation is a separate engineering task.
- **Engineer/QA:** maintain immutable IDs, separate stores, gates and leak tests; never substitute engineering sign-off for scholarship.

Review begins with dispatch by the owner as soon as an authorized reviewer is chosen, then continues alongside M04–M09. Weekly coordination may track unresolved questions and source gaps; it must not measure worship or manufacture approval deadlines. M10 is final reconciliation/QA, not the starting date for review.

## Release conditions

No public normative record until evidence coverage, wording/context, school/disputes/audience, permission and genuine qualified identity/date/scope pass the policy. Unknown or disputed material remains excluded or explicitly scoped only after real review. Source permissions/Arabic checks are mandatory for new Quran packs. Reviewer disagreement, missing text and translation gaps are legitimate blockers, never fields to fill with an AI identity. The current public allowlist remains empty.
