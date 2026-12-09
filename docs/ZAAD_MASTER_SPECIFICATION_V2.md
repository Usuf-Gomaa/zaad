# ZAAD master specification v2 — M03

Decision date: 9 December 2026. Status: authoritative final product decisions supplied by the owner; architecture proposals and permission to start M04 remain subject to owner acceptance. Runtime baseline: application 0.4.0, commit c5dc814, branch main. This document supersedes conflicting scope statements in the original master spec, PRD and earlier milestone reports; it does not rewrite historical implementation evidence.

## Product contract

ZAAD / زاد is a free, privacy-first, offline-first Islamic daily companion delivered exclusively as a browser application and installable PWA. No native Android/iOS application, app-store release, Capacitor, React Native or Flutter migration. No advertising, subscriptions, paid features, public user accounts or compulsory synchronization. All personal content/progress remains on-device. Public static content must function with analytics disabled, blocked or unavailable.

Arabic and English are application interface languages. Quran text is Arabic only; Quran translation and audio are excluded from this release. Do not confuse bilingual interface support with qualified English religious translation approval. Approved adhkar/dua/rite translations, if later included, require their own evidence and reviewer provenance; until then display the Arabic original with an explicit pending-language notice in private review, and withhold unapproved public material.

Brand slogan proposed by the owner: ﴿وَتَزَوَّدُوا فَإِنَّ خَيْرَ الزَّادِ التَّقْوَىٰ﴾ — Al-Baqarah 2:197. The reference and word sequence were located at [Quran.com 2:197](https://quran.com/al-baqarah/197) on 2026-12-09. Its displayed Uthmani glyph forms differ from the owner's typography. This is not approval of a production byte sequence: extract the final excerpt verbatim from the selected licensed Quran edition, retain its provenance and have an independent qualified reader compare it before any UI publication. No slogan was inserted into the running app in M03.

## Actual baseline versus planned scope

| Module | Existing implementation | Final target / release gate |
| --- | --- | --- |
| Quran | Not implemented | All 114 surahs; licensed verified Arabic text; offline reader, surah/verse search, bookmarks, reading position, font size, once-per-local-day section-entry verse |
| Adhkar | Inventory/research only | Comprehensive authenticated occasions, referenced counts, counters, favorites and offline packs |
| Dua and Ruqyah | Personal du'as/notes work; one source candidate | Personal material preserved; separately gated Quranic/Sunnah packs; authentic Ruqyah subsection; once-per-local-day section-entry supplication |
| Prayer times | Not implemented; planner time fields are not prayer calculation | Optional explicit location, bundled manual-city alternative, evaluated local computation/API adapters, methods/adjustments, monthly offline cache and freshness |
| Fasting | Not implemented | Reviewed voluntary schedules, Hijri/local adjustment, prohibited-day/exception boundaries and private tracking |
| Umrah | Six-stage trip tracker and private 51-record editorial set | Qualified guidance/FAQ/checklists without inferred religious validity or penalty engine |
| Hajj | Reserved disabled namespace only | Separate reviewed pilgrimage types, stages, audience/exception handling and per-trip tracking |
| Existing tools | Du'as, categories/notes, planner, backup/restore, preferences, localization | Preserve behavior, user data and existing identifiers |
| Analytics | No collection code/backend | Consent-based design only now; optional later activation after privacy, cost and capacity gates |
| Hosting | Caddy fallback and three prepared artifacts | Namecheap registrar subject to actual availability/checkout; preferred .top; Cloudflare Free DNS/HTTPS and Workers Static Assets; optional separate Free Worker/D1 |

No final-scope module is considered delivered merely because its inventory exists. Full M12 launch requires its adopted scope to pass M10 and M11. An earlier limited launch would require an explicit owner scope decision and accurate feature labels.

## Shared behavior and user experience

Keep a calm mobile-first emerald/cream visual identity, touch-friendly targets, keyboard/screen-reader support, reduced-motion behavior, legible Arabic and dark mode. Organize a small home dashboard and a module directory; do not put every category or reminder on the home screen. Preserve access to My day, My du'as, Umrah, support and preferences while planning navigation changes with the owner in M04.

Daily verse/dua is a convenience selection from publishable records, never a prescribed devotion for the date. Persist one selection and one automatic-display marker per module/local civil day; manual reopening remains available. No automatic popups outside its section. No selection from pending content if an approved pack is empty. Changes in timezone, clock or content edition must not overwrite notes or create claims of special merit.

Fasting/adhkar counters record personal actions, not spiritual rank. No divine-reward scores, public streak rankings, leaderboards or verdicts about worship validity. All reminders are in-app while the application is active; no background Web Push or dependable closed-app execution. Calendar export is a separately tested optional enhancement, not committed scope.

## Content and data invariants

1. Preserve all 51 current Umrah IDs, original Arabic and source provenance. Current state: 51 needs_review, 43 narratives, seven research briefs, one exact-text candidate; no qualified/English approvals. Five source observations are partial only. Twenty-two records lack attached candidate evidence; structured disputed positions remain empty. Fourteen correction flags remain open.
2. Evidence observation, complete claim coverage, qualified approval and approval of an English meaning are distinct. A reviewer response or generated document never promotes content automatically.
3. Public release manifests select individually approved records. No imports of complete private packs into public production code; build and post-build leak scans remain mandatory.
4. Existing user DB stays v2 and editorial DB v1 in M03. Future schema changes must be additive, independently tested and owner-approved; see [data plan](DATA_MIGRATION_AND_OFFLINE_PLAN.md).
5. Quran originals are immutable. Search normalization is a disposable separate index mapped back to original verse IDs; never mutate display text to make search easier.

## Cost and privacy contract

Only domain registration/renewal is an accepted recurring infrastructure expense, with separate owner purchase authorization. No account changes, paid-plan enabling, purchases, deployment, GitHub push or repository-visibility change in M03. Domain availability, premium status, tax and renewal price remain unverified until checkout. Preserve Caddy as an operational fallback, but a newly rented fallback server would violate the zero-recurring-cost target unless the owner separately revises it.

Optional analytics measures reported consenting installations, not unique people or all users. Sensitive religious/personal activity, location, content and histories must never enter it. See [privacy design](PRIVACY_AND_ANALYTICS_SPEC.md) and [capacity model](FREE_TIER_CAPACITY_MODEL.md). If quotas, identity controls or privacy cannot be satisfied, disable analytics; keep the static app usable. Never auto-upgrade plans.

## M03 boundary and acceptance

Deliver documentation, content inventories and actual-source reviewer exports only. Do not implement new modules, execute migrations, activate telemetry, create cloud resources or proceed to M04. Authoritative navigation for this work is [the master checklist](MASTER_CHECKLIST.md), [architecture](EXPANSION_ARCHITECTURE.md) and [roadmap](IMPLEMENTATION_ROADMAP.md). Named owners in these documents are responsibilities, not invented appointments or scholarly identities.
