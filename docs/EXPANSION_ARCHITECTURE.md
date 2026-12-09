# Expansion architecture — specification, not implementation

M03 / 2026-12-09. Existing React/TypeScript/Vite/Dexie/Workbox architecture remains unchanged. This proposal extends it through independent domain modules rather than a rewrite or native wrapper. Public UI is bilingual; Quran content is Arabic only.

## Module boundaries

| Domain | Planned responsibilities | Must not depend on |
| --- | --- | --- |
| Quran | Immutable licensed text, verse metadata, separate search index, reading state | Analytics, GPS, a live Quran API or runtime translation |
| Adhkar | Approved occasion packs, referenced counts, local counters/favorites | A remote account or hard-coded unreviewed formulas |
| Dua | Approved Quranic/Sunnah sources, Ruqyah subdomain, existing personal repository adapter | Conflating user prose with narrated supplications |
| Prayer | City/coordinate input, method adapter, IANA timezone, calculation/cache/freshness | Analytics, compulsory GPS, background scheduling |
| Fasting | Reviewed rule catalog, Hijri adapter/local adjustment, private plans/progress | Reward scores, mandatory certainty about moon sighting |
| Umrah | Existing IDs, trips/progress, approved content and FAQ | Renaming current IDs or treating completion as validity |
| Hajj | Separate content namespace, pilgrimage types/stages, private trip plans | Reusing Umrah stage keys for different rites |
| Tools | Existing planner, notes/du'as, preferences, backup/restore | Religion-module source readiness |
| Analytics | Optional outbox/consent and separate network adapter | Reading religious or personal repositories |

Shared adapters: UI catalog, capability detection, civil-day clock, content publication policy, save queue/write barrier, local repositories, backup validators, offline-pack manager and in-app reminder presenter. Keep module-specific calculations and content out of shared UI components.

## Proposed contracts

- `ModuleManifest`: stable namespace, UI title keys, routes, required capabilities, pack IDs and availability state. Route registration must not import private content; planned unavailable modules have honest empty states.
- `ContentPackManifest`: namespace/edition, exact asset hashes, provenance/license files, review decisions, minimum compatible app version and locale availability. Package-level integrity is not individual religious approval.
- `PublicationPolicy`: assess each record's claim coverage, Arabic wording, applicability, scope/disputes, actual qualified reviewer/decision date and locale-specific verification. Quran imports also require independent corpus/orthography checks and license compliance. Extend existing schemas deliberately later; do not pretend the current Umrah enum already supports every new namespace.
- `LocalRepository<T>`: read/query and queued mutations; no direct component calls to a cloud store. Errors preserve editable text. Every write joins the barrier before an update can activate.
- `DailySelection`: `{module, localDay, recordId, packEdition, shownAt}`; store one canonical row per module/day. Local-day tests use injected time and timezone, including travel/clock rollback. It is not a devotional calendar or notification scheduler.
- `PrayerSchedule`: input fingerprint + calculation/provider edition + zone + month + source + computed/fetched timestamps + per-date valid times. Never show the previous city's times as current after input changes.

## Storage plan

M03 makes no schema changes. The least disruptive proposal is to keep `zaad` v2 and its existing backup v2 intact while adding an independent `zaad-modules` database (initial schema v1) in M04, subject to owner acceptance. This is preferable to silently opening `zaad` at v3 when preservation of v2 is a requirement. Proposed stores and backup boundaries are in [the migration plan](DATA_MIGRATION_AND_OFFLINE_PLAN.md). Cross-database operations are not atomic; an expanded restore needs prevalidation, staging and recovery design before adoption.

Personal Quran reading, fasting and prayer settings must remain isolated from the optional analytics adapter. Do not pass the full application DB handle, route history or event bus payloads to telemetry. The consent layer exposes only a small allowlisted aggregate interface. No crash-reporting service is added by implication.

## Offline-pack lifecycle

Keep the app shell/Arabic-English catalogs/font assets available offline. Quran's approved complete corpus should be part of an explicitly installable offline pack, with version/hash validation and a clear completed/not-completed state; do not claim offline availability before all required assets are stored. Adhkar/dua/rites are independent approved packs. Plan a progress/retry UI and keep the old valid edition until its replacement is completely verified; Cache Storage cannot provide an atomic transaction spanning every pack file.

Reference-only public religious content can be shipped in static packs, but a strict release allowlist still chooses every publishable record. Private editorial material remains outside `public/`, `dist/` and deploy roots. Quran sharding should be by surah plus small manifests/indexes rather than one asset per UI view; measure file size, cold-start memory and Arabic font rendering on low-memory devices.

Preserve explicit waiting-worker activation, durable write checkpoints and multi-window guards. A future pack update also defers while a related editor/state write is pending. No cache cleanup may call IndexedDB deletion. Public/local review workers and remote network-only reviewer staging retain their existing distinct policies.

## External boundaries

```mermaid
flowchart LR
  U[Browser / installed PWA] --> S[Public static assets]
  U --> L[Local personal repositories]
  U -. explicit provider opt-in .-> P[Prayer provider]
  U -. analytics consent only .-> A[Separate analytics Worker]
  A --> D[Minimal D1 telemetry]
  O[Owner] --> G[Authenticated owner dashboard]
  G --> D
  R[Qualified reviewer] --> X[Protected network-only staging]
```

This is a planned deployment topology, not an existing backend. Quran/adhkar/du'a reading, personal progress and the public shell continue if A, D or P are unreachable. Staging and dashboard use infrastructure authorization, not public app accounts. Separate hostnames/projects prevent telemetry quota exhaustion from routing the public shell through an unavailable Worker.

## Architectural decisions and unresolved choices

| Decision | Proposed resolution / gate |
| --- | --- |
| Runtime framework | Retain React, TypeScript, Vite and current PWA; no rewrite |
| Quran source | Tanzil is a candidate; select edition, preserve attribution/notice and immutable text; independent corpus verification before M05 release |
| Prayer computation | Prefer evaluated local Adhan JS adapter; compare against local authority fixtures before adoption; optional API only after explicit disclosure |
| Data expansion | Separate additive module DB proposal; owner chooses in M04 before code |
| Analytics | Entirely optional; current app remains without collection until M09 approval |
| Hosting | Cloudflare Workers Static Assets target, existing Caddy fallback preserved; no executable Cloudflare configuration added in M03 |
| Access | Whole-origin reviewer/owner authorization; alternate URLs and assets must not bypass it |
| Rendering/performance | Lazy-load modules and search indexes, preserve original text, prefer standard APIs; no new dependency installed in M03 |

Acceptance requires contract tests for each repository/pack, no cyclic domain imports, Arabic/English empty/error states, backup fixtures, pending-write failure cases and real-device memory/performance measurements. See [browser matrix](BROWSER_COMPATIBILITY_MATRIX.md).
