# Dua inventory and review specification

M03 / 2026-12-09. Preserve existing personal du'as, notes, editable categories and IDs exactly. They remain user-authored content and are not automatically called Quranic/prophetic/authenticated. Do not mix them into the public religious corpus or reviewer exports from another user's browser.

| Inventory group | Proposed scope | Status / evidence needed |
| --- | --- | --- |
| DUA-PERSONAL | Existing library, notes, search, pins, categories, backup | Working; preserve DB v2 and exact prose |
| DUA-QURAN | Quranic supplications, with verse IDs/usage context | Select from independently verified licensed Quran corpus; do not manufacture a list of approved passages |
| DUA-Q2-201 | Existing stable candidate and partial observation | Preserve ID, original brief and missing exact text; not an approved liturgical card |
| DUA-SUNNAH-PRAYER | Narrated supplications associated with prayer/ablution | Itemized locator/wording/grade/context review |
| DUA-SUNNAH-DAILY | Home, food, clothing, travel, illness, distress and general supplication | Cross-reference approved adhkar instead of divergent duplicate wording |
| DUA-GENERAL | Free personal supplication | Do not attribute user-written language to revelation or assign narrated merit |
| DUA-DAILY | One convenience selection upon entering section per local day | Approved records only; no date-specific merit claim |
| DUA-RUQYAH | Authentic Ruqyah subsection | Separate [Ruqyah review specification](RUQYAH_REVIEW_SPEC.md) |

Each candidate requires exact Arabic, source/license/edition, locator, text verification, hadith-grade provenance if applicable, meaning/context/applicability, prescribed repetition only if established, variants/audience constraints and qualified review. Unknown grades/counts/translations stay null. An existing partial web observation is not complete verification. Quran source verification does not automatically establish a special occasion, count or exclusive use for a supplication.

Approved library UI: offline browse/search and favorites, personal library clearly distinguished, stable cross-module references and source viewer. Daily selection is persisted and shown automatically once per local civil day only within this section; users may manually revisit it. When no records are approved, show a pending state rather than generating an inspirational substitute and labelling it Sunnah.

English interface labels may surround Arabic text. A future English religious meaning requires separately verified source/provenance and qualified bilingual approval; no Quran translation in current release. Do not send prayers, notes, favorites, search or reading choices to analytics. Include license/Arabic-fidelity, offline, duplicate-ID, language-switch-while-typing, source gate, daily boundary, favorites and backup compatibility tests. M06 approval of authenticated packs is distinct from existing personal-note functionality.
