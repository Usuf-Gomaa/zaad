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

Prevalidate the entire incoming module payload before opening a write transaction. Merge missing records only inside `zaad-modules` in one module-DB transaction, preserving the old module snapshot on failure. Restore existing personal v2 separately using its already-tested transaction. Explain that success of one independent import does not imply the other succeeded; retain retry/export paths and do not delete either database on rollback or cache cleanup.

All mutations use the existing serialized save queue and origin write barrier. Account for in-flight module transactions in the update checkpoint. On quota/permission/upgrade failure, keep exact editor data in memory, show a recoverable error and never claim a successful save. Old app rollback must not delete/modify the additive DB. Test with synthetic isolated fixtures, never the owner's existing browser data.

## Approval and implementation boundary

The owner approved B and repeated the constraints in an explicit follow-up. Introduce only the minimum M04 module preferences/daily-selection stores; no full future Quran/prayer/fasting datasets. Module import/export remains independently named/versioned, with validation before a transaction, non-destructive conflict handling and retry. No unified atomic restore is claimed. Cache Storage holds reconstructible packs, not personal DB records; removal must avoid every personal/editorial store. Measure separation overhead rather than claiming a performance improvement from the design alone.

## Implemented M04 contract

`src/db/modules.ts` owns v1 stores preferences (`id`) and dailySelections (`id,module,localDay`). Daily selection identity is module + local civil day; remembered choices are not silently replaced. No religious text or future corpus is stored here.

Module backup is `format: zaad-modules, version: 1`; core remains `format: zaad, version: 2`. Each rejects the other's format. Module import adds absent IDs, ignores identical records and aborts the entire transaction on any differing existing record. It never clears/replaces stores. Reject unknown keys, duplicates, invalid dates/types/IDs, >20,000 rows/table or files >2 MiB. The UI validates before confirmation and resets the file input for retry. FileReader provides a fallback for module imports. Core restore retains its existing explicit replace confirmation confined to core data; deletion names that scope. Editorial exports remain independent.

Repositories and pack mutations share SaveQueue. Module dbcore tracks transactions and rejects writes during an update lease, including direct writes. Fully rolled-back imports report errors outside the queue so failures do not strand read-only exports. Tests inject second-store quota failure after first-store insertion and verify rollback/retry; also conflict rollback, invalid inputs, idempotency, same-day preservation, exact core/editorial snapshots and update freezes. Synthetic injection is not proof of every physical quota implementation.

## Future portable envelope boundary

Keep adapters independently versioned: scope ID, schema/format versions, validator, export, import and outcome. A future envelope can carry core/module/editorial sections with checksums and a compatibility manifest, without flattening ownership or reusing core-v2's format number. Approve a recovery coordinator first: export-before-change checkpoints, explicit section selection, staged validation, durable recovery journal, idempotent resume/compensation. Test interruption after each section, checkpoint quota failure and older-app rollback. Compensation can fail; disclose partial completion and allow independent retry/export. M04 supplies independent operations, not coordinated restore.
