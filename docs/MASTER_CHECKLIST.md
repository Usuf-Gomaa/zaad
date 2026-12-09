# Master checklist — M03 handoff and release gates

Updated 2026-12-09. Checked items mean delivered planning/export artifacts or verified baseline facts, **not owner/scholarly approval**. Current application remains 0.4.0; M04 has not started.

## M03 deliverables

- [x] Inspect actual branch/history/working tree, package, content and schema; initial baseline main/c5dc814 was clean. No implemented Cloudflare/v0.4.1 configuration found.
- [x] [Final master specification v2](ZAAD_MASTER_SPECIFICATION_V2.md): web/PWA-only, brand/slogan verification gate, all requested modules, free/privacy boundaries.
- [x] [Expansion architecture](EXPANSION_ARCHITECTURE.md): separate domains, immutable originals/search indexes, shared save/capability/offline contracts.
- [x] [M01–M12 roadmap](IMPLEMENTATION_ROADMAP.md): objective, inputs, dependencies, deliverables, role owner, effort, acceptance, tests, Go/No-Go and parallel/sequential work for each.
- [x] This master checklist.
- [x] [Religious review master plan](RELIGIOUS_REVIEW_MASTER_PLAN.md): real-source handoff and ongoing parallel review.
- [x] [Privacy/analytics spec](PRIVACY_AND_ANALYTICS_SPEC.md): off by default, optional metrics, forbidden data, pseudonyms/consent/outbox/dedup/retention/dashboard/admission.
- [x] [Free-tier model](FREE_TIER_CAPACITY_MODEL.md): official limits, requests, CPU, rows/index overhead, storage, cleanup, peaks, retries/backlog and failure thresholds at 10k DAU.
- [x] [Browser matrix](BROWSER_COMPATIBILITY_MATRIX.md): support targets, capability fallbacks, manual gaps and excluded background behavior.
- [x] [Reminders/prayer/fasting spec](NOTIFICATIONS_AND_PRAYER_TIMES_SPEC.md): manual city/optional permission, candidates, monthly cache/freshness and review boundaries.
- [x] [Data/offline plan](DATA_MIGRATION_AND_OFFLINE_PLAN.md): actual schemas, backup-v2 limit, additive proposal and safe update preservation.
- [x] [Production infrastructure plan](PRODUCTION_INFRASTRUCTURE_PLAN.md): Cloudflare target, registrar/checkout caveats, Caddy fallback and no automatic spend.
- [x] Six separate [content inventories](content-inventories/QURAN_REVIEW_SPEC.md): Quran, Adhkar, Dua, Ruqyah, fasting and Hajj; new entries are unapproved research slots.
- [x] Standalone Arabic-first Markdown + JSON + manifest in `.private-editorial/M03/2026-12-09/`; 51 IDs, 14 correction flags, source limits, actual briefs, blank reviewer fields and 15 consolidated questions.
- [x] Private handoff folder excluded from Git and public builds; no source approval/status changes.
- [x] [Acceptance/validation report](M03_ACCEPTANCE_REPORT.md) distinguishes newly performed checks from old application tests.

## Owner/reviewer acceptance still required

- [x] Owner's final product decisions recorded as binding scope, rather than reopening the web/PWA-only decision.
- [ ] Owner accepts M03 architecture choices/handoff and assigns actual review/implementation roles.
- [ ] Owner explicitly authorizes M04; no automatic continuation.
- [ ] Appoint actual qualified reviewer(s), confirm their scope and privately dispatch the handoff through an agreed channel.
- [ ] Obtain actual source permissions/corpus edition decisions; final Quran text/slogan comparison and English religious review where included.
- [ ] Decide additive module-storage and expanded-backup strategy before implementing it.
- [ ] Decide staffing/review availability before converting 64–110 engineering days into a calendar commitment.

## Later implementation and launch gates

- [ ] M04: exact current data and backup-v2 preservation, new repositories/write guards and failure-tested restore strategy.
- [ ] M05: 114 verified Arabic surahs, separate search index, offline reader/bookmarks/daily verse; no Quran audio/translation.
- [ ] M06: source/grade/count/permission approval, complete adhkar occasions, personal/curated distinction and Ruqyah boundaries.
- [ ] M07: authority-tested calculations/timezones, denied-GPS/manual-city fallback, monthly cache/freshness and reviewed fasting/date exceptions.
- [ ] M08: preserve Umrah IDs; separately review Hajj type/stage paths and new data keys.
- [ ] M09: optional telemetry only after actual consent/privacy/cost/abuse/load results; otherwise stay off.
- [ ] M10: real qualified approvals, correction reconciliation, source/translation scope, current full tests and physical accessibility/device evidence.
- [ ] M11: owner-approved actual domain/cost/Free accounts/configuration and deployment, all-host private access, TLS/DNS, quota failure and rollback.
- [ ] M12: explicit owner release approval, exact tested artifacts, accurate bilingual copy and post-launch checks.

## Immutable boundaries for this milestone

- [x] No new application modules, dependency installation, schema migration or user-data reset.
- [x] No deployment/version upload, domain purchase, analytics activation or external account change.
- [x] No GitHub push, visibility change, automatic M04 work or fabricated reviewer decisions.
- [x] Existing public/local-review/remote-staging configurations and artifacts retained; current public allowlist stays empty.

Unchecked external acceptance is a real gate, not a failed export. See the acceptance report for exact validation evidence and remaining blockers.

## M04 engineering checkpoint — 2026-12-09

- [x] M03 accepted docs merged via PR #1; private handoff/source hashes intact and ignored.
- [x] Owner approved additive zaad-modules v1 and independent imports; core v2/personal backup v2/editorial v1 preserved.
- [x] Bilingual registry/lazy routes, compact quick access/directory, honest planned states and shared status/capability/civil-day utilities.
- [x] Non-destructive module import; synthetic quota/conflict rollback, retry and update barrier tests.
- [x] Verified pack foundations with empty catalog; no new corpus/search implementation.
- [x] Local 56 unit/integration, 12 browser tests; public build/gate, i18n, security, 21 Caddy loopback checks and audit zero vulnerabilities. Final CI status in M04 report.
- [x] Measured artifact/cache and synthetic runtime/backup cost; no DB separation speed claim.
- [ ] Owner M04 acceptance/authorized merge; physical-device/Safari/screen-reader QA.
- [ ] Real-pack cross-tab locking/crash reconciliation, licensed corpus/search verification and future coordinated restore tests.
- [ ] Explicit M05 authorization. No deployment, analytics, new cloud resources, paid usage or scholarly approval.

Historical M03 statements that M04 had not started are superseded by this dated checkpoint.
