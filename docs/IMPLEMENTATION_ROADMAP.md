# Implementation roadmap — M01 through M12

M03 planning baseline: 2026-12-09, application 0.4.0 / c5dc814. The new milestone names replace earlier product-roadmap naming, not history. Legacy M0–M3 implementation reports concern the initial companion/offline work; they are **not** evidence that the expanded M03–M12 scope is already delivered.

Owners below are roles. The project owner must appoint actual people; no scholar, bilingual reviewer or approval date is assumed. Effort ranges are **engineering person-days**, not elapsed promises or claims about time already spent. External sourcing, scholarly availability, procurement and owner approvals can extend the calendar independently.

## M01 — Product Foundation

- **Objective:** establish the ZAAD brand, web/PWA shell, privacy boundaries and dependable personal-tool baseline.
- **Inputs:** existing 0.4.0 code, original specification, saved tests and M03 scope precedence.
- **Dependencies:** owner's binding web/PWA-only and no paid/account-based product decisions, already provided in M03.
- **Deliverables:** reusable React/TypeScript/Vite shell, mobile identity, personal tools, no unwanted network services; reconciled baseline.
- **Owner:** product owner + frontend engineer.
- **Effort:** historical foundation exists; 1–2 days revalidation/reconciliation if needed.
- **Acceptance:** core local workflows remain functional; no native/store/paid feature branch is introduced; current version is accurately labelled.
- **Tests:** existing personal-feature, RTL/mobile, persistence and offline scenarios; manual device gap register.
- **Go/No-Go:** Go for reuse; No-Go for claims of complete religious guidance or guaranteed storage.
- **Workstreams/status:** baseline implementation present, not reimplemented in M03. Revalidation can overlap content research; later UI changes wait for M04.

## M02 — Umrah and Editorial Foundation

- **Objective:** preserve stable personal tracking and establish a real source/reviewer boundary.
- **Inputs:** 51 current records, 14 correction flags, v2 draft and v2.1 addendum.
- **Dependencies:** M01 and strict publication gate.
- **Deliverables:** current private readers/evidence/feedback plus standalone M03 scholar handoff; public draft exclusion.
- **Owner:** content editor + engineer; qualified scholar separately appointed by owner.
- **Effort:** foundation exists; 2–4 days coordination/verification, excluding external review.
- **Acceptance:** 34 rites/16 FAQs/one candidate export exactly; gaps preserved; no feedback action self-approves.
- **Tests:** ID/hash/record equality, gate/leak checks, feedback save/retry/export and offline local reader.
- **Go/No-Go:** Go for editorial handoff; No-Go for normative public promotion without real review.
- **Workstreams/status:** software foundation present; religious completion open. Review should run alongside M04–M09, not wait for Hajj implementation.

## M03 — Final Product Scope and Architecture

- **Objective:** reconcile final decisions, interfaces/data/hosting/privacy plans and release gates.
- **Inputs:** owner's M03 request, current source/history/schema, actual content and current official platform references.
- **Dependencies:** audit M01/M02 without assuming proposals were implemented.
- **Deliverables:** eleven requested specifications, six content inventories, private Markdown/JSON handoff, validation/acceptance report.
- **Owner:** product/architecture engineer; owner accepts scope and identifies content reviewers.
- **Effort:** planning allowance 2–4 days; artifacts are prepared in this milestone, not a runtime version release.
- **Acceptance:** all requested files/fields present, official-limit references, explicit 10k-DAU model, exact-source exports and unchanged runtime/approval/schema.
- **Tests:** document-link/content completeness, export equality, source hash preservation, arithmetic and baseline artifact exclusion checks.
- **Go/No-Go:** technical handoff can pass; starting M04 is blocked until owner approval.
- **Workstreams/status:** specifications and handoff prepared locally; no GitHub push, deployment, account action or new module implementation.

## M04 — Shared UI and Data Infrastructure

- **Objective:** make expansion safe before adding content modules.
- **Inputs:** accepted M03 contracts, current DB/backup fixtures, module navigation proposal.
- **Dependencies:** explicit M03 acceptance/M04 owner approval; storage and backup-envelope choice.
- **Deliverables:** module registry/navigation, shared accessible components, repository adapters, additive module storage, versioned backup coordinator or explicit independent-restore UX, local-day helper and capability layer.
- **Owner:** frontend/data engineer; owner accepts navigation/migration scope.
- **Effort:** 6–10 days.
- **Acceptance:** `zaad` v2/old backups preserved, exact personal text, new writes participate in update barrier, no fake atomic cross-DB restore.
- **Tests:** migrations/restore failure injection, blocked/quota storage, language while writing, DST/local-day fixtures, multi-window updates, keyboard/RTL.
- **Go/No-Go:** No-Go for destructive migration, renamed religious IDs or automatic M05 launch with unreviewed content.
- **Workstreams:** contracts/accessibility and religious source research can overlap; approve storage before dependent module persistence.

## M05 — Quran Module

- **Objective:** complete verified Arabic-only offline Quran reading.
- **Inputs:** all 114-surah inventory, selected licensed exact edition/manifest and qualified text review.
- **Dependencies:** M04 pack/storage/search contracts; source permissions.
- **Deliverables:** immutable text pack, derived search index, reader, bookmarks/position/font size and once-local-day section-entry verse.
- **Owner:** Quran content editor + frontend engineer + independently appointed text verifier.
- **Effort:** 6–10 engineering days; corpus verification lead time additional.
- **Acceptance:** all 114 surahs/counts match chosen edition, notices preserved, display text untouched by search normalization; no audio/translation.
- **Tests:** hash/order/verse keys, Arabic rendering, index mapping, low-memory search, local-day boundaries, offline complete/partial pack and bookmark backup.
- **Go/No-Go:** No-Go until license/independent corpus and slogan checks are recorded.
- **Workstreams:** reader UI can use nonreligious fixtures while source verification runs; public pack assembly is sequential after approval.

## M06 — Adhkar, Dua and Ruqyah

- **Objective:** comprehensive individually reviewed occasion packs while preserving personal du'as.
- **Inputs:** 42-category adhkar inventory, Dua/Ruqyah specs, authorized source editions and reviewer responses.
- **Dependencies:** M04; M05 Quran text where reused; qualified evidence/count review.
- **Deliverables:** authenticated packs, sources, counts/null handling, accessible local counters/favorites and daily supplication; Ruqyah subsection.
- **Owner:** hadith/content editor, engineer and qualified scholar; bilingual reviewer if meanings are included.
- **Effort:** 10–18 days plus sourcing/review.
- **Acceptance:** no invented grades/counts, personal prose clearly distinct, each released record's context/variants/permission reviewed.
- **Tests:** record/schema/gates, duplicate/cross-reference integrity, counters, favorites, daily selection, both locales and offline pack failure.
- **Go/No-Go:** unapproved items stay out; empty approved inventories have honest empty states.
- **Workstreams:** UI/counters and occasion-by-occasion editorial work can overlap after shared contracts; public release depends on review.

## M07 — Prayer Times and Fasting

- **Objective:** reliable private schedules with explicit permissions and religious/calendar boundaries.
- **Inputs:** calculation/API evaluation, authority fixtures, reviewed fasting rules and local Hijri decisions.
- **Dependencies:** M04; qualified method/calendar/rule decisions; provider/license/privacy checks where used.
- **Deliverables:** manual city + optional GPS, configurable methods/tuning, monthly offline cache/freshness, in-app reminders and private fasting plans/progress.
- **Owner:** calculation/data engineer + UI engineer + qualified reviewer for guidance.
- **Effort:** 10–16 days plus review.
- **Acceptance:** no compulsory location/provider, stale/wrong-city values not mislabelled, no closed-app scheduling promise or reward scoring; exclusions/unknown cases handled.
- **Tests:** city/zone/DST/high latitude, provider errors, consent/CSP/permissions, local Hijri adjustments, conflicts/prohibited-day fixtures, offline and backup.
- **Go/No-Go:** No-Go for a recommendation engine with unreviewed exceptions or an API required for core operation.
- **Workstreams:** prayer calculations and fasting content review parallel; common calendar/time primitives first. Calendar export stays optional/unaccepted.

## M08 — Umrah and Hajj Completion

- **Objective:** finish qualified Umrah guidance and separate Hajj pathways without breaking current tracking.
- **Inputs:** actual 51-record handoff/responses, Hajj types/stage inventory and reviewed source collection.
- **Dependencies:** M04, ongoing M02 review, source scope/identity decisions; do not assume Umrah approval covers Hajj.
- **Deliverables:** individually approved Umrah/FAQ records and Hajj type/stage packs, applicable checklists and new private trip keys.
- **Owner:** pilgrimage content editor, engineer and qualified pilgrimage reviewer.
- **Effort:** 12–20 days plus substantial independent review.
- **Acceptance:** all old IDs/progress survive, new Hajj keys are separate, audience/disputes/exceptions accurate, no automatic validity/fidyah verdict.
- **Tests:** source gates and public exclusion, type/stage fixtures, exceptional transitions, old trip data, review export/history, offline/mobile.
- **Go/No-Go:** No-Go for unresolved normative claims; partial release requires explicit owner scope decision and truthful labels.
- **Workstreams:** Umrah reconciliation and Hajj research can run alongside M05–M07; final pack publication waits for M10 sign-off.

## M09 — Privacy and Analytics

- **Objective:** either demonstrate minimal optional analytics within Free/privacy constraints or deliberately ship with it off.
- **Inputs:** consent/data contract, quantitative model, actual Free account/abuse-control availability and load fixtures.
- **Dependencies:** M04 telemetry isolation, owner activation/privacy decision; M11 live controls before activation.
- **Deliverables:** if authorized, bounded outbox/ingestion, aggregates, owner dashboard, cleanup/kill switch; otherwise documented disabled status.
- **Owner:** privacy/security/backend engineer + project owner.
- **Effort:** 6–10 days for optional implementation/testing, not included in M03.
- **Acceptance:** no sensitive fields, no automatic payment upgrade, asset serving independent, measured budgets at 10k DAU and transparent install/retention limitations.
- **Tests:** off/on/revoke network capture, spoofing/replay, duplicate revisions, backlog/admission, D1 row/index costs, CPU/peaks, dashboard access and quota failure.
- **Go/No-Go:** No-Go for collection if privacy, Free cost or abuse gates fail. Public product may proceed without analytics.
- **Workstreams:** backend/dashboard can overlap nondependent module work after approval; activation is sequential after privacy and infrastructure gates.

## M10 — Religious Approval and Quality Assurance

- **Objective:** reconcile ongoing review and validate final adopted product across devices/locales.
- **Inputs:** actual qualified decisions, corpus/record evidence, translation decisions and all module fixtures.
- **Dependencies:** corresponding modules ready for assessment; review starts earlier rather than beginning here.
- **Deliverables:** traceable decision matrix, approved release allowlist/locale scope, resolved correction flags or excluded records, full QA and manual-device evidence.
- **Owner:** QA engineer, content lead, appointed scholars/translation reviewers and project owner.
- **Effort:** 8–15 engineering days plus unbounded external review scheduling.
- **Acceptance:** genuine identity/qualifications/date/scope recorded, no unapproved public material, all adopted release requirements verified and limitations explicit.
- **Tests:** complete unit/browser/content/security suite; VoiceOver/TalkBack/desktop screen reader, iOS/Android storage/install/update, privacy capture, licensing and backup.
- **Go/No-Go:** unresolved blockers mean exclude affected scope or No-Go, never fabricate approval to meet a date.
- **Workstreams:** continuous QA/review parallel with development; final release freeze/reconciliation sequential.

## M11 — Production Infrastructure

- **Objective:** prepare and, only with separate authorization, establish the chosen Free infrastructure securely.
- **Inputs:** actual domain/cost decision, exact tested artifacts, hosting/Access/rollback plans and optional analytics decision.
- **Dependencies:** M03 cost contract, M10-approved release content, owner cloud/DNS/deployment authorization.
- **Deliverables:** pinned reviewed Cloudflare configuration, isolated targets, live authorization/DNS/TLS validation if deployed, archive/rollback and cost monitoring; Caddy fallback retained.
- **Owner:** infrastructure/security engineer + account/domain owner.
- **Effort:** 4–7 days, excluding domain/certificate/procurement lead time.
- **Acceptance:** no unexpected paid product, no private alternate-host bypass, assets independent of analytics, origin/data safety and rehearsed rollback.
- **Tests:** local config/auth/routing, anonymous/wrong/revoked identities, live headers/assets/certificates, quota degradation and old-client updates after authorized rollout.
- **Go/No-Go:** preparation acceptance is not upload permission. No-Go for open private versions or uncertain recurring costs.
- **Workstreams:** local configuration planning can overlap M10; purchase, DNS, account changes and upload are separate sequential approved actions.

## M12 — Public Launch

- **Objective:** release only the accepted, reviewed, tested web/PWA product.
- **Inputs:** signed owner release checklist, actual qualified approvals, tested artifact hashes and rollback target.
- **Dependencies:** M10 and M11, privacy statement/log policy and support/known-limitations copy.
- **Deliverables:** authorized public release, bilingual accurate release notes, install/offline/support guidance, post-launch verification and recovery contact/process.
- **Owner:** project owner authorizes; release engineer executes; content lead verifies scope.
- **Effort:** 2–4 days rollout/monitoring allowance.
- **Acceptance:** adopted scope actually available, no false complete-guide/official-affiliation claims, no paid/account feature, personal-data preservation and accessible mobile usage.
- **Tests:** live smoke, clean install/offline, migration/backup, returning-client update/rollback, disabled analytics and privacy/error checks.
- **Go/No-Go:** final owner authorization required. Unreviewed normative material, data-loss regression or access/cost violation blocks launch.
- **Workstreams:** support preparation parallel; final upload, smoke test and release decision sequential. No app-store workstream.

## Critical path and proposed timeline

M03 acceptance → M04 shared contracts → module engineering M05–M08 → M10 release reconciliation → M11 authorized infrastructure → M12. Scholarly sourcing/review runs continuously from the immediate M03 handoff; it must not wait for the final QA stage. M09 is optional and must not block a privacy-first static launch merely to reach an analytics target.

M04–M12 engineering ranges total **64–110 person-days**, roughly **13–22 working weeks for one full-time engineer**, before unbounded external approval/procurement delays. With additional explicitly assigned people, UI, source review and infrastructure preparation may overlap, but estimates do not assume free parallel capacity. Indicative sequence: weeks 1–2 shared infrastructure; weeks 3–10+ reader/content/calculation work; weeks 11–17+ pilgrimage/optional telemetry; weeks 13–22+ reconciliation, infrastructure and launch. These windows overlap and are not a promised launch date. Owner chooses staffing, release subset and reviewer availability before scheduling calendar dates.

## M04 implementation checkpoint — 2026-12-09

Shared foundations and approved independent module storage are implemented on `feat/m04-shared-infrastructure`, submitted in [draft PR #2](https://github.com/Usuf-Gomaa/zaad/pull/2). Current results, limitations and acceptance gates: [M04 report](M04_IMPLEMENTATION_REPORT.md). M03 PR #1 is merged; M04 remains unmerged pending owner acceptance. M05 has not started and is not automatically authorized. Cross-tab pack locking/crash reconciliation, approved corpus/search and physical-device QA remain future gates. Analytics/cloud deployment remain disabled.
