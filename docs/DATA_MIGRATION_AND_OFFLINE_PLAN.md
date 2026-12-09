# Data migration and offline reliability plan

M03 / 2026-12-09. Specification only: no database was opened, migrated, reset or exported from a user's browser.

## Audited baseline

| Database / format | Actual schema / behavior |
| --- | --- |
| `zaad` v2 | `duas: id,categoryId,order`; `duaDrafts: id`; `categories: id`; `tasks: id,date,order,category`; `trips: id`; `progress: id,tripId`; `preferences: id`; `schemaMeta: id` |
| Existing v1→v2 migration | Adds task category/index and supplies the previous default for missing categories |
| `zaad-editorial` v1 | `feedback: id`; optional source fingerprint, edition, entered decision/name and history |
| Personal backup | `{format:"zaad", version:2, exportedAt, data}`; seven personal tables, excluding derived schema metadata and editorial feedback |
| Import safeguards | Size limit 10 MiB, table/field/ID/value/relation validation, then one transaction replacing the personal tables; explicit user confirmation in UI |
| Compatibility actually supported | Earlier **v2** backup without language retains current language on restore. A backup labelled version 1 is rejected; do not claim v1-backup support from DB migration tests |

Source of truth: `src/db/index.ts`, `src/features/review/review-db.ts` and existing database/browser tests. No real v1-backup fixture or documented historical v1 format was found. Investigate a user-supplied sanitized fixture and old releases before designing a converter; never change its version field and guess. A future converter must preview what it recognizes and leave current data untouched on ambiguity.

## Proposed additive storage, pending M04 approval

Keep the existing `zaad` database at v2 and preserve backup v2. Propose a separate `zaad-modules` database at v1; this plan does not create it. Every new record belongs to a stable module namespace, and no original 51 religious IDs or trip-stage IDs are renamed.

| Proposed store | Key / purpose | Sensitive? / backup treatment |
| --- | --- | --- |
| `quranBookmarks` | `[surah,ayah]`, local note optional | Yes; expanded personal backup only |
| `readingPosition` | `module`, verse/scroll state | Yes; never analytics |
| `favorites` | `[namespace,contentId]` | Yes; never analytics |
| `adhkarSessions` | `[localDay,contentId,sessionId]`, bounded counter state | Yes; retention chosen by user |
| `dailySelections` | `[module,localDay]`, approved ID/edition/shown state | Yes; local only |
| `prayerPreferences` | `profileId`, chosen city/coordinates/zone/method/tuning | Yes; explicit location storage choice |
| `prayerMonths` | `[inputHash,yearMonth]`, provenance/freshness | Derived; reconstructible, optional backup |
| `fastingPlans` / `fastingProgress` | Stable local plan/date IDs | Yes; no merit scores |
| `hajjTrips` / `hajjProgress` | New trip/stage namespace, no reuse of Umrah keys | Yes; explicit expanded-backup inclusion |
| `packState` | `packId`, edition/hash/completion marker | Derived; never a substitute for personal backups |

Analytics consent/outbox, if approved in M09, uses a separate minimal store inaccessible to domain-content queries. No module store is read by analytics. Schema names/indices above are proposals to test, not promises of existing functionality.

## Backup expansion decision

Retain current v2 export/import unchanged for existing users. Future expanded export should use a distinct versioned envelope, for example `zaad-portable` v1, carrying an untouched nested personal-v2 payload plus separately versioned module sections and checksums. Do not feed that envelope into the old importer. A future reader must continue accepting ordinary v2 backups.

One transaction cannot atomically restore two different IndexedDB databases. Therefore an expanded restore must first validate/stage all sections, capture recovery snapshots, explain its replacement scope, then commit using a journal/checkpoint strategy with recoverable failure states. Alternatively let the owner choose explicit independent restores until a tested coordinator exists. M04 is No-Go for a misleading claim of atomic cross-DB restore. Rollback of application assets must not downgrade/delete an existing DB; old app versions ignore the additive DB.

## Durability and update invariants

All current and future user mutations join the serialized save queue and update barrier. Flush debounce on blur/internal navigation/visibility changes and before a confirmed update; do not report Saved before transaction completion. Retry preserves the exact text. Pending errors block activation. Existing worker READY/COMMIT handshake, origin lease and other-window checks remain intact.

Check updates at running-app startup/online resumption and foreground return; these hooks already exist. Never promise updates or reminders while closed/offline. Foreground freshness checks for prayer data and content manifests are separately bounded and do not force worker activation. Long-running imports/pack downloads expose completion/cancellation and defer destructive cache cleanup.

For daily selections, use local civil dates rather than `toISOString().slice(0,10)`. Tests cover midnight, DST, timezone travel, clock rollback and selected-content removal. Store original user notes/du'as verbatim across locales; indexes and UI labels never transform them.

## Offline, storage and origin limits

Initial successful loading/pack caching is required. Best-effort storage can be evicted; persistent-storage requests are optional hints, not guarantees. Browsers may reject writes with quota errors. Keep a usable error state, offer backup/export and do not silently delete personal data to free space. Distinguish reconstructible app/content caches from private user records. See [browser storage documentation](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), checked 2026-12-09.

Storage belongs to scheme/host/port. Moving to a new .top domain will not move notes or review feedback. Retain the original origin where feasible; otherwise give an explicit export-at-old / restore-at-new flow. Authentication revocation or a server rollback cannot erase offline copies or downloaded reviewer exports. No Clear-Site-Data or automatic DB deletion is a deployment strategy.

## Required M04+ tests

- Read current DB v2 fixtures and exact backup-v2 fixtures before/after adding module storage; exercise migration from DB v1 without claiming backup-v1 conversion.
- Verify categories, duas/drafts/notes, tasks, trips/progress and preferences remain byte/value identical after opening the new app.
- Failure injection during every restore phase, quota failure, duplicate/unknown fields, invalid references, partial pack downloads and rejected fingerprint.
- Language switch while typing, hidden/foreground transition, other-window update rejection, safe update with pending module writes and stale app rollback.
- Safari/Chrome/Firefox physical-device tests, blocked/private-mode storage, eviction recovery guidance, DST/travel and wrong-origin imports.

No migration is essential for M03. Any later departure from this separation plan requires an explicit owner decision and tested recovery path before changing `ZaadDB.version(2)`.
