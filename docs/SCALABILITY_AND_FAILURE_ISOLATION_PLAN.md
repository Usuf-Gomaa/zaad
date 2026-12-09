# M04 scalability and failure isolation

2026-12-09. Design only; no Worker, D1, telemetry, accounts or paid service was created. Analytics remains disabled until M09 acceptance. Static assets/local databases remain independent of optional services. Existing Caddy is the runnable fallback; Cloudflare remains a proposed target, not an implemented deployment.

## Scenarios

The [capacity model](FREE_TIER_CAPACITY_MODEL.md) defines assumptions and primary references. For active installations A, normal daily optional consumption is modelled as Worker requests `1.1A+124`, writes `7.4A+1000` (key/index and expiry costs included), reads `300A+2400`, retained normal bytes `19718.4A+5000000`. Read scaling is deliberately conservative and includes worst-case maintenance scans, not measured query results. Static examples assume 25 first-load requests per installation, served directly without Worker-first middleware.

| Daily active installations | Static requests example | Optional Worker requests | D1 writes | D1 reads | Normal retained bytes |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1,000 | 25,000 | 1,224 | 8,400 | 302,400 | 24,718,400 |
| 10,000 | 250,000 | 11,124 | 75,000 | 3,002,400 | 202,184,000 |
| 50,000 | 1,250,000 | 55,124 | 371,000 | 15,002,400 | 990,920,000 |
| 100,000 | 2,500,000 | 110,124 | 741,000 | 30,002,400 | 1,976,840,000 |
| 1,000,000 | 25,000,000 | 1,100,124 | 7,401,000 | 300,002,400 | 19,723,400,000 |

Unsampled telemetry exceeds the Free D1 write budget well before 50k; at 100k it also exceeds Worker requests. Public availability at these populations is unverified: free static requests do not prove bandwidth, peak latency, abuse resistance or a service guarantee. Do not route public requests through telemetry middleware. Reviewer authentication has a separate failure domain and must never fall back to unauthenticated draft delivery.

## Bounded optional ingestion proposal

Start future validation at at most **8,000 accepted installation-days/day** globally, including backlog days. Model normal writes 60,200/read 2,402,400; normal retention 162,747,200 bytes and complete-churn retention 324,488,000 bytes. Sampling upper bounds across the scenarios are 100%, 80%, 16%, 8%, 0.8%. These are planning ceilings; account-wide use, fraud, actual index costs and existing retention can require lower acceptance or zero. Stable consented installation cohorts reduce retention inflation; per-day random sampling across every installation can invalidate the state-storage bound. Estimate sampled population explicitly and disclose selection/offline bias; no exact total-user claim.

Budget admission must count accepted historical days, row/index operations, revisions, cleanup and retries, not just HTTP requests. A weekly seven-day upload still writes seven days; reduced request frequency alone does not solve write/storage quotas. Bound batches/body size and retention; drop old backlog rather than growing an indefinite queue. Preserve cleanup reserve. Recompute returned D1 row metrics and actual storage before M09; no query/index cost is assumed free. No artificial multi-database quota evasion.

## Storms, abuse and controls

- A 10% cohort in one minute is A/600 requests/s: 1.7, 16.7, 83.3, 166.7 and 1,666.7 across these scenarios, before retries. Test bounded 10/50/200 requests/s first; never infer million-installation peak safety from daily arithmetic.
- Foreground-only jitter, at most three attempts with exponential backoff, idempotent revision handling and no retry on quota rejection. Offline client reading/saving cannot wait on uploads. No guaranteed scheduling while closed.
- Cap accepted days and payload dimensions server-side; unauthenticated random installation IDs are forgeable and must not authorize unlimited writes. Bound per-source work, but avoid retaining raw IP/UA/location. Evaluate available free edge controls separately; malicious requests can still exhaust the Worker request quota before application code executes.
- A global admission mechanism has its own writes/race costs. Validate concurrency and include that overhead before enabling collection; M04 does not implement or promise a working global counter.
- Kill switches: default-off build/client flag, independently disable analytics endpoint, hard stop ingestion near account limits. A telemetry outage returns bounded rejection and degrades counts; no public-app error banner or loss of local functions. No automatic paid upgrade.
- Use daily summaries for owner dashboards, not repeated full-history scans. Monitor shared account budgets, database fragmentation, maintenance and retention. Prefer missing analytics to losing personal usability.

## Remaining proof

M09 must test actual Worker CPU p95/p99, D1 query plans/returned billable counts, index overhead, peak overload, cap races, fabricated IDs, retention under churn, dashboard load, kill switches and optional-service failure with the public app offline. None was load-tested or deployed during M04.
