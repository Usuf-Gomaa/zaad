# Production infrastructure plan — not a deployment

M03 / 2026-12-09. New product preference: Namecheap registrar, .top extension if actually suitable/available, Cloudflare Free DNS/HTTPS and Workers Static Assets. Optional analytics uses a separate Workers Free service and one D1 Free database. Existing Caddy support is retained. No Wrangler dependency/configuration, Worker, D1 database, Access policy, domain purchase, DNS change or paid plan is created in this milestone.

## Baseline and permitted cost

The actual app remains 0.4.0 on main, with Caddy preparation and public/local-review/network-only staging artifacts. No implemented 0.4.1 Cloudflare work was found. The GitHub source repository was previously uploaded privately; M03 performs no push or visibility change. Confirm its access policy with the owner before sharing any future repository link; do not expose the standalone scholar handoff.

Recurring infrastructure spend target is zero except domain registration/renewal. [Namecheap's .top page](https://www.namecheap.com/domains/registration/gtld/top/) was inspected on 2026-12-09, but no actual label was selected or checked out. Availability, premium designation, promotional eligibility, currency/taxes, registration and **renewal** totals remain owner-confirmed checkout facts, not a quoted commitment. Do not purchase hosting/SSL/email/privacy bundles or enable automatic paid upgrades. Maintain the Free product plans; if unavailable or insufficient, stop optional services and ask the owner to revise scope rather than incur charges.

Universal SSL is documented as available on Free for activated domains; certificate coverage/issuance prerequisites still apply. See [Cloudflare Universal SSL](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/). Future dashboard/reviewer authorization must also fit the account's actually available Free Access seats/features; no unverified seat entitlement or paid MFA/identity provider is assumed. Never put 10,000 public users behind an owner/reviewer Access seat plan.

## Planned isolated targets

| Target | Artifact/resources | Access and routing |
| --- | --- | --- |
| Public application | Gated `dist/`, approved static packs | Asset-first Workers Static Assets; no analytics middleware or mandatory dynamic Worker |
| Reviewer staging | `.staging-dist/`, no draft worker/cache | Fresh separate hostname/project, whole-origin Access allowlist; no unauthenticated alternate URL |
| Analytics ingestion, optional | Tiny separate Worker plus one telemetry-only D1 binding | Schema bounds/admission/abuse controls; failure never affects public assets |
| Owner dashboard, optional | Separate restricted interface/API | Owner-only infrastructure authorization; aggregates only, no public app accounts |
| Caddy fallback | Existing `hosting/Caddyfile` and runbooks | HTTPS, Basic authentication for private staging, independent public/review roots |

The fallback is supported software/configuration, not a free rented server entitlement. Reuse an already authorized existing host if available; adding a monthly VPS bill conflicts with this cost contract. No personal database, backups, reviewer responses or source Markdown belong in public asset directories.

## Routing, security and versioning requirements

The [static asset billing rules](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) distinguish asset serving from script execution. Keep public assets independent of optional Worker/D1 limits. A reviewer guard that uses Worker-first routing intentionally incurs script requests; if over quota it must fail closed, never fall back to exposing drafts.

[Workers static routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) documents asset-first behavior and an Access-context limitation with Static Assets. Do not rely on `ctx.access` being present in that configuration. Choose and test the actual edge Access gate; any origin JWT guard must verify real signatures/issuer/audience/expiry and key rotation. A header's existence or a frontend acknowledgement is not authorization. A framework default, SPA fallback or public `env.ASSETS` path must not bypass it.

Public requirements: HTTPS, secure default CSP/permissions/referrer/nosniff headers; HTML/manifests/worker revalidation; immutable content-hashed assets; correct SPA deep links; missing JS/CSS returns 404 rather than HTML; worker correct MIME/scope; no source-map upload/public source pack by accident. Configure optional GPS/provider CSP only after M07 permission/privacy tests. Verify the [SPA behavior](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) with actual requests rather than assuming every old `_redirects` rule transfers identically.

Private requirements: authenticate index, chunks, evidence assets, errors and deep links; private/no-store and noindex; no registered draft worker; dedicated fresh origin never used by offline review. Disable or explicitly protect every [workers.dev endpoint](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/), branch preview, alias and [Version URL](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/). A custom-domain Access policy is not proof that an alternate hostname is protected. Version uploads can expose URLs and use existing production bindings: even a “preview upload” is an external action requiring authorization, not local preparation.

## Future M11 deployment sequence — instructions only

1. Owner chooses actual domain, validates registration/renewal costs and brand availability, authorizes only the domain purchase and intended Free services. No purchase/account modification follows automatically from accepting M03/M04.
2. Implement/review separate local infrastructure configurations in M11 (or a separately approved preparation-only task). Pin a current Wrangler release after official-document review; never assume the v0.4.0 Caddy artifacts already implement Cloudflare.
3. Run current build, translation, content, unit/browser, publication and hosting tests; add Cloudflare-local configuration/routing/auth tests and free-tier failure tests. Keep real secrets outside Git. Inventory exact tested artifacts/hashes and approval decisions.
4. After explicit deployment/DNS authorization, activate the owner-controlled domain on Cloudflare, verify certificate state, use the smallest reviewed hostname/routes and create protected reviewer/owner policies before exposing private assets. Keep every plan Free. Disable unintended anonymous alternate endpoints.
5. Upload only each target's own artifact. Public never receives `.review-dist/`, `.staging-dist/`, private exports, Markdown inputs, test fixtures, local tools or user backups. Reviewer staging receives only network-only private output behind validated access. Analytics binding never points to personal data.
6. Test anonymously and with wrong/correct/revoked identities on every hostname/path/resource class. Test live TLS/DNS, stale/missing assets, CSP, redirects, cache/MIME, fresh install, offline public reload, zero private-worker caches and owner-only dashboards.
7. Validate data-preserving explicit updates from the previous app version on backed-up isolated profiles; retain old content-hashed assets against version skew. No Clear-Site-Data or DB deletion. Record rollback version and monitor only allowed operational metadata.

## Rollback and operations

Retain an archive of each tested public/private artifact and source hashes independently of provider version-retention windows. Roll back public assets to a known-good version while preserving origin and old hashed asset availability. Browser clients still need connectivity, saved writes and explicit activation; closed/offline copies are not remotely replaced. No schema downgrade/deletion. Private staging rollback must keep the same access boundary and never switch to the offline local-review artifact.

If analytics exceeds a soft/hard budget, disable ingestion or dashboard refresh and prioritize bounded cleanup; the public static site continues. No auto-upgrade, paid queues, paid database or new billable product as a hidden fallback. Domain/certificate expiry, credentials and log retention need owner runbooks. Account-wide metrics and Free feature availability require confirmation immediately before deployment; [the capacity model](FREE_TIER_CAPACITY_MODEL.md) is a hypothesis to validate, not a provider contract.

## M11 Go/No-Go

Go only after owner authorization, actual-domain checks, all-path private-access tests, safe-update/backup compatibility, cost/admission evidence and rollback rehearsal. No-Go for unidentified source permissions, unapproved normative leakage, open private aliases, mandatory analytics on the asset path, unsupported claims of permanent storage or any paid plan outside explicit revised authorization.
