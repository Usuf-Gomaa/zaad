# In-app reminders, prayer times and fasting calendar

M03 / 2026-12-09. Design only; no location request, provider call using a user's coordinates, reminder implementation or dependency installation occurred.

## Reminder contract

Only reliable in-app reminders while the page is running. On startup, foreground return and network reconnection, recompute relevant reminders and freshness; show an unobtrusive current/missed reminder with local dismissal. Use timers only as best-effort helpers while active; visibility changes and device sleep require recomputation. No background Web Push, service-worker alarm scheduler or guaranteed execution while closed. Never claim the browser can wake itself at prayer time.

Daily verse and daily supplication appear automatically once per local civil day when entering their own section. Persist the selection/dismissal state; reopening may expose a manual “today's selection” link without another forced popup. Select only from approved eligible records, attach source/context and state that daily selection is organizational, not special religious merit for that date. No approved records means an honest unavailable state. This is separate from UTC-day optional analytics.

Calendar export remains an independent experiment. `.ics` inclusion requires Unicode/line-folding/escaping, correct event identifiers, duplicate-import behavior, date-only versus timed-event timezone semantics, DST and manual import tests in Apple Calendar, Google Calendar and Outlook. A changed prayer method cannot update an already imported static file automatically. No tests have passed for this feature; it is excluded from committed release behavior until explicitly accepted. An external calendar's alarms are not a ZAAD guarantee.

## Prayer-source evaluation

| Candidate | Benefits | Risks / adoption gate |
| --- | --- | --- |
| Local [Adhan JS](https://github.com/batoulapps/adhan-js) | Browser/Node calculations, documented methods; upstream MIT license; offline computation without transmitting location | Pin/review a release, retain notice, validate local authority/timezone/high-latitude fixtures, benchmark mobile bundle/CPU. Not yet installed |
| [Aladhan API](https://aladhan.com/prayer-times-api) and [method documentation](https://aladhan.com/calculation-methods) | External comparison/provider option with configurable calculation inputs | Explicit location/city transmission, availability/CORS/schema/rate/terms checks and monthly-cache fixtures needed. No assumption of unlimited service, SLA or zero future cost |
| Local authority timetable import | Can reflect a selected community's published adjustments | Obtain source/redistribution permission, edition/date/location scope and reviewed comparison; never scrape and claim official endorsement |

Proposed default is **local calculation after evaluation**, with a small bundled city/zone/coordinate catalog. The API is optional, not a dependency for reading existing schedules or using the rest of ZAAD. Adhan JS outputs absolute instants; format them for the selected city's IANA zone rather than assuming the device zone matches. Use standard Intl formatting with a tested adapter where required; do not add a heavy timezone/polyfill package without measurement. Primary candidate research checked 2026-12-09, not certified religious accuracy.

## Permission and privacy flow

1. User opens Prayer Times; show manual city selection first and “Use my location” as an explicit optional action.
2. Before requesting GPS, explain what stays local. Before enabling any external provider/geocoder, separately explain exactly what location/city is sent and to whom. Denial, unsupported API or timeout returns to manual choice.
3. Avoid continuous location watching. Only reuse a saved location if the user chose to store it. A refresh on startup does not silently request GPS again.
4. Location, provider parameters, prayer records and method selections never enter analytics. No request to a geocoder occurs from text typing by default. Infrastructure can still see transport metadata; do not describe the provider call as anonymous.

Current CSP and Permissions-Policy restrict external requests/geolocation. Future M07 must deliberately update the public policy with the narrow chosen provider and optional geolocation allowance, test it, and retain camera/microphone restrictions. Do not promise GPS/API functionality under today's unchanged headers. Private review need not receive these permissions.

## Schedule and cache contract

Cache complete monthly schedules keyed by `{sourceId, providerOrAlgorithmVersion, locationFingerprint, IanaZone, GregorianYearMonth, methodId, asrOption, highLatitudeRule, adjustmentsHash}`. Store per-date times as instants plus source metadata, `computedAt` or `fetchedAt`, `lastSuccessfulRefresh`, `lastAttempt` and error state. Monthly data must include each actual civil day, including leap years and DST transitions. Location/method/zone changes invalidate current display immediately; a previous city's cache is not a valid fallback for a new city.

On startup, focus/visible resume and `online`: check the selected profile, month coverage and source/config edition. Recompute local schedules if inputs/algorithm/month changed; do not pretend a local calculation was verified online. For optional API data, consider it refresh-due after 24 hours while online, at a month boundary or on changed inputs. Revalidate with a bounded request, timeout and jittered backoff. Show the last successful refresh/source and stale status; continue displaying a correctly scoped cached schedule with a warning if offline. Missing/invalid times get an explicit unavailable state, never NaN, zero or guessed prayer times. Cache current and next month; retain at most previous/current/next per active profile unless the user deliberately exports more.

Allow selectable calculation methods and explicit local-authority minute adjustments; identify them visibly and store their provenance. Do not label any universal method as obligatory. Cases such as high latitude, missing twilight and different Asr conventions need qualified explanation and reviewed behavior. User settings are not religious verdicts.

## Fasting and Hijri integration

Fasting is a distinct module consuming a reviewed rule catalog and a local Hijri/calendar adapter, not an inference from personal planner checkboxes. Inventory required: Mondays/Thursdays; three monthly days and white days; six Shawwal days; first nine Dhul Hijjah/Arafah; Muharram/Ashura; Shaban; Dawud alternating schedule; prohibited-day boundaries and personal exceptions. See [fasting review inventory](content-inventories/FASTING_REVIEW_SPEC.md).

Propose an explicitly labelled local-date adjustment (initial test range ±2 days, owner/scholar decision pending), record selected calendar/authority and show that computed dates can differ from local moon-sighting announcements. Gregorian midnight and religious sunset boundaries are not interchangeable. Tests must cover Ramadan/Eid boundaries, travel/timezone changes and manual adjustments. Never present a calculated date as confirmed local moon sighting.

A scheduler must check approved exclusion/exception rules before recommending a candidate date. Where facts or reviewed rules are missing, offer a neutral personal-plan entry instead of a religious recommendation. It must not auto-reschedule Dawud/other plans in a way that implies a qualified ruling. No reward scoring, obligation engine or sharing of fasting/prayer history.

## Release verification

Use local-authority fixtures across several cities, DST boundaries, high latitudes and the date line; compare all method inputs and explain intentional deviations. Exercise offline manual-city operation, denied location, provider 429/timeout/CORS failure, stale/partial month, no provider permission and queued user writes during refresh/update. Measure phone CPU/memory and confirm no sensitive payload leaves the device. Calendar export and background notification experiments are not release blockers because they are excluded, not promised.
