# ADR-004 — Additive module persistence and backup boundaries

Status: **option B explicitly approved by the owner on 2026-12-09**, with independent backup/restore, failure/quota recovery tests, shared queue/barrier integration and measured performance. M04 UI, repository contracts, capability detection and content-pack cache foundations are authorized. This decision does not modify `zaad` v2, its backup v2, or `zaad-editorial` v1.

## Options evaluated

| Criterion | A: add stores to existing `zaad` | B: separate additive `zaad-modules` | C: defer persistence (M04 default until approval) |
| --- | --- | --- | --- |
| Data preservation | Possible with additive migration, but requires DB version >2 and blocked/upgrade handling | Existing DB v2 untouched; independent lifecycle and no renamed IDs | Existing records/stores untouched |
| Transaction atomicity | One DB transaction can cover old/new stores | No atomic cross-DB transactions | Only existing single-DB transactions |
| Backup compatibility | Preserve old v2 payload but new module export needs explicit new format/scope | Old v2 personal export stays unchanged; separate module backup/restore boundaries | Existing backup v2 remains sole supported personal format |
| Restore complexity | Versioned full restore/import validation still needed | Higher if combined; prefer explicitly independent imports until a recovery coordinator is approved | No new restore promises |
| Rollback | Older code may encounter VersionError after a newer open; must design compatible deployment rollback | Old application ignores module DB and keeps existing personal data readable | No DB rollback effects |
| Browser compatibility | Standard IndexedDB; upgrade blocking across tabs is a new risk | Standard IndexedDB; additional quotas/open failures need handling | Same capabilities as baseline |
| Maintenance | One DB, larger coupled schema/release surface | Explicit domain boundary, more repository/backup plumbing | Contracts and nonpersistent test fixtures only |
| Expansion | Simple cross-store operations but increases coupling | Module store additions version independently after approval | Future persistence remains gated |

## Recommendation

Choose **B**, a separate additive module database, only after owner approval. Initially introduce schema v1 with the minimum genuinely needed stores, not every planned module. Keep `zaad` at version 2 and editorial DB at version 1. Do not create the proposed DB merely by importing an interface or showing a placeholder. M04 can stop at tested nonpersistent adapters if the decision is pending.

The first approved module persistence must use an explicit separate module backup/import operation, labelled as not part of existing personal backup v2. Do not offer a misleading combined “atomic restore.” A later expanded portable envelope/coordinator is a separate design gate, not an implicit side effect of this decision. Existing backup format v1 remains unsupported absent a historical fixture and validated converter.

## Failure and recovery strategy for B

Prevalidate the entire incoming module payload before opening a write transaction. Stage/replace only stores inside `zaad-modules` in one module-DB transaction, preserving the old module snapshot on failure. Restore existing personal v2 separately using its already-tested transaction. Explain that success of one independent import does not imply the other succeeded; retain retry/export paths and do not delete either database on rollback or cache cleanup.

All mutations use the existing serialized save queue and origin write barrier. Account for in-flight module transactions in the update checkpoint. On quota/permission/upgrade failure, keep exact editor data in memory, show a recoverable error and never claim a successful save. Old app rollback must not delete/modify the additive DB. Test with synthetic isolated fixtures, never the owner's existing browser data.

## Approval and implementation boundary

The owner approved B and repeated the constraints in an explicit follow-up. Introduce only the minimum M04 module preferences/daily-selection stores; no full future Quran/prayer/fasting datasets. Module import/export remains independently named/versioned, with validation before a transaction, non-destructive conflict handling and retry. No unified atomic restore is claimed. Cache Storage holds reconstructible packs, not personal DB records; removal must avoid every personal/editorial store. Measure separation overhead rather than claiming a performance improvement from the design alone.
