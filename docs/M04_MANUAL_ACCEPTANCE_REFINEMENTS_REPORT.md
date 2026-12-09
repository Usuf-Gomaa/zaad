# M04 manual acceptance feedback — new implementation report

2026-12-09. This is the acceptance-refinement implementation after commit `27ea910`, not the original M04 report. Branch: `feat/m04-shared-infrastructure`; Draft PR [#2](https://github.com/Usuf-Gomaa/zaad/pull/2). No merge, deployment or M05 work. Application version stays 0.4.0. The eight requirements restated in the latest owner message define this revision; no separate attachment with the manual-feedback title was present among the accessible local attachments.

## Feedback implementation

| Feedback item | Result | Scope and limitation |
| --- | --- | --- |
| Meaningful icons for every module | Implemented | Eleven typed Lucide mappings: planner/calendar, personal du'as/heart-and-hands, Umrah/footsteps, tools/settings, Quran/book, Adhkar/sunrise, du'a/hand-heart, ruqyah/shield, prayer/clock, fasting/moon, Hajj/landmark. Directory, quick links and planned pages retain readable labels; icons are decorative to assistive technology. |
| Application-wide micro-interactions | Implemented | Quiet hover/focus/pressed feedback, selected-state outline and short informational-dialog entrance. No infinite animation or animation dependency. Reduced-motion disables transitions/animations; touch targets remain at least 44px. |
| Arabic/English selector and layout stability | Implemented | Language icon, native bilingual options, stable-width control, fixed label/status space, explicit pending state and disabled duplicate submission. Language is captured before asynchronous saves. Existing serialized language persistence and exact personal text remain intact. |
| New personal du'a focus/scroll | Implemented | After durable creation, select the new record, clear list filters and focus its text field with an immediate viewport scroll. No autofocus during ordinary typing/language switching; content is not rewritten. |
| Spacing and button padding, especially My Day | Implemented | Shared inline/action gaps, button padding/margins/wrapping, grid shrink constraints and dedicated planner-form spacing. No overflow-hiding workaround. |
| Informational dialog backdrop/Escape dismissal | Implemented | Evidence dialog closes on actual outside-rectangle clicks or Escape; clicks inside remain open. Dismissal restores the originating focus. Native destructive confirmations are retained. |
| Remove public internal milestones/development wording | Implemented | Removed visible M05–M08 badges and M04 pack copy; unavailable pages use plain “coming later” text. Internal registry metadata stays internal; private reviewer warnings/technical evidence remain protected. Availability is honest, with no completed-feature claim. |
| Reusable Umrah guidance and complete gap matrix | Presentation and inventory implemented; religious completion pending | Shared ordered GuidanceSequence presents the existing gated records; GuidanceSteps shows only supplied structured steps. Existing six-stage personal navigation remains. All 51 records are inventoried in the generated gap matrix; missing structured steps are disclosed, not inferred from prose. No unapproved religious claim is released. |

## Changed files

- `src/components/ModuleIcon.tsx`, `GuidanceSteps.tsx`, `AcceptanceRefinements.test.tsx`: reusable presentation and regression coverage.
- `src/components/LanguageSelect.tsx`, `EvidenceSheet.tsx`: stable language selection and informational dismissal/focus behavior.
- `src/features/modules/ModuleDirectory.tsx`, `DashboardLinks.tsx`, `UnavailableModule.tsx`: consistent icons and public wording.
- `src/features/duas/DuasPage.tsx`, `DuaEditor.tsx`: newly created record selection, filter reset, focus and scroll.
- `src/features/planner/DayPage.tsx`, `src/styles/app.css`: shared and My Day spacing, feedback, responsive guidance and reduced-motion styles.
- `src/features/umrah/ReligiousContent.tsx`: reusable sequence/steps after the unchanged publication/locale filter.
- `src/i18n/messages.ts`: bilingual labels and public-copy cleanup.
- `e2e/acceptance-refinements.spec.ts`, `e2e/modules.spec.ts`: new interaction checks and expected plain-language placeholder copy.
- `scripts/religious-gap-matrix.mjs`, `docs/RELIGIOUS_CONTENT_GAP_MATRIX.md`: reproducible 51-ID inventory, with drift checking.
- `package.json`, `.github/workflows/validation.yml`: `content:gaps:check` in the existing bounded CI workflow; no dependency additions or lockfile changes.
- `CHANGELOG.md` and this new report: acceptance-specific handoff.

## Data and religious integrity

No schema, stable ID, religious original, approval, reviewer identity, grade or translation verification changed. `zaad` v2, personal backup v2, editorial DB v1 and independent module DB/backup boundaries are retained. Autosave, serialized writes and safe updates retain their existing contracts. Private scholar exports remain local/ignored, checked against the original manifest. Tests use isolated fixtures only.

The matrix distinguishes candidate sources, verified evidence, partial observations/quotations, full claim coverage, grades/citations, notes, English translation gaps and scholarly blockers. It uses the actual review source registry. Missing disagreements/gender notes are assessment gaps, not claims of consensus or equal applicability. All 51 records remain unapproved. The inventory covers the current corpus, not every possible jurisprudential issue. Actual research text and feedback remain in the protected reader; no private reviewer feedback is committed. Public builds contain no draft narrative, source observations, reviewer fingerprint or editorial database.

## Verification and remote status

Current local unit/component result: 60 tests passed in 15 files; browser suite contains 14 tests (including four new component checks and two new browser scenarios). Full validation comprises typecheck, i18n catalog, public build/publication leak check, generated matrix drift, browser offline/data/update/review checks, security policy, real loopback Caddy auth/routing/cache/gzip, footprint budget and npm audit. The exact final results, new commit SHA and GitHub Actions URL are reported in the updated PR and final owner handoff after pushing; no successful remote result is assumed before observation. No lint engine exists, so no lint pass is claimed. A stronger active-filter test exposed an ambiguous category selector label; it was given an explicit bilingual accessible name. A source review also removed a remaining milestone badge and corrected the strict DOM assertion. Neither behavior was waived.

Existing tests continue to cover offline hard reload, exact Arabic/English drafts while changing language, old v2 backups, trip/checklist isolation, independent restore conflicts, synthetic quota failures and safe waiting-worker/multi-tab updates. New checks cover all eleven decorative icons, ordered/empty steps, unapproved-step exclusion, dialog interior/backdrop/Escape behavior, new-editor focus/viewport, stable selector width, no public milestone badges, reduced motion and 320px bilingual reflow.

## Manual acceptance instructions

Use a disposable profile or export **each applicable backup scope** before testing. Run `npm run build`, then `npm run preview`; open the loopback URL. Do not reset an existing profile. Remote review is not deployed by these steps.

1. Open the module directory and each planned page. Check all eleven icon meanings alongside labels in Arabic/English; no M04/M05/etc labels should appear. Planned functionality must remain clearly unavailable.
2. In My Day, add/edit/reorder a synthetic task and open its details. Check action spacing, touch targets, keyboard focus and wrapping at 320px and desktop widths; repeat in English.
3. In My Du'as, create a synthetic record with a category/search filter active. Confirm the new record is selected, filters clear, its text field focuses and the editor is visible without manually finding it. Type exact mixed-script text and switch languages before debounce completes. Confirm text survives language changes and offline reload; verify Saved before leaving.
4. Switch Arabic/English repeatedly using keyboard and touch. Confirm direction, readable native options, pending state and stable selector width; verify header reflow on the actual device. No promise of zero movement for all translated body text.
5. Open evidence information from Umrah. Click inside: it stays open. Click the backdrop or press Escape: it closes and focus returns. Confirm destructive native confirmations still require explicit confirmation.
6. Enable the OS/browser reduced-motion preference. Check hover/pressed/focus feedback without animated movement; use keyboard-only navigation and a screen reader to inspect labels/list order/dialog focus.
7. In the existing protected local reviewer environment (`npm run review`), accept the unapproved-content warning. Browse stage records as numbered existing entries with their evidence and research notes. Verify no missing structured steps are manufactured, English religious translation remains pending and feedback is independent of publication approval. Remote staging remains network-only/authenticated; loopback is not remote authentication.
8. Read `docs/RELIGIOUS_CONTENT_GAP_MATRIX.md`, compare all 51 IDs with the protected inventory and run `npm run content:gaps:check`. Resolve real religious gaps only through qualified review; do not change statuses just to fill a page.

Physical Android/iPhone, Safari/Home Screen keyboard/viewport behavior, screen readers and remote TLS/auth remain manual release gates. Desktop Chromium automation is not proof of those platforms. Owner acceptance is still required before merging Draft PR #2. M05 has not begun.

## Verified local checkpoint and implementation commits

- `16b5a3e`: acceptance UX, reusable guidance presentation and interaction regressions.
- `12d0538`: complete gap inventory, generator and CI drift check.
- `npm run typecheck`, `npm test` (60/60, 15 files), `npm run build` and bilingual precheck passed.
- Final sequential `npm run test:e2e`: 14/14 passed in 55.3 s, including the strengthened active-filter, focus-return and milestone checks.
- `npm run publication:check`, `npm run content:gaps:check`, `npm run security:check` and 21 real Caddy hosting scenarios passed. `npm audit`: zero vulnerabilities. Private/source hashes match; no private exports are tracked.
- Final report/changelog commit and exact final-head GitHub Actions URL/result are recorded in Draft PR #2 and the owner handoff after observation. This report does not self-assign its future commit hash.

Measured public artifact 841,037 bytes; cache payload 820,689 bytes / 31 unique entries, below the 3 MiB target. Initial JS 449,971 bytes. Isolated Chromium median first heading 611.8 ms, automated route 414.9 ms, JS heap 5,103,236 bytes. These are desktop observations, not device RAM, physical-device proof, or a causal performance comparison. Runtime/backup measurement completed with synthetic data only.
