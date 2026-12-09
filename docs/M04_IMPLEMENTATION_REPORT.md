# M04 implementation and acceptance report

2026-12-09. Existing ZAAD repository, application version **0.4.0**. Engineering checkpoint, not an accepted release. No deployment, analytics activation, cloud resources, user-data reset or religious promotion. M04 only; M05 has not started.

## 1. Executive summary

Implemented shared modular UI and data infrastructure with the owner-approved additive module database. Core schemas, backup v2, routes and religious gate are preserved. M04 is submitted for owner review in [draft PR #2](https://github.com/Usuf-Gomaa/zaad/pull/2), unmerged. Physical-device and future real-content-pack gates remain explicit.

## 2. M03 GitHub checkpoint

Fetched and reconciled main/c5dc814; reviewed the existing 20-path documentation checkpoint and private exclusions. Branch `docs/m03-master-specification`, commit `295efc69147659b9a6ca203af2b8e789dc8e3468`; [PR #1](https://github.com/Usuf-Gomaa/zaad/pull/1) squash-merged under explicit owner authorization at `21ed4c69ca46ef6b382c7ed7b2b1ddfdb9650c57`. Local main advanced fast-forward before creating M04 branch. No CI workflow existed for that docs-only checkpoint; local document/hash/exclusion checks passed. Repository visibility was independently found public and left unchanged. Private scholar exports were never committed. GitHub connector PR writes returned 403; authenticated Git/REST fallback succeeded without exposing credentials.

## 3. M04 completed and pending deliverables

- Stable eleven-module registry and namespace contracts; existing four primary destinations preserved. A compact home section shows at most three shortcuts. Directory and honest planned routes avoid implying Quran/Adhkar/Dua/Ruqyah/prayer/fasting/Hajj are implemented.
- Arabic/English local UI keys, persistent language, RTL/LTR, lazy route chunks, shared loading/empty/unavailable/error states, skip link, heading focus and safe failed-route retry. Existing notes/du'as are never translated.
- Capability detection, secure UUID fallback, IANA timezone/local civil-day helpers; no permission requests merely for detection. Optional estimates, file handling and pack capability fallbacks.
- Owner-approved `zaad-modules` v1 repositories, independent validated merge-only backups, same-day selection foundation, serialized queue and tracked transaction/update guard integration.
- Approved-manifest pack lifecycle foundation: bounded streaming/hash verification, progress/cancel/retry, publish pointer after validation, retain one predecessor, targeted removal and storage visibility. Production catalog is empty. Remote staging keeps cache APIs disabled for private drafts.
- GitHub Flow rules, Conventional Commits, release policy, bounded read-only CI, reproducible measurements, gzip hosting verification and security patch.

Pending by design: real corpus/shards/search, complete future modules, unified portable recovery coordinator, physical QA, cross-tab pack-operation locking/crash-orphan reconciliation before shipping downloadable packs. Those are not claimed as completed features.

## 4. Architecture and alternatives

Extracted existing feature bodies from the monolithic entry point into lazy route modules; shared components own consistent save/status behavior. The service worker still precaches routes for offline use; lazy loading defers execution, not all downloads. Shared manifest references avoid corpus duplication. Quran source/search initialization is deferred to M05 with nonreligious fixtures available for foundation tests. [ADR-004](STORAGE_ARCHITECTURE_DECISION.md) compares existing-DB migration, separate DB and deferral, including atomicity, rollback and maintenance costs.

## 5. Storage decision and restore boundaries

Owner explicitly approved option B on 2026-12-09. No storage approval remains pending for these two M04 stores. `zaad` stays v2, personal backup stays v2, `zaad-editorial` stays v1; new database is `zaad-modules` v1. Core, module and editorial operations are independently named/versioned. Module import validates before confirmation/transaction, adds absent records, skips identical records and rolls back on conflicts; no overwrite or store clearing. Existing explicit personal replace/delete flows retain their core-only scope.

Module transactions and pack operations participate in SaveQueue and the safe-update barrier. Backup file reading itself blocks update activation until completed/cancelled. Synthetic second-store quota failure rolls back earlier inserts; retry and read-only export remain usable. A future envelope needs separate adapters, checkpoints, recovery journal, interruption and compensation tests; no cross-database atomic restore is claimed. Historical backup v1 remains unsupported without a real validated converter/fixture.

## 6. Preservation evidence

Unit tests compare exact core backup data and editorial feedback before/after module imports, assert schema versions, reject format mixing and preserve same-day selection. Existing migration/backup/autosave tests remain. Browser tests cover exact mixed Arabic/English notes while switching language, offline hard reload, per-trip checkbox/reset behavior, personal replace/restore and pre-language backup v2. A real waiting-worker update requires confirmation, waits for writes and rejects another open tab. All tests use isolated synthetic data; no owner's existing browser profile was inspected or reset.

Browser tests caught delayed controlled-select values after queueing: handlers now capture values synchronously, backed by a regression test. Remote Linux CI caught English narrow-screen overflow; constraints wrap content rather than hide overflow, and diagnostic strict assertions remain.

## 7. Actual measurements

Final observations and raw samples: [M04_MEASUREMENTS.json](M04_MEASUREMENTS.json). Reproduction, budgets and physical QA protocol: [performance/storage plan](PERFORMANCE_AND_STORAGE_BUDGET.md). Core payload is approximately 0.78 MiB versus provisional 3 MiB target; initial JS is about 449 KB raw/146 KB gzip estimate. Two font weights plus compatibility formats total 280,760 bytes. No approved reference pack bytes are shipped.

Desktop Chromium startup, navigation, JS heap, task duration and 1,000-record backup timings are observations with automation overhead, not physical-device guarantees. Navigation timing includes scrolling/click stability; do not compare it directly with pure render latency. Origin storage estimates include metadata and multiple databases; JS heap is not device RAM. No same-DB comparator was run, so separation is not claimed faster. Complete Quran/search memory and physical Safari remain unmeasured.

## 8. Scalability

[Five population scenarios](SCALABILITY_AND_FAILURE_ISOLATION_PLAN.md) separate direct static delivery from optional telemetry. Full telemetry exceeds modelled Free D1 writes before 50k daily installations. Propose bounded 8k accepted installation-days/day, stable sampled cohorts, cleanup reserves, backlog rejection and kill switches; reduce/disable collection instead of requiring payment. Daily arithmetic is not burst/abuse/load proof. Actual D1/index/admission CPU/counters/account-wide quotas require M09 testing. No telemetry code or infrastructure was activated.

## 9. Current verification and CI

| Check | Current local result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run i18n:check` / build precheck | Passed; bilingual UI catalog |
| `npm test` | 56 tests, 14 files passed |
| `npm run build` | Passed; public Vite + injected service worker |
| `npm run test:e2e` | Passed: 12 tests, final full local run 33.9 s |
| `npm run publication:check` | Passed; 51 IDs retained, all unapproved, no draft/provenance/editorial leak |
| `npm run security:check` | Passed static hosting/private staging policy |
| `npm run hosting:test` | 21 real Caddy loopback auth/routing/cache/gzip scenarios passed |
| `npm audit` | Zero vulnerabilities after scoped minimatch 11.0.12 override |
| Build/runtime measurement scripts | Passed isolated synthetic measurement runs |
| Private manifest/source SHA-256 + Git exclusion | Passed |

There is no configured lint engine: no lint pass claimed. An initial sandbox browser run could not locate Chromium; reran with the existing repository-local browser. One earlier trip regression and changed deletion-label locator were corrected, not waived. CI initial run [48253837987](https://github.com/Usuf-Gomaa/zaad/actions/runs/48253837987) failed one strict 320px English layout assertion after 11 browser passes. The corrected run and final head status are recorded below. No artifact upload, retained private exports, paid runners or deployment workflow.

## 10. Religious review status

All 51 IDs unchanged: 34 rites, 16 FAQs, one supplication candidate, all needs_review with no scholarly/English approvals. Forty-three narrative drafts, seven research briefs, one exact-text-pending candidate; 22 lack candidate evidence; 14 correction flags remain. Five partial source observations retain their original metadata; no new verification/grades/identities/dates invented. Structured disputed positions remain incomplete. Private package files and both input source documents match manifest-bound hashes; MANIFEST exists intact and ignored. No invitations sent. Public allowlist remains empty; public bundles exclude unapproved content. Qualified review is independent parallel work.

## 11. GitHub workflow and commits

Branch: `feat/m04-shared-infrastructure`, based on accepted M03 main. Focused checkpoints:

| Commit | Purpose |
| --- | --- |
| 6a9e74f | Permanent engineering rules and owner-approved storage ADR |
| cb0e18e | Independent module persistence/backups and pack/shared contracts |
| 20a8e02 | Modular offline UI and serialized form value preservation |
| 3f95aa4 | CI, security patch, hosting/measurement tooling |
| b964cd4 | Mobile reflow, pending backup-read guard and measurement correction |

These checkpoints were pushed. Final documentation commit is discoverable in PR history and recorded in the user handoff; a report cannot contain its own future hash. [M04 draft PR #2](https://github.com/Usuf-Gomaa/zaad/pull/2) must remain unmerged until owner acceptance. No force pushes, release tags or visibility changes.

## 12. Remaining gaps and blockers

Owner acceptance/merge is pending. Physical Android/iPhone, Safari/Home Screen, Firefox/Edge, screen readers, real eviction/quota/low-RAM behavior and remote authenticated TLS/DNS remain unverified. No live endpoint or Cloudflare deployment is proven. Real-pack concurrency/crash cleanup and full-corpus search are later implementation gates; coordinated portable restore is not shipped. Reviewers must supply actual source coverage, disputed positions, translations and qualified approval. CI failure, if any remains at final head, blocks acceptance.

## 13. Milestone status

M01/M02 software foundations retained, religious review remains open. M03 accepted/merged. M04 engineering submitted for acceptance; local verification complete subject to final checkpoint below. M05–M12 remain planned. Analytics stays off until separately accepted M09. Hosting/deployment remains outside this authorization.

## 14. M04 acceptance checklist

- [x] Approved storage architecture with explicit independent restore and no silent replacement.
- [x] Existing schemas/backups/user text/routes and religious IDs/gate preserved by automated fixtures.
- [x] Shared UI/navigation/capability/day/pack foundations with honest availability labels.
- [x] Quota/transaction/conflict/retry and pending-write/read update protection coverage.
- [x] Current builds/tests, measurements and documented free-tier failure isolation.
- [x] Required remote CI success verified at application checkpoint b964cd4; final documentation-head checks remain required before merge.
- [ ] Owner reviews directory/backup boundary UX and accepts M04; authorizes merge.
- [ ] Physical/manual QA acknowledged and scheduled before a public release.

## 15. M05 Go/No-Go

**No-Go now.** Do not automatically begin M05 or merge M04. After M04 acceptance and green final CI, the owner may authorize M05 engineering using nonreligious fixtures while corpus license/exact-text/slogan verification proceeds. Public Quran content remains gated on genuine verification, not milestone acceptance alone.

## 16. Suggested next prompt

“Review M04 PR #2 and its final checks, independent backup UX and outstanding manual gates. If accepted, explicitly authorize its merge. Do not deploy or start M05 yet. Prepare a bounded M05 plan covering licensed exact Arabic corpus verification, per-surah shards/search, real-pack cross-tab/crash recovery and physical-device acceptance; request separate implementation authorization.”

## Final verification checkpoint

Application checkpoint `b964cd4` passed [GitHub run 48254822202](https://github.com/Usuf-Gomaa/zaad/actions/runs/48254822202), including locked installation, type/i18n, 56 unit/integration tests, public build/gate, verified Caddy, all 12 browser tests, security/21 hosting scenarios, footprint budget and npm audit. The earlier Linux overflow failure is resolved; no assertion was weakened. Final local full browser run: 12 passed in 33.9 s. A final documentation-only checkpoint follows this report; consult PR #2 checks for that exact head before merging. Owner acceptance is still pending.

Final measured public artifact: 833,522 bytes; actual Cache Storage response payload 813,230 bytes across 30 unique entries (Workbox build log includes duplicate precache entries). Entry JS 449,016 bytes, local gzip estimate 145,701 and Brotli 124,520; fonts 280,760 bytes. Five isolated Chromium 159 samples: median first home heading 296.4 ms, automated route transition 363.3 ms, JS heap 6,051,104 bytes. Renderer task duration across startup/navigation was 0.19–0.22 s approximately; see raw samples for exact values. This is not whole-process CPU/battery use.

Synthetic module round trip: 1,000 nonreligious records, 148,903-byte compact input and 232,940-byte pretty export; automated import 355.7 ms/export 265.9 ms. Origin estimate grew from 921,287 to 1,400,519 bytes; reported aggregate IndexedDB allocation from 73,728 to 552,960 bytes while cache bytes were stable. That includes creation/index/metadata overhead, not an exact per-record budget or causal database performance comparison. Page resource transfers exclude worker precaching; new contexts do not flush OS/server caches. No physical-device, live-hosting or full-corpus result is implied.
