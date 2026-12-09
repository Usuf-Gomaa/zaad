# Free-tier capacity model — 10,000 daily active installations

Planning date: 2026-12-09. This is a quantitative design model, **not a load test, service guarantee or paid-plan authorization**. Target 10,000 DAU is evaluated at 100% analytics consent as a conservative load assumption; actual consent/online reporting is lower and biased. Public static requests are independent of analytics.

## Official limits checked

| Resource | Free planning ceiling | Primary reference |
| --- | ---: | --- |
| Worker script requests | 100,000/day | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Worker CPU | 10 ms/invocation | Same reference; network wait is not CPU time |
| Direct static asset requests | Free and unlimited requests; asset-file constraints still apply | [Static billing/limitations](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) |
| Static files / individual file | 20,000 files/version / 25 MiB | Workers limits |
| D1 rows read | 5,000,000/day | [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) |
| D1 rows written | 100,000/day | Same reference |
| D1 database / account storage | 500 MB per database / 5 GB total | [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) |
| Free D1 databases | 10/account | Same reference |

The stated planning assumptions are supported by the inspected official pages. Quotas are shared with other resources on the relevant account/plan; no claim that every project gets an independent free allowance. Recheck immediately before M09/M11 and deployment. The design uses one telemetry database, not artificial sharding to evade limits. Limit exhaustion is acceptable analytics degradation, not a reason to auto-upgrade.

## Workload and retention assumptions

Let A=10,000 new active installation-day rows/day; R=1,000 duplicate/retry submissions/day (10%); F≤10,000 prior-day final snapshots/day; E=10,000 expired day rows deleted/day at steady state; P=1,000 expired installation states/day normally, up to 10,000 under complete daily churn. These are assumptions, not observed user behavior.

Retain day rows for 35 days and installation state for 45 inactive days, summaries for at most 12 months. Normal state population is modelled at 45,000 installations; a deliberately pessimistic all-new-each-day case reaches 450,000 states at steady state. Rows/indices are budgeted at 384 bytes per retained day or state record plus 30% storage safety and 5 MB summary/maintenance reserve. Actual page size, fragmentation, indices and strings must be measured.

Daily collection is one request normally, with today partial and yesterday final snapshots. Browser is not guaranteed to finish a day online. Duplicate revision updates do not increase active-installation counts, but retries still cost Worker requests, reads and possibly bounded installation upserts. Incoming backlogs are not assumed to be free.

## Worker requests and CPU

| Scenario | Calculation | Requests/day |
| --- | --- | ---: |
| Normal ingestion | A + R | 11,000 |
| Owner dashboard | 24 aggregate refreshes | 24 |
| Maintenance / health allowance | Bounded scheduled invocations/checks | 100 |
| Normal total | 11,000 + 24 + 100 | **11,124** |
| All clients use maximum three attempts | 3 × 10,000 + 24 + 100 | **30,124** |
| Public first-load example | 10,000 × 25 directly served assets | 250,000 static requests; **not** script invocations when routed asset-first |

The public static site must have no analytics middleware and no `run_worker_first=true` catch-all. Use a separate optional analytics Worker/hostname; otherwise quota failure could incorrectly break public reading. Reviewer authorization and dashboard invocations add account usage and need their own modest allowance.

Target measured p95 ingestion CPU below 5 ms, p99 below the 10 ms ceiling, with 4 KiB bodies and bounded validation. This target is unverified. Waiting for D1 is not CPU, but JSON parsing/validation and authentication can be. Do not add expensive per-event cryptography or unbounded JSON/query work and assume it fits.

Average normal ingestion is 11,000/86,400 = **0.127 requests/s**. A 10% population burst within a minute is about **16.7 requests/s** before retries; all clients in one minute is **166.7 requests/s**. Test 10/50/200 requests/s, CPU/latency and D1 overload; low daily totals do not prove burst safety. Jitter foreground uploads without promising a scheduler runs while the app is closed.

## D1 writes, including index overhead and cleanup

The proposal intentionally has no secondary indexes on daily rows or installation last-seen/version fields. A non-integer/composite primary key can still maintain a unique index. Budget a new day row as **2 writes** (table + key index); a same-key higher-revision day update as **1** (non-key fields only); an installation upsert as **2** conservatively; a deletion as **2** (table + key index). These are modelled costs, not asserted D1 measurements. [Index maintenance affects writes/storage](https://developers.cloudflare.com/d1/best-practices/use-indexes/); verify query plans and returned row metrics before accepting this design.

`W = 2A + F + 2A + 2E + 2P + 2R + 1,000 reserve`

| Operation | Normal | All-new daily churn |
| --- | ---: | ---: |
| Insert A day rows, key index included | 20,000 | 20,000 |
| Update previous-day final flags, no indexed-column changes | 10,000 | 0 |
| Upsert installation states, key maintenance reserved | 20,000 | 20,000 |
| Expire E daily rows | 20,000 | 20,000 |
| Expire installation states | 2,000 | 20,000 |
| Retry upsert reserve | 2,000 | 2,000 |
| Summary, budget-control and maintenance reserve | 1,000 | 1,000 |
| **Total writes/day** | **75,000** | **83,000** |
| **Share of hard daily ceiling** | **75%** | **83%** |

There is meaningful but limited headroom. Changing primary/index layouts, maintaining secondary version/last-seen indexes, adding a submission-dedup table, or writing a global counter on every statement can exceed this model. No extra index/trigger is free. If observed costs differ, recompute before activation; do not quietly enlarge the allowance.

The three-attempt request bound is not permission to execute all duplicate writes. Detect matching stored revisions, use idempotent conditional upserts and reject excessive repeats. If R rises to 20,000 while other normal loads persist, the formula reaches **113,000 writes/day**: analytics no longer fits. Reject/disable before that point. Preserve cleanup capacity even when ingestion is paused.

## Reads, summaries and dashboards

Admission/dedup uses indexed key lookup with bounded per-request work: reserve 100,000 rows read/day. Maintenance may scan the 350,000-row day window four times (1.4 million), plus two installation scans at the worst 450,000 states (900,000), plus bounded indexed cohort joins and version grouping. Set an initial **3 million read/day operational budget**, including those scans, joins and overhead; prove the actual plans and billable `rows_read` totals. No correlated unindexed lookup may rescan all installations for every day row.

24 dashboard refreshes reading at most 100 summary rows each add **2,400 reads/day**. They must not run a live full-history DISTINCT/join on each view. Daily precomputation materializes DAU, rolling WAU/MAU and first-observed D1/D7/D30 cohort retention. Keep fewer than 50 D1 statements per Free invocation, chunk deletion/work to avoid long queries, and test per-query duration rather than assuming a daily job always fits. Queries on each database serialize; bursts can overload it even below daily quotas.

## Storage model

| Case | Rows | Bytes before safety | With 30% safety + 5 MB summary reserve |
| --- | --- | ---: | ---: |
| Day history | 35 × 10,000 = 350,000 | 134,400,000 | Included below |
| Normal state | 45,000 | 17,280,000 | **202,184,000 bytes** combined (~202.2 decimal MB) |
| Complete-churn state | 45 × 10,000 = 450,000 | 172,800,000 | **404,360,000 bytes** combined (~404.4 decimal MB) |

Both cases are below a single 500 MB database ceiling under these assumptions, with the churn case much tighter. Alert at 350 MB; at 400 MB pause backfill/new analytics growth and prioritize expiry. Conservative storage budgeting does not prevent temporary page fragmentation or unusually large rows from breaching the ceiling; measure database size, not only row counts. No raw event/IP tables, unlimited history, arbitrary version strings or dashboard export caches.

## Backlog, abuse and degraded operation

If all 10,000 clients return with seven unseen activity days, **70,000 new day rows** alone imply 140,000 writes; installation updates and cleanup add more. That burst is **No-Go for full immediate ingestion**. A validated admission budget accepts a subset and queues/expires the rest; reporting will be incomplete/delayed. Do not extend the queue indefinitely or buy another service to hide the problem.

Operational thresholds: target ≤70k script requests, ≤3m reads and ≤80k total writes/day, with a reserved cleanup slice; a forecast above these pauses optional/backfill ingestion. Churn may fit the hard ceiling but cross the preferred write threshold, so reduce accepted analytics before claiming 100% coverage. Avoid a paid feature dependency for abuse protection. Verify available Free edge controls, schema bounds, rate/identity spoofing behavior and a kill switch. Public reading/saves remain independent under attacks, disabled analytics and D1 errors.

## Conclusion and acceptance gate

At 10,000 DAU, modest one-request daily aggregation is **plausible on Free under normal assumptions**, not proven at arbitrary churn/backlog/abuse. D1 writes are the first likely constraint; cleanup/index overhead cannot be omitted. M09 must measure real D1 metadata, storage, CPU and peaks and demonstrate admission/cleanup behavior without automatic Paid upgrades. Otherwise keep analytics off. Reconcile other account projects' usage before activation; the public static PWA can launch without this optional service.

## M04 extension — 2026-12-09

The original 10k model above remains historical planning. [Scalability/failure isolation](SCALABILITY_AND_FAILURE_ISOLATION_PLAN.md) expands to 1k/10k/50k/100k/1m installations and proposes an initial cap of 8k accepted installation-days/day, including backlog. No analytics/cloud resources activated. Sampling, actual index/admission overhead and account-wide quotas require M09 validation. Full collection at 50k already exceeds modelled Free D1 capacity; drop telemetry rather than introduce a paid dependency.
