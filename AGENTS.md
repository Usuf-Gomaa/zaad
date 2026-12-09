# ZAAD engineering rules

## Scope and data

- Work in the existing project; inspect Git status/history and current milestone first. Preserve unrelated work.
- Follow docs/ZAAD_MASTER_SPECIFICATION_V2.md and docs/IMPLEMENTATION_ROADMAP.md. M04 is authorized; M05 is not. No native/store migration, accounts, ads, paid features, mandatory backend, background Push or guaranteed closed-app scheduling.
- Keep `zaad` IndexedDB v2, personal backup v2, `zaad-editorial` v1, all personal IDs and all 51 religious IDs. Separate `zaad-modules` persistence is owner-approved with independent restore boundaries; consult docs/STORAGE_ARCHITECTURE_DECISION.md. No silent deletion, schema changes outside accepted ADRs, or cross-database atomicity claims.
- Queue persistent mutations through the shared serialized save queue and safe-update barrier. Avoid nesting a queued operation inside another queued operation; exports that drain the queue must run outside it. Test failure/retry and quota/transaction rollback using isolated fixtures only.
- Preserve exact user text. Arabic/English interface; Arabic-only Quran. Never invent evidence, grades, reviewer identities or translation/qualified approvals. Keep strict publication gates and unapproved content outside production assets.
- Keep `.private-editorial/`, credentials, personal backups, reviewer responses, generated builds and local binaries out of Git. Verify the original scholar package hashes before/after content-adjacent work.
- No deployment, purchases, cloud-resource creation, analytics activation, paid upgrades, invitations or visibility changes without explicit scoped authorization. Repository is currently public as independently observed; do not change it merely to reconcile old documentation.

## GitHub Flow

- Fetch before branching without destroying local work. Use independent `feat/`, `fix/`, `docs/` and `chore/` branches; keep main stable. No force-push or overwrite of unrelated changes.
- Conventional Commits: `type(scope): outcome`. Make focused, logical commits; review staged paths and exclude private material. Push validated checkpoints and open a milestone PR.
- Do not merge implementation milestones before required checks and explicit owner acceptance. M03 docs PR #1 was explicitly authorized and merged; that authorization does not extend to M04 merge.
- Maintain CHANGELOG.md. Apply Semantic Versioning on actual accepted application releases; documentation/development checkpoints do not create version tags or GitHub Releases. A changed build fingerprint is not a semantic release.
- Prefer a single bounded GitHub Actions validation workflow with read-only permissions, standard free runners, no secrets or paid services. Cancel superseded runs; avoid redundant push/PR runs and large retained artifacts. Do not enable paid usage.
- Recommend branch protections in CONTRIBUTING.md; apply only when supported and explicitly authorized. Do not invent successful remote operations or CI status.
- Every implementation report must state branch, commit hashes, push state, PR URLs, exact CI results, merge state, remaining acceptance gates and manual gaps.

## Verification

- Run appropriate current checks: typecheck, existing unit/integration tests, bilingual UI validation, public build/gate/leak scan, security/hosting checks and browser automation. There is no configured lint engine until deliberately introduced; do not claim lint passed.
- For feature changes, add meaningful failure/data-integrity tests rather than tests that merely mirror implementation. Test offline reload and language changes while typing.
- Build/test fixtures that share output directories sequentially. Never use a user's existing browser profile as a test fixture.
- Measure bundle/download/cache/personal storage/RAM/CPU separately; desktop automation is not physical-device validation. Keep analytics disabled and treat quota models as hypotheses until measured.
