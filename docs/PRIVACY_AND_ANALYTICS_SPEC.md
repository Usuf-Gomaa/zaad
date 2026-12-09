# Privacy and optional analytics — inactive design

M03 / 2026-12-09. No analytics client, endpoint, database, account, consent prompt or dashboard is activated by this specification. The current application collects no such telemetry. M09 needs a separate owner decision, threat review and measured free-tier acceptance. Analytics is optional to the product, not a condition of using it.

## Privacy boundary

Default is off. Offer equally understandable Arabic/English choices, explain purpose, fields, retention and observable limitations, and let users decline without losing features. A future explicit consent action creates a random 128-bit installation token locally using a secure RNG. It is pseudonymous, not anonymous: a stable token links usage of an Islamic application. No fingerprinting, advertising identifier, email, public user account or cross-site identity. Rotate after 90 days/consent reset; explain that reinstall/clearing/rotation can appear as a new installation. Server state expires after 45 inactive days, so long-absent returns can also be newly observed.

Never read/send personal du'as, notes, search text, location/city/coordinates/timezone, Quran bookmarks/reading history, chosen surahs/verses, prayer methods/times/records, fasting schedules/progress, pilgrimage records, favorites/counter histories, free text, URLs/referrers or precise timestamps. Religious module visits are not eligible “general feature adoption.” Exclude session replay, remote crash payloads and third-party analytics SDKs. The analytics adapter has no domain DB handle.

The hosting network necessarily processes connection metadata. Configure no application-level IP/UA/body logging, no sampled request-body logs, no personal identifiers in URLs and minimal controlled operational-log retention. Do not promise that Cloudflare never processes IP addresses or that this design alone establishes legal compliance. Owner privacy/jurisdiction assessment is required before activation.

## Metrics and honest interpretation

| Metric | Minimal signal | Limitation |
| --- | --- | --- |
| DAU / WAU / MAU | Distinct consenting installation tokens with an observed active UTC day in 1/7/30-day windows | Not people, all users, market reach or exact device count; offline/nonconsenting users absent |
| Observable installs | `appinstalled` observed where available; separate standalone-launch observation | No universal install/uninstall detector; never count first web visit as a verified install |
| Retention | First-observed cohort and later observed active days; D1/D7/D30 aggregates | Token resets, 45-day expiry, delayed submissions and denied consent bias results |
| Offline use | Locally set boolean “offline use observed during this day” | Fully offline installations cannot report until later; not a measure of worship/history |
| Version adoption | Allowlisted app release identifier seen in daily aggregate | Multiple versions per day are collapsed to a defined last-observed valid version |
| General feature adoption | Optional booleans for appearance preferences, backup-help UI and install-help UI only | Do not send backup contents/file names, counts of personal records or any religion-module usage |

Use UTC days for telemetry and disclose that these differ from local-day Quran/dua selection. Current-day values are provisional: a normal daily submission contains today's partial aggregate and optionally yesterday's final snapshot. Later same-day activity is locally aggregated and may only be finalized on the next active online day. Never claim exact real-time/offline-complete totals. [appinstalled documentation](https://developer.mozilla.org/en-US/docs/Web/API/Window/appinstalled_event) confirms it is not universally available; checked 2026-12-09.

## Proposed protocol and outbox

Allowlisted body only: protocol version, random installation token, consent-policy version, up to seven `{utcDay, revision, appVersion, offlineObserved, installEventObserved, standaloneObserved, appearanceUiUsed, backupHelpUsed, installHelpUsed}` snapshots. Enforce a small fixed body limit (4 KiB), bounded integer revisions, known version values, booleans, no unknown keys and at most seven preceding UTC dates plus today. Never transmit browser timezone or a precise event timeline.

Normal behavior aims for **one aggregate HTTP submission per consenting installation per UTC day**, usually one new daily row and one previous-day update. Store one row per installation/day, not a stream of clicks. A local revision increases only when that day's aggregate changes; retry uses the same day/revision. Server keys `(day, installationId)` enforce uniqueness, and higher-revision updates preserve monotone boolean flags. Do not add a separate permanent per-event dedup table.

Outbox: at most eight local day buckets / 16 KiB, oldest pending data expires after seven days, and only foreground/online work can send. Jitter the initial submission, use timeouts, exponential full-jitter backoff and a maximum of three attempts per running/online UTC day. No closed-app wakeup or retry loop on every component render. Acknowledge accepted day/revision pairs; delete only acknowledged/expired entries. Queue pressure drops telemetry with an explanatory local status, never user content. Do not backfill events from before consent.

Backlog admission is bounded by the shared capacity budget: a seven-day payload does not authorize seven new day rows per device at once. A quota-aware receiver may accept a subset, delay or discard stale telemetry. Current-day admission and cleanup have reserved budgets. Record the resulting reporting incompleteness; do not let backfill consume the public app's availability.

## Proposed storage — not a migration

Use one optional Free D1 database dedicated to telemetry, never the personal application data. No production SQL is executed in M03.

- `installation_days(day, installation_id, revision, app_version, bounded_boolean_flags)`, composite primary key `(day,installation_id)` and **no secondary indexes** initially. Keep 35 UTC days. The composite key supports uniqueness and day-based deletion; do not add indexes casually.
- `installations(installation_id PRIMARY KEY, first_seen_day, last_seen_day)`, no additional indexes; prune after 45 inactive days. Min/max updates are idempotent. No location, first URL or sensitive attributes.
- `daily_summaries(day, dimension_key, bounded_counts)`, compact primary key, allowlisted dimensions only. Keep at most 12 months; suppress buckets below 20 in dashboard breakdowns. Long-term summaries contain no installation IDs.

Conventional SQLite non-integer primary keys can create indexes: the [capacity model](FREE_TIER_CAPACITY_MODEL.md) counts those as well as cleanup/deletion/retries. Proposed upserts and deletion batches need actual D1 `rows_read/rows_written` measurement; SQLite simulation is not cloud billing proof. Refresh summaries in bounded scheduled/owner-triggered work; never recalculate full history on every dashboard request.

## Owner-only dashboard and abuse controls

A separate infrastructure-authenticated dashboard may show only aggregates and their reporting lag/coverage caveats. No public app account is created. Protect every dashboard route/API/asset and alternate Worker URL using an owner allowlist, and validate actual authorization—not a client-side hidden link. Where origin JWT validation is used, verify issuer, intended audience, signature, expiry and key rotation; deny invalid/missing tokens. Revoke sessions and test access denial before launch. [Cloudflare Access session design](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/) was inspected; no Access application or credentials were created.

Public ingestion is not proof of identity: a random ID or CORS header cannot stop fabricated installations. Enforce request schema/size, same-site origin policy where applicable, edge abuse controls verified available on Free, sampling/admission caps and global kill switches. Never store IPs simply to make the dashboard more accurate. A paid WAF/rate-limit service, KV/Durable Object or paid challenge provider is not assumed. If suitable zero-cost controls cannot be demonstrated, keep collection disabled. Counts remain approximate even with controls.

## Revocation, failure and cost behavior

Declining does not create an identifier or queue. Turning consent off immediately stops future submissions and deletes only local telemetry identity/outbox, not user data. Offer a best-effort authenticated-by-possession deletion request for this random token before removing it locally; it must not block revocation and cannot promise removal from past anonymous aggregates/provider backups. Server expiry bounds retention when deletion cannot be delivered. This deletion capability must be threat-tested separately; no user account is introduced.

Fetch failures, quota errors, invalid ACKs and blocked analytics never affect app rendering, personal saves, prayer calculation, Quran packs or safe updates. Exhaustion means reject/drop analytics and retain cleanup capacity; do not upgrade to Paid or route public assets through the ingestion Worker. The owner must monitor account-wide quota consumption, not only this project's estimates.

## M09 acceptance before activation

Capture network traffic on all religious/personal flows with consent off and on; verify field allowlists, forbidden-data absence and no SDK/device fingerprint. Exercise rotation, reinstall, revocation, invalid tokens, duplicates, replay, malicious versions, 7-day backlog, 429/5xx/offline and 10k-DAU capacity/CPU profiles. Benchmark row/index/storage costs and dashboard query plans. Obtain owner acceptance of residual linkability, log retention, coverage bias and cost caps. Without those results: No-Go for activation, while the static product can continue without analytics.
