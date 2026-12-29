# Ashkan PDF — requirement traceability and acceptance ledger

Source: original 26-page `BE_DIFFERENT_Visuelles_Entwicklerkonzept(1).pdf`, 28 December 2026; SHA-256 `e7531f5c87da927022ed534194ae53476831efb0fb54895f6a04f67babdb6f3c`. PDF pp. 1–22 are the concept, pp. 23–26 the original twelve screenshot references. Illustrative values, program names, specific mockup layouts and proposed color values are not hard acceptance criteria. No invention of demonstrated values or unauthorized product-policy changes.

Target baseline: released 1.3.12 (33), main `384070cd6d90cb961bd1c18eb59841b41fd744b5`. Change branch `feature/ashkan-final-parity`, [draft PR #56](https://github.com/hsdarestani/aymantraining/pull/56). No production/service/store change. The following is an analyst-defined decomposition into 57 distinct checks, grouped by the PDF's requirements (not 57 independently numbered clauses in the original). Equal weighting; no partial credit in the coverage rate.

**Status definitions:** **T** = functional coverage with relevant actual authenticated web/API evidence on an identified revision; not a claim that every device has been retested on today's head. **S** = implemented/source and possibly unit/source checks, but lacks corresponding end-to-end evidence. **P** = genuinely partial or pending policy/acceptance interpretation; not counted as complete. Native runtime and physical phone tests are separate from web/bearer API tests. For T evidence use [E: authenticated 52624774140](https://github.com/hsdarestani/aymantraining/actions/runs/52624774140), [F: authenticated 52625715012](https://github.com/hsdarestani/aymantraining/actions/runs/52625715012), plus legacy archived 1.3.12 docs in [progress checkpoint](BE_DIFFERENT_PROGRESS.md). Run F passed; new G/H/I changes require fresh evidence. New tests are not T merely because written.

| ID | PDF pages | Requirement | Status | Evidence / qualification |
|---|---|---|---|---|
| 01 | 2,17,22 | Retain black/neon identity, logo, sporty modern type | S | `app/field-manual.css`, `mobile/theme`; themes including Women retained; visual approval outstanding. |
| 02 | 2–3,18–19 | Five main sections Today/Training/Performance/Recovery/Coach | T | F: authenticated navigation, six sizes, native routes source. |
| 03 | 2–3,14,16 | Profile top right, not sixth bottom tab | T | F: profile link visible on each web area; native FieldMast and tab guards. |
| 04 | 18–19 | Canonical feature locations, legacy routes redirect | T | F: five redirects, `scripts/check-navigation.mjs`, native aliases. |
| 05 | 4–5 | Compact day/greeting and clear first action; language moved | S | `app/dashboard/page.tsx`, native index and settings; five-second usability not timed. |
| 06 | 4–5 | Navigable actual week calendar | S | I: shared local week, legacy three-day API preserved, 7-day authenticated assertion pending. |
| 07 | 4–5,10 | Current BD Score and configured target /100 on Today | T | E/F: actual dashboard data, `test-ashkan-today.mjs`, web/browser fixture. |
| 08 | 4–5,10 | Preliminary score visible, missing not fake value | T | E/F: PRELIMINARY and missing fuel verified by real API. |
| 09 | 4–5 | Dynamic training/rest/match day and distinct future action | S | C: local day selection test; next match local date. Full real match/rest permutations not tested. |
| 10 | 4–5 | Three daily goals actual completion; check, movement, active recovery | T | D/E/F: mark/undo, owner/date validation, goals reflect API; physical steps not certified. |
| 11 | 4–5,18 | Contextual coach entry and actual brief | T | F: authenticated coach/navigation; source uses approved web guidance and published brief. |
| 12 | 6–7,18 | Training grouped by program and week, not template list | T | F: browser week groups and program hero; local-week shared regression. |
| 13 | 6–7 | Actual current week, statuses, counts, later weeks | T | F: real fixture 1/3 and Week 2/3. Program total/duration only if actually defined; no invented 8 weeks. |
| 14 | 20 | No stale old workout promoted as next | S | F: `test-ashkan-training.mjs` stale/today/future/ongoing fixtures; native runtime pending. |
| 15 | 6–7 | Training history accessible | S | F: web/native completion-based entitlement and history list, no final device history flow. |
| 16 | 6,8–9,20 | Set checkmark and autosave instead of disk icon | T | F: browser real set autosave; A native draft/validity unit tests. G replay retest pending. |
| 17 | 6,8–9 | Automatic rest countdown and skip | T | F: browser visible timer; G absolute deadline refactor pending latest browser test. |
| 18 | 6,8–9 | Optional RPE, explanation and valid editable range | T | F: native source, browser 7 recorded on real DB; G removes default overall RPE. |
| 19 | 6,8–9 | Exercise visual preview and technique video | S | Workout components and media cache; actual native video playback and offline video require QA. |
| 20 | 6,8 | Last session comparisons | S | A: source displays previous sets separately; web prior logs. Physical-device data entry pending. |
| 21 | 6,8–9 | Confirm before completing with open sets | P | Existing server explicitly requires complete planned logs. Implemented warning and prevented false completion; PDF suggests optional override. Need Ashkan decision before changing score/streak rule. |
| 22 | 6,8–9 | Automatic duration visible | T | F: browser timer not zero; G server uses acknowledged/reconnect times for offline start/complete, not a fake physical duration. |
| 23 | 6 | Clearly mark bodyweight not 0 kg | S | A: `test-ashkan-native-workout.mjs`, bodyweight/native and web label. |
| 24 | 20 | Previously downloaded plan and logged sets accessible offline | P | Native owner-scoped training/cache and media preloading verified in mock; web current open workout retains entered sets. Cold offline PWA navigation to a previously downloaded plan not proven/implemented equivalently; no authenticated real-device cold-start. |
| 25 | 6,20 | Offline set/finish persists, ordered replay distinguishes pending vs confirmed | T | G/H: native/web FIFO tests; H real browser logged PASS for pending finish until DB confirmation after reconnect. Legacy global outbox retained without unsafe replay. Native airplane-mode pending. |
| 26 | 9,18 | One central Performance hub including Digital Twin | T | E/F: authenticated navigation and radar; native redirects and embedded panel. |
| 27 | 9–11 | Twin, Development and Body subareas | S | E: native tabs, web sections; source/route checks; comprehensive device transitions pending. |
| 28 | 9,18 | Shared timeline with filters: tests, history, measurements, training | T | E/F: authenticated browser category filters and actual full test metrics. |
| 29 | 9,21 | Personal records and milestones visible from actual sets | S | E: evidence normalizer and regression; native scenario with a newly earned record pending. |
| 30 | 9,14 | Body metrics/profile, weight, waist, body fat and photo entry | T | E/F: actual body fixture and form; no actual device picker proof. |
| 31 | 10 | BD Score uses transparent point scale not human perfection | T | E/F: 73/100 actual fixture, points copy and policy tests. |
| 32 | 10–11 | Missing measures not treated as bad, real zero distinct | T | E/F: missing fuel API; A/B radar unit test distinguishes zero/unknown; no invented target contour. |
| 33 | 10–11 | Seven clickable dimension formula/correction explanations | T | E/F: seven expanding browser items; shared guidance; native panel source. |
| 34 | 10,20 | No forecast with insufficient data; only comparable history | T | E/F: real API projection null; same-day points excluded, production policy remains unset. |
| 35 | 10,20 | Actual target/date separate from score and projection | S | C/E: separate editor and explicit points; no owner-approved target contour/forecast algorithm, safely withheld. |
| 36 | 10,20 | No demo data or labels in real user view | P | Real owner data and known legacy title normalization; no fabricated example score. Full catalogue/legacy content scan and owner data review not done. |
| 37 | 10–11,21 | Actionable individual next focus and guidance | S | E: available approved non-cycle recommendations and measured pillar guidance; no autonomous unsupported treatment/plan changes. |
| 38 | 12–13,18 | Recovery dedicated central hub | T | F: authenticated recovery page, sections and navigation. |
| 39 | 12–13 | Readiness from actual subjective/sleep/load signals, not false certainty | S | Daily profile, recovery and check-in sources; no calibrated medical/readiness prediction claim. |
| 40 | 12–13 | Available health metrics: sleep/steps/RHR/HRV; missing explicitly | T | D/E/F: API missing steps, real self-report and null handling; wearable provider/device physical delivery not tested. |
| 41 | 12–13 | Mobility/recovery routines and daily check | S | Existing routines and Recovery links, D daily completion; complete real routine execution on native not verified. |
| 42 | 12–13 | Nutrition/hydration and goals within Recovery | S | Recovery routes/API and nutrition fields, source; real user nutrition/hydration entry retest pending. |
| 43 | 12,18 | Goal/date at Performance, match/travel at Training, daily goals Today | S | C dedicated editors, regression ensures independent PATCH fields, no unrelated travel expiry changed. |
| 44 | 12,21 | Match day influences planning when supported | S | Existing server `contextual-workout.ts` reduces sets/RPE; G web uses effective sets, I exposes reason. Live synthetic match-day session not yet tested. |
| 45 | 12,21 | Travel availability affects plan where supported | P | Travel context and equipment-free preference; I handles explicit no-equipment names. No automatic alternative workout substitution because no safe coach-approved choice/contract. |
| 46 | 14,21 | Guided silhouette and front/side/back capture | S | K: browser camera guide and explicit three perspective instructions, native side guide and 44dp selectors, optional private upload. Browser synthetic camera test added; physical camera remains unverified. |
| 47 | 14 | Free choice of two dates, interval, slider, same orientation | S | B: web/native arbitrary dates, matching perspectives, slider; actual interactive/native photo comparison retest not completed. |
| 48 | 14 | Protected photo archive and per-photo coach permission | T | E/F: owner/private media, foreign denial, grant/revoke with actual API. |
| 49 | 14,18 | Photo archive primary location Performance → Body | T | F: old archive route redirected; new canonical link. |
| 50 | 14–15,20 | Coach communication loads, messages and replies verified | T | F: authenticated message/retry deduplication and reply; native live message screen final test pending. |
| 51 | 14–15,21 | Feedback tied to completed workout | T | F: rejected active workout association, completed feedback and browser evidence. |
| 52 | 14–15 | Coach appointments and video-call entry | P | F: appointment display/registration and links; real video-call joining/AV behavior not verified. |
| 53 | 14–16 | Personal data and actual private profile photo retained | T | H real API passed normalized encrypted JPEG, invalid bytes, isolation, export. Browser verified rendering and DB removal, but final assertion used the already-revoked bearer; corrected to browser cookie. Full rerun pending. |
| 54 | 14–16,18–19 | Membership/language/notifications/privacy/devices/sign-out retained, other features moved | T | E/F: profile navigation, logout and device token invalidation; existing membership unchanged; owner settings source. |
| 55 | 17,21 | Unified visual system, button hierarchy, spacing and type | P | Shared web tokens and native theme/FieldKit, layout source guard. All actual screens and enlarged text not visually reverified; example colors not contractual. |
| 56 | 17,20–21 | OFFEN wrapping, consistent date/copy, actionable errors, minimum touch targets | P | F: six browser sizes and no overflow; locale/copy checks and native layout guard. Final device QA at 320/360/375/430 dp + accessibility enlarged text and global error survey pending. |
| 57 | 20–22 | Journey available or accurate empty/error state; sync/missing/error distinction | P | Journey-specific CI and source checks, pending offline messages/recovery and end-to-end authenticated journey/native account scenarios. No claim that every prior screenshot error has disappeared in production. |

## Coverage at checkpoint K (no production change)

- Functional/source coverage: 49/57 = 86.0%; no partial credit.
- Related authenticated web/API evidence: 29/57 = 50.9% (earlier identified revisions, **not** final-head native or final-release certification).
- Source-only or local tests: 20/57 = 35.1%.
- Partial/unresolved: 8/57 = 14.0%.
- Final production coverage for A–I is not asserted; deployed release 33 was explicitly left unchanged.

## Release safety and next worker

- A–I checkpoint trail: see [BE_DIFFERENT_PROGRESS.md](BE_DIFFERENT_PROGRESS.md). No merge, service restart, schema apply outside disposable workflow, version change, publication or store submission.
- Verify latest PR head/tree and run list first. In-flight runs canceled by newer checkpoints are not failures and not passes. Work packages G–I changed runtime, so rerun isolated authenticated acceptance and native candidate gates on the final head.
- Do not use prior release 33 simulator screenshots to certify new A–I changes. Native physical device coverage (airplane-mode cold boot/reconnect, camera, media playback, coach/video link, wearables, font scaling) is not established by transpile/source tests. Complete on isolated fixtures or authorized QA accounts only.
- Review remaining P items: strict required set policy vs PDF override; PWA offline downloaded plans; product-approved travel alternatives; physical guided capture QA; live video call; global demo/copy/design and authenticated journey review. Forecast policy remains unset—not a defect to fill with invented metrics. If Ashkan approves scope/policy, implement minimal explicit changes and tests in this branch.
