# M04 performance and storage budget

The budgets are provisional engineering gates: core offline shell 3 MiB, future complete Arabic Quran pack/indexes 15 MiB, total active reference packs 30 MiB. Personal data, metadata and temporary updates are separate. Do not truncate religious originals to meet a budget. No approved corpus is shipped in M04.

## Reproducible measurement

Run `npm run build`, then `npm run measure:build`. After browser tests (which clear test-results), run `npm run measure:runtime`. On this Windows checkout set `PLAYWRIGHT_BROWSERS_PATH=D:\zad\.playwright`; CI installs Chromium normally. Runtime measurements launch a hidden loopback preview on 4290 and isolated profiles, five cold contexts plus a synthetic 1,000-record module backup round trip. They never open the owner's browser data. Results are saved under test-results and summarized in M04_MEASUREMENTS.json.

Build measurements distinguish raw artifact/precache payload, compressed JS estimates and font files. Runtime measures actual response payloads in Cache Storage, origin-wide storage estimates, first heading/FCP, navigation with automation overhead, and CDP JS heap/task duration. JS heap is not total device RAM. Origin usage is not exact per-DB storage. Local gzip/Brotli estimates are not production wire bytes. The Caddy test separately asserts actual gzip delivery.

## Implemented foundations

Existing routes are lazy chunks with explicit loading/error/retry states, all precached for offline availability. Precaching downloads chunks but does not execute all route code on startup. Module descriptors are small shared references. Pack manifests allow small independently verified assets suitable for future surah shards; the reader requests one verified shard. Search indexes are neither initialized nor shipped in M04. They must remain per-module/on-demand in M05. Arabic font imports are limited to two used weights with local bundled files and swap; both WOFF/WOFF2 remain precached for compatibility, with measured overhead. Future font subsetting requires original-glyph coverage checks.

Pack installation bounds bytes/file/count and cumulative active references, verifies SHA-256 before pointer publication, preserves one predecessor, retries failed candidates and removes only owned reconstructible caches. Empty production catalog prevents unapproved corpus use. Cross-tab pack-operation locking and crash-orphan reconciliation are **future pack acceptance gates**; the current queue serializes one page only. Temporary candidate/predecessor copies can exceed the active-reference target. No claim of fully bounded crash cleanup or universal storage persistence.

## Physical-device acceptance plan

Record hardware/RAM, OS, exact browser, power state and storage pressure; current and previous two stable releases. At least one low-end Android (2–3 GB RAM), a supported iPhone in Safari and Home Screen mode, and desktop Chrome/Edge/Firefox/macOS Safari. Five cold/warm opens, offline reload, 20 route transitions, background/resume and travel/DST changes. Inspect keyboard/screen reader/200–400% zoom and 320px reflow. Test file/share restore and denied storage APIs.

Provisional targets for physical QA: p75 first usable home <=2.5 s cold and <=1 s warm, navigation <=300 ms, input feedback <=100 ms; revise against hardware/network evidence. Measure long tasks and peak process memory separately; no unmeasured universal RAM threshold. For future Quran, measure one surah open, first search/index initialization, repeated search and 15 MiB download/cancel/update under throttled/spotty connectivity. Full-corpus search and physical Safari are not verified by desktop Chromium. Simulate quota/update/eviction with fixtures, export before deliberate eviction, and confirm exact user text survives recoverable failures.

Database separation was chosen for preservation and ownership boundaries. No same-database A/B benchmark was performed, so neither faster storage nor reduced memory is claimed.
