# Browser compatibility and reliability matrix

M03 / 2026-12-09. These are support targets and acceptance requirements, not a statement that all platforms were tested. Existing saved validation is Chromium automation from 2026-11-23. Physical Android/iOS, Safari and full screen-reader testing remain outstanding.

## Release targets

Test current and previous two stable major browser releases available at QA time; record exact OS/browser versions and devices then. Target Android Chrome/Edge and Samsung Internet, iOS/iPadOS Safari in browser and Home Screen mode, desktop Chrome/Edge/Firefox, and macOS Safari. Third-party iOS browsers require their own engine/install checks; do not infer behavior only from the browser brand.

| Capability | Android Chromium | iOS Safari / Home Screen | Desktop Chrome/Edge | Firefox desktop | Safari macOS | Fallback / acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| Arabic/English UI, RTL/LTR, responsive layout | Required | Required | Required | Required | Required | Semantic HTML, reflow and local fonts; no engine-specific core layout |
| IndexedDB/local saves | Required, test quotas | Required, test eviction/private mode | Required | Required | Required | On failure preserve editor text, report unsaved state, offer export; no false Saved |
| Service worker/Cache Storage over HTTPS | Required for offline pack | Required for offline pack | Required | Required | Required | Normal online browser mode if absent; never claim offline readiness before completion |
| PWA installation UI | Capability-detect prompt | OS/browser share/menu instructions | Capability-detect prompt/menu | Normal web app is sufficient | Browser/platform menu instructions | Installation must not unlock otherwise unavailable features |
| `beforeinstallprompt` / `appinstalled` | Optional; detect | Never required | Optional; detect | Never required | Never required | Instructional install help; observable events are incomplete installation counts |
| Geolocation | Optional, user action | Optional, user action | Optional, user action | Optional, user action | Optional, user action | Manual bundled-city choice; denial/timeout leaves prayer module usable |
| File input + Blob download | Test round-trip | Test Files/share workflow | Test round-trip | Test round-trip | Test round-trip | Explicit save/copy guidance if automatic download UX differs |
| Clipboard / Web Share | Optional | Optional | Optional | Optional | Optional | Selectable text and normal download/copy affordance |
| `navigator.storage.persist/estimate` | Optional hint | Capability-dependent | Optional hint | Optional hint | Capability-dependent | No guarantee of permanent storage; regular export |
| Local-day and IANA time formatting | Required | Required | Required | Required | Required | Detect Intl capabilities; tested lightweight adapter/manual calendar fallback; no UTC-day shortcut |
| In-app reminder | While active only | While active only | While active only | While active only | While active only | Re-evaluate on focus/resume; show missed/current reminders without background guarantee |
| Background Push / periodic sync | Excluded | Excluded | Excluded | Excluded | Excluded | No core scheduling or fresh-data promise while closed |
| Calendar `.ics` export | Unverified | Unverified | Unverified | Unverified | Unverified | Excluded until import/escaping/timezone tests pass; not an alarm guarantee |

“Required” describes the future release gate, not automatic availability in every browser configuration. If a capability is blocked, give a specific error/fallback rather than classifying the device as installed/supported by guesswork. For secure identifiers, detect `crypto.randomUUID`; a future fallback may use `getRandomValues`, never a weak identifier masquerading as secure randomness.

## Mandatory scenarios

1. Cold offline reload after full caching and after partial/failed pack downloads, in browser and installed modes.
2. Exact Arabic user prose and notes through language switches, 200% text zoom, dark mode, screen rotation and 320/375/430px layouts.
3. Editing → foreground/background → safe confirmed update, multi-window rejection, failed write/retry, storage quota failure and reinstall/eviction guidance.
4. VoiceOver on iOS/macOS, TalkBack on Android, keyboard and NVDA on a desktop target: headings, Arabic pronunciation/language attributes, counter labels, focus return from evidence dialogs, errors and visible focus. Target WCAG 2.2 AA; do not claim certification from automated tests.
5. Prayer: location denied/unavailable, manual city offline, changed zone/method, DST, high latitude, stale month and provider/network failure. Local Hijri adjustment and days crossing sunset need separate qualified/UI review.
6. Private staging: a fresh origin, correct/incorrect/revoked identity, every lazy chunk protected, no worker cache, exported notes retained and secure handback.

## Evidence sources and interpretation

- [PWA installation guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing): installation UX is platform dependent.
- [BeforeInstallPromptEvent](https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent) and [appinstalled](https://developer.mozilla.org/en-US/docs/Web/API/Window/appinstalled_event): limited-availability events; do not use as universal install telemetry.
- [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API): explicit permission/secure-context workflow; plan a manual alternative.
- [Storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria): quotas and deletion policies vary; persistence is not a durability warranty.
- [Periodic background synchronization](https://developer.mozilla.org/en-US/docs/Web/API/Web_Periodic_Background_Synchronization_API): limited availability and browser-controlled execution, not a dependable alarm clock.

Checked on 2026-12-09. Record fresh compatibility evidence during M04/M10; this research does not replace real-device tests.

## M04 verification — 2026-12-09

Desktop Chromium 159.0.8154.6: 12 local browser tests pass for offline bilingual reload, drafts during language switching, old v2 backups, trip progress, module pins/planned routes, 320px reflow, import-conflict rollback, review and real waiting-worker/multi-tab protection. Unit tests add UUID/capability fallbacks, local-day DST/timezone/leap boundaries and synthetic quota failures. Secure IDs now use getRandomValues when randomUUID is absent. Module import falls back to FileReader. Optional storage estimates/cache support degrade explicitly. Gzip/authenticated routing tested over loopback Caddy only.

Remote Linux CI and its exact final state are recorded in [M04 report](M04_IMPLEMENTATION_REPORT.md); an initial English 320px overflow was caught there and fixed with text wrapping, retaining strict assertions. Physical Android/iPhone, Safari/Home Screen Files, Firefox/Edge, actual eviction/storage pressure, VoiceOver/TalkBack/NVDA and remote TLS remain unverified. Earlier requirements remain targets, not new evidence. See [measurement plan](PERFORMANCE_AND_STORAGE_BUDGET.md).
