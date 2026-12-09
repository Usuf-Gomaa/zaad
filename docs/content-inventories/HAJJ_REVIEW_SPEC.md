# Hajj inventory and review specification

M03 / 2026-12-09. Current `hajj` namespace is reserved and disabled. No Hajj module or approved records exist. Preserve all existing Umrah IDs, stage keys, trips/progress and publication gates; Hajj must not repurpose their meanings.

| Research group | Content scope to commission | Review boundaries |
| --- | --- | --- |
| HAJ-TYPES | Ifrad, Qiran, Tamattu | Distinguish type-specific stages/conditions and source/school scope |
| HAJ-PREP | Preparation, eligibility questions, miqat and entry | Audience, practical versus normative guidance |
| HAJ-IHRAM | Ihram/intention and restrictions | Conditional cases, gender, illness/necessity; no blanket penalty engine |
| HAJ-ARRIVAL | Arrival rites and relevant tawaf/sa'i | Type/date dependencies, reuse approved sources without duplicating rulings |
| HAJ-MINA | Mina-related stages | Dates, timing, constraints and exceptions |
| HAJ-ARAFAH | Arafah stage | Exact boundaries/times, attendance constraints and disputed cases |
| HAJ-MUZDALIFAH | Muzdalifah stage | Movement/timing, concessions and audience limits |
| HAJ-JAMARAT | Jamarat stages | Dates/counts/timing/accessibility and special cases with evidence |
| HAJ-SACRIFICE | Relevant sacrifice questions | Type-specific requirements, scope and qualified referrals |
| HAJ-TAHALLUL | Hair/tahallul/order questions | Distinct stages and exceptions; no automatic validity decision |
| HAJ-IFADAH | Tawaf al-ifadah / sa'i relationships | Type, prior acts, timing and audience cases |
| HAJ-TASHRIQ | Remaining days/departure | Boundaries, concessions and relevant differences |
| HAJ-FAREWELL | Farewell/departure guidance | Audience exceptions and exact scope |
| HAJ-FAQ | Missing/delayed acts, crowding, accessibility and women's cases | Itemized evidence and qualified review; not inferred from Umrah answers |
| HAJ-CHECKLIST | Neutral per-trip personal progress | Tracking completion is not proof of validity or release from restrictions |

Commission a coherent source/reviewer-approved pathway per pilgrimage type. Every claim needs original Arabic, exact locators, source/license, authentic quotations/grades where relevant, time/audience/school scope, disputed positions and genuine reviewer decision. Do not invent stage order, dates, counts or concessions to fill an empty UI. Current Umrah drafts are not an authenticated Hajj source.

Proposed new IDs use a distinct namespace, for example `hajj.tamattu.<stage>.<record>`, only after the owner accepts a stable mapping in M08. Cross-references to old Umrah IDs remain explicit references, never destructive renames. Hajj personal trips/progress need additive storage and expanded backup design before implementation. No Hajj history goes to analytics.

Release gates: source and audience review across all pathways, state/step transitions under exceptional cases, stable-ID uniqueness, preserved Umrah fixtures, local-only progress, both UI directions, offline complete approved packs, accessible stage navigation and no suggestion that checked boxes issue a religious ruling. Hajj remains disabled until those gates and M10 approval pass.
