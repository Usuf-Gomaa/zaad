# Contributing to ZAAD

ZAAD is a free local-first web/PWA project. Read AGENTS.md, the current master specification and milestone roadmap before changing behavior. All religious content remains gated until genuine qualified review. Private scholar files and user backups must never enter a PR, even if the repository later becomes private.

## Workflow

1. Inspect status, fetch origin and branch from accepted main without discarding existing work. Use `feat/<milestone>-<scope>`, `fix/<scope>`, `docs/<scope>` or `chore/<scope>`.
2. Make focused Conventional Commits (`feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `ci`, `chore`). State the concrete outcome. Review `git diff --cached` before committing.
3. Validate each meaningful checkpoint, push its branch and open a milestone PR. Explain resulting behavior, data/approval boundaries, tests and unverified cases. Never force-push shared work.
4. Keep main stable. Required CI plus explicit owner acceptance precede implementation merges; do not interpret permission to push as permission to merge. The current M04 branch is for review, not an accepted release.
5. Maintain CHANGELOG.md under Unreleased while developing. Semantic Versioning, tags and GitHub Releases apply only after actual application acceptance; docs-only checkpoints do not invent release versions.

## Local validation

Use Node 22.19+ and the checked-in npm lockfile. `npm ci` installs exactly that lockfile. Run `npm run typecheck`, `npm run i18n:check`, `npm test`, `npm run build`, `npm run publication:check`, `npm run staging:build`, `npm run security:check`, `npm run hosting:test`, `npm run test:e2e` and `npm audit` where appropriate. Browser fixtures rebuild shared outputs, so do not run competing builds/hosting tests concurrently. Caddy must be verified and supplied through CADDY_BIN or the documented local path; downloaded tools are ignored.

No linter was configured at the baseline. Type checking and current checks are not a claim that lint ran. If adding a linter, pin/review it and avoid a repository-wide unrelated reformat. Keep both UI catalogs complete and retain original Quran/user text.

Tests use synthetic isolated databases/profiles. Never clear real IndexedDB, import backups into a user's profile for tests, or advance schema versions merely to release UI. See the approved storage ADR for independent module-backup boundaries. A failed import must roll back its own DB and never change another DB.

## CI and cost

One standard Ubuntu validation job runs on PRs/manual dispatch, with read-only token permissions, bounded timeout and superseded-run cancellation. No automatic deployments, secret-bearing elevated PR trigger, paid runner or artifact-retention service is introduced. Standard public-repository runners are currently free according to [GitHub billing documentation](https://docs.github.com/en/billing/concepts/product-billing/github-actions), checked 2026-12-09. If visibility/plan changes, the owner must confirm private usage allowance and spending limits before enabling billable execution. Do not change visibility to manipulate billing.

## Recommended main protections — not applied automatically

Require PRs, the unique `ZAAD validation` status check, conversation resolution, no branch deletion/force-push, and review appropriate to the owner/team. Do not require a self-review that a sole owner cannot submit; preserve explicit owner acceptance in the PR conversation. Consider up-to-date branches and restricted merges after the workflow proves stable. [GitHub protection availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) depends on plan/visibility. No paid plan or protection policy is silently enabled by this contribution guide; apply only after owner authorization and avoid overwriting existing rules.

## Reporting and privacy

Every implementation report includes branch/commit/push/PR/CI/merge evidence, schema and backup impact, performance measurement boundaries, religious status and manual gaps. Explicitly record integration permission errors, conflicts or failed checks instead of claiming success. Do not include access tokens, personal backups, private scholar packages or reviewer identities/notes in logs/PR bodies.
