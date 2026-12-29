# BE DIFFERENT product optimization checkpoint

Last updated: 2026-12-29

## Source of truth and repository

- Product brief: `BE_DIFFERENT_Visuelles_Entwicklerkonzept.pdf`, 26 pages, sections 01–18 and the original screenshot appendix were read.
- The requested URL `hsdarestani/ayman-fitness` does not exist. The existing application is `hsdarestani/aymantraining`, which was verified through the owner's GitHub account and cloned as the implementation repository.
- Working branch: `feature/be-different-optimization`
- Baseline before this work: `01508ef187ed0a2c8ef492ddc6cd9008a27a31ff`
- Latest pushed commit and PR are recorded here after each milestone.

## Requirement checklist mapped to the PDF

| PDF section | Requirement | Status at this checkpoint | Implementation / evidence |
|---|---|---|---|
| 01 | Preserve BE DIFFERENT identity and improve the app as a system | Authenticated web captures recorded | Black/neon-yellow logo and typography remain. Unified product CSS layer is extended without rebuilding the app. |
| 02 | Main navigation Heute, Training, Performance, Recovery, Coach. Profile upper right | Implemented | `app/components/AppNav.tsx`, `app/profile/page.tsx`, mobile tabs and global mobile profile button. |
| 03 | Dynamic Today overview with current state, next task, BD Score, daily goals | Implemented in source | Existing Today data is retained. BD Score quality is visible. Training days open training, rest days open Recovery, and match-day context opens preparation. Web and native Today now expose a single daily-goals block with check-in, measured movement target and Recovery actions. |
| 04 | Program/week-oriented training instead of a flat list | Implemented in source; checks pass | Active program and week hero plus grouped week plan in `app/training/page.tsx` and the native Training tab. Existing journey/program functionality is preserved. |
| 05 | Active session: checkmark completion, autosave, offline save/sync, rest timer, RPE explanation, technique media, previous values, unfinished-set confirmation, duration, Eigengewicht | Implemented on web; native regression checks pass | `app/training/[id]/WorkoutSession.tsx` and existing native session flow. Server completion still refuses incomplete required sets. |
| 06 | Unify Performance and Digital Twin, tests, measurements, history, body, photos | Implemented on web and canonicalized | `/performance` is the canonical hub. `/athlete` redirects to it. Tests, measurements, timeline, records and body evidence are shown together. |
| 07 | BD Score 0–100, missing data separate from poor performance, preliminary label, transparent dimensions, no unsupported projection/demo data | Implemented with release decision documented | `lib/score-view.ts`, `app/api/digital-twin/route.ts`, web Performance page and mobile Digital Twin. Projection is withheld by default because the brief defines no numeric sufficiency threshold or approved projection policy. It can only be enabled by an explicit release setting after owner approval. Each web dimension has a clickable explanation tied to existing scoring data sources. |
| 08 | Recovery center with health data, routines, nutrition/fluid goals, check-in, no single readiness algorithm | Implemented | `app/recovery/page.tsx`, `app/api/recovery/route.ts`, mobile Recovery tab. Missing values remain `—`. |
| 09 | Resolve Training Context into Performance goal, Training match/travel, Today daily goals, Training program | Authenticated browser checks passed | `/training/context` is the canonical editor for goals, dates, match day, travel mode and daily targets. `/context` remains a redirect for old links. Existing `contextualWorkout` adjusts match/travel sessions where supported. |
| 10 | Guided progress photos, front/side/back, date comparison and interval, protected archive, coach visibility choice, only Performance → Body | Authenticated media checks passed on isolated data | Mobile silhouette capture and perspective selector, canonical web route `/performance/body/photos`, protected media, coach visibility choice, and free two-date before/after selector with interval. The legacy photo route redirects to the canonical Performance → Body location. |
| 11 | Coach hub with messages, session-linked feedback, appointments and video calls | Authenticated browser checks passed | Coach services cards and canonical `/coach/events` appointment/video-call page are backed by existing event APIs. `VideoFeedback.workoutId` links feedback to completed sessions through journey submission and admin API. The coach inbox lets a trainer select a completed unit when saving feedback. |
| 12 | Simplify Profile and move functions to the correct areas | Authenticated browser checks passed | `/profile` is a compact identity, membership and settings hub. Web and native legacy profile surfaces no longer expose context, routines, health overview, appointments or community as a second profile location. Recovery, Coach and Training links remain in their primary areas. |
| 13 | Unified design system, spacing, typography, cards, buttons, touch targets, terminology | Implemented in source; screenshot comparison pending | Product CSS and native styles use the specified dark/neon system, consistent card/button states, focus states, 20px web margins and mobile touch sizing. Language coverage now validates 1,350 fixed web labels and 427 native copy literals. |
| 14 | Remove duplicate locations and define one primary location | Implemented in source; route audit passes | Performance, Training context, Coach events and guided photos each have one canonical route. Legacy web routes redirect, the old native profile route redirects to `/profile`, and `scripts/check-navigation.mjs` verifies these mappings. |
| 15 | Target architecture mapping | Implemented in source; route checks pass | Web and native routes map to Heute, Training, Performance, Recovery and Coach. Profile remains an upper-right/global action. Canonical route mappings are checked by the navigation audit. |
| 16 | Resolve technical observations from screenshots | Implemented in source; production verification pending | Score projection/data quality, old next-workout selection, date labels, missing-data states, media visibility, daily-check routing, offline paths and migration safety were addressed. Message delivery and offline replay passed on an isolated server. Physical health-device synchronization is unverified. |
| 17 | Four-priority roadmap | Implemented in source; release gates pending | Priorities 1 and 2 are covered by the navigation, score, offline, weekly-training and autosave work. Priority 3 is covered by the unified design and copy checks. Priority 4 extensions are implemented where existing backend support exists. |
| 18 | Position as Athlete Performance System, BD Score as the heart | Implemented in source; live release evidence pending | Today, Training, Performance, Recovery and Coach form the primary product structure, with BD Score and its data quality state at the center of Performance. Production and store evidence remain pending protected release gates. |

## Completed in the current checkpoint

- Restored the existing entitlement boundary on the canonical Performance page. FREE users see the current total BD Score and one upgrade link, while component scores and their explanations remain available only when `score_details` is enabled.

- Added explicit score quality model and preliminary/missing labels.
- Disabled Digital Twin projection without comparable history and sufficient data.
- Added canonical Performance hub and redirected the legacy `/athlete` Digital Twin page.
- Reorganized web and native navigation and added Profile access in the upper-right/top mast.
- Added Recovery API/page/tab with real data only and explicit missing-data states.
- Added program/week hero and grouped week plan, plus match/travel context editing.
- Reworked web active workout session with elapsed time, progress, checkmark completion, autosave, offline queue flushing, rest timer and unfinished-set confirmation.
- Added personal-record extraction from completed SetLogs and web/native presentation.
- Added guided progress-photo capture with silhouette, perspective, coach visibility and date-selectable before/after comparison.
- Added `MediaAsset.coachVisible`, `MediaAsset.captureOrientation`, access enforcement and visibility PATCH endpoint.
- Added `VideoFeedback.workoutId`, completed-workout validation and Coach presentation of linked session feedback.
- Added completed-workout selection in the coach inbox feedback editor and protected member guards for all new primary-area routes.
- Added web Coach events/video-call hub backed by existing event APIs.
- Added native Recovery route and updated native layout contract to the five primary tabs.
- Added clickable BD Score dimension explanations and consolidated the native Today daily check into the daily-goals block.
- Added canonical daily-check route and corrected all general Today/Recovery links away from the weekly Coach check.
- Added native program/week grouping with active-program and current-week context in Training.
- Consolidated legacy Performance, context, events, guided-photo and native profile routes behind canonical locations.
- Added a non-destructive schema preflight to the protected migrator before `prisma db push`.
- Added route-audit assertions for legacy redirects and completed fixed-copy catalog coverage for the new surfaces.

## Verification completed

- Web `DATABASE_URL=postgresql://user:pass@localhost:5432/bedifferent npm run check` passed.
- Remote Step 11 browser acceptance passed after verifying the FREE component-score boundary and the single PRO upgrade CTA.
- Web production `DATABASE_URL=postgresql://user:pass@localhost:5432/bedifferent npm run build` passed with existing autoprefixer warnings only.
- Mobile `npm run typecheck` passed.
- Mobile `npm run check:layout` passed.
- Mobile `npm run check:journeys` passed.
- Mobile `npm run check:audio` passed.
- `node scripts/check-navigation.mjs` passed with 74 guarded web pages, canonical legacy redirects and the native main navigation.
- `node scripts/check-visible-copy.mjs` passed for 246 surface files.
- `node scripts/test-languages.mjs` passed with 3,321 catalog entries, 425 native literals and 1,351 fixed web labels.
- `node scripts/test-feature-contracts.mjs` passed all 20 feature and Terra contract assertions.
- `node scripts/test-media-ranges.mjs`, `test-workout-regressions.mjs`, `test-native-outbox.mjs` and `test-health-values.mjs` passed.
- `node scripts/test-step15-release-request.mjs` passed the protected release contract.
- `git diff --check` passed.

## PR #55 · Release continuation, 29 December 2026

- Resumed at `c1b1ffc7f7a2d1715536f96543fcb0081663fff3`. [Release Acceptance 52503559086](https://github.com/hsdarestani/aymantraining/actions/runs/52503559086) expected a sign-out control on the retired ATHLET screen. [5b26fa9](https://github.com/hsdarestani/aymantraining/commit/5b26fa98fd343dc775b5e64fdd9330b417b68cac) keeps its redirect to Profile, hides its tab and exercises the real shared signOut and session modules with controlled device/network adapters. Verified token revocation, duplicate taps, offline cleanup, credential removal, stack reset and return to login. [Release Acceptance 52520957022 passed](https://github.com/hsdarestani/aymantraining/actions/runs/52520957022).
- [Native Store Candidates 52503559130](https://github.com/hsdarestani/aymantraining/actions/runs/52503559130) ran on macOS 15 and produced the iOS simulator archive. Android failed in `:app:packageDebug` before emulator smoke. The new candidate labels use Expo metadata and Gradle includes stack traces and bounded parallelism. Both store targets are 1.3.12 (33), request revision 24, following live 1.3.11 (32). The existing main-only Publisher trigger requires exact-source checks and matching web deployment.
- Verified release contract with `node scripts/test-step15-release-request.mjs --enabled`, Expo public config, mobile TypeScript and layout, language checks, navigation, presenter and production Next build. No score projection policy is set. Both forecast and projected pillar values remain withheld.
- Rehearsed the production baseline schema from `01508ef` on PostgreSQL 17 with existing media and feedback. The diff adds only MediaAsset.captureOrientation, coachVisible (false by default), VideoFeedback.workoutId and its nullable FK. Preflight passed. No drift remained and old media stayed private with previous feedback intact.

## Authenticated evidence on disposable data

- `scripts/accept-be-different.mjs` requires a seeded, isolated PostgreSQL database named `bedifferent_test`, the production build on loopback and Playwright Chromium. APP_URL, DATABASE_URL, optional CHROMIUM_PATH and BD_SCREENSHOTS select the local targets. The script refuses remote targets and creates only synthetic fixtures. Use a fresh scratch database for repeat runs.
- Six screens at 320, 360, 375, 390, 430 and 1280 px passed authenticated checks, including upper-right Profile, all five canonical navigation links, five legacy redirects and no viewport overflow or browser exceptions. Captures cover 320, 390 and 1280 px plus a workout and appointments. Week 2 excludes next week, chart reads 58 → 73 (+15), seven dimensions expand, and Coach shows the session note.
- Verified autosave, rest timer, second set saved offline then synchronized after reconnect (111 ms observed in this run), first-use duration and workout completion. Verified mobile bearer auth, coach reply, message retry deduplication, video feedback association, event registration, private media denial/grant/revocation, missing score data, device-token deactivation and post-logout HTTP 401. Only synthetic image and video metadata were used. This does not certify playback, physical sensors or a signed native binary.

## Candidate verification and screenshot corrections

- At [2b4ea1f](https://github.com/hsdarestani/aymantraining/commit/2b4ea1ffabca3119419e94a68061647970294036), all 15 active PR checks other than Native Store Candidates passed, including [Release Acceptance 52523532163](https://github.com/hsdarestani/aymantraining/actions/runs/52523532163). The two legacy review workflows skip this branch by design.
- 27 authenticated Chromium captures of synthetic accounts cover the main routes, messages, appointments, training context, sets, score, photos and archive. The initial completed-set screenshot exposed a narrow-screen rule hiding the RPE field. Two-column set forms now include RPE. At 320 and 390 px the field is visible. Entering 7 updated the first set, reconnect replayed the second in 121 ms, and reopening the completed session still showed 7. The targeted workout regression suite and new production build passed.
- Rehearsed the shared-host package and verification procedure on loopback. The exact reviewed migration was applied to PostgreSQL 17 with existing media and feedback. The packaged Prisma CLI found zero drift. A synthetic admin passed both viewport sweeps, five redirect checks, mobile authentication, scoreboard policy and session invalidation. Production has not yet been switched.
- [Isolated native review](https://github.com/hsdarestani/aymantraining/actions/runs/52525179913) uses the current Expo JavaScript on prior debug shells with matching dependencies, disposable PostgreSQL, actual login and SecureStore. Only the CI copy is instrumented for form entry, navigation and screenshots. Push notifications are disabled in that copy. The test scripts live on `qa/bedifferent-1312-authenticated`, outside the store distribution source.
- [Publisher and store preflight 52525652399](https://github.com/hsdarestani/publisher/actions/runs/52525652399) verified build 33 was unused. Apple had 1.3.11 ready for sale and build 32 valid. Play production had completed code 32. Publisher release 93 had succeeded on both builds and submissions. No store change was made during this preflight.
- [Native candidate 52523532852](https://github.com/hsdarestani/aymantraining/actions/runs/52523532852) built Android 1.3.12 (33) successfully and passed all 10 cold starts. [iOS job 162498888877](https://github.com/hsdarestani/aymantraining/actions/runs/52523532852/job/162498888877) was never assigned a runner. GitHub cancelled it after 15 minutes and its annotations explicitly cited hosted macOS ARM64 capacity. Both required native simulator workflows now use the same macos-26-intel pool used successfully by [Publisher](https://github.com/hsdarestani/publisher/actions/runs/52511075174). All build, companion, Keychain and signing checks remain in place.
- An authenticated emulator capture showed the Performance tab wrapping mid-word. The tab now fits its width on one line. The first isolated run also exposed missing fixture data when the app synchronized membership. An isolated active grant survives refresh and keeps the synthetic score accessible. The service and production entitlement logic are unchanged.

## Outstanding release gates

- Original 26-page PDF received and text checked. SHA-256 `e7531f5c87da927022ed534194ae53476831efb0fb54895f6a04f67babdb6f3c`. Compare its reference layouts and 12 prior screenshots to the authenticated captures. Page 22 describes the layouts as illustrative.
- Verify current candidates, authenticated native flows and main checks. Apply only the reviewed additive delta with a private backup through the shared-host release path. Verify the exact live SHA, protected endpoints and authenticated behavior before recording Publisher jobs and store outcomes.
- Preserve the existing environment with BD_SCORE_PROJECTION_POLICY unset pending explicit policy approval.

## 1.3.12 (33) · PDF and simulator review, 29 December 2026

- Matched the PDF digest above, rendered all 26 pages and compared the six authenticated screens from [Android QA](https://github.com/hsdarestani/aymantraining/actions/runs/52529244925/job/162518142421) (artifact 18147258458) with sections 02–04, 06–08, 11–15 and the pre-change appendix. Five tabs, upper-right profile, week grouping, score quality, missing readings, linked feedback and settings are visible. Today lacked the score called for on pp. 4–5. It now links the same dashboard total as Performance, with missing and preliminary states. Replaced the obsolete Fortschritt masthead. No new score calculation, forecast or component access. This comparison does not certify unseen workout, photo or video interactions.
- [PR Android](https://github.com/hsdarestani/aymantraining/actions/runs/52529128545/job/162517861731) passed at 51cb5be, artifact 18148971799. Its [iOS sibling](https://github.com/hsdarestani/aymantraining/actions/runs/52529128545/job/162517862491) was cancelled without steps. [Xcode 26 Intel](https://github.com/hsdarestani/aymantraining/actions/runs/52526419370/job/162508536635) failed compiling fmt. Use macOS 15 Intel with Xcode 16.4 for both simulator gates. UI changes require fresh candidate checks.
- [Authenticated iOS](https://github.com/hsdarestani/aymantraining/actions/runs/52529244925/job/162518141909) failed before JS/login on all three launches (FBProcessExit 64, POSIX 162). Inspected ZIP 18139723336. Info.plist says 1.3.11 (32) despite its historic filename. It has both architectures and a manually signed launcher. Use Xcode's simulated entitlements as in native-review.yml, keep deep signature and Keychain checks and require runtime SecureStore acceptance. No Publisher distribution signing changed. Pending rerun.

## Ashkan completion follow-up · 2026-12-30

- Branch `feature/ashkan-final-parity`, base production `384070cd6d90cb961bd1c18eb59841b41fd744b5`; 1.3.12 (33) / Publisher release 100 remains unchanged. No deployment, store upload, or real account mutations authorized.
- Independent PDF audit (26 pages): 57 deduplicated acceptance items, 18 with related test evidence, 17 source-only/insufficient test evidence, 22 partial. This is a conservative audit grouping, not a formal owner-approved scoring method.
- Work package A (PDF pp. 6, 8–9, 20): native workout checkmark and blur autosave; previous sets displayed independently; RPE guidance and optional/clearable values; bodyweight label; elapsed timer; timed set input; explicit incomplete-set completion guard. Server retains required-set validation. Native workout list and detail cache scoped by authenticated owner; network/timeout/5xx fallback only, no fallback on 4xx; pending edits recovered from outbox. FIFO stops on first replay error to prevent newer edits overtaking earlier edits. Native UI/runtime behavior still requires authenticated simulator/device tests; offline completion itself remains online-only. No real wearable/physical testing.
- Local verified: `node scripts/test-ashkan-native-workout.mjs`, `node scripts/test-native-outbox.mjs`, `node scripts/test-workout-regressions.mjs`, `node scripts/test-languages.mjs`, mobile `typecheck`, `check:layout`, `check:journeys`, `check:audio`. Tests use synthetic/mocked data; full acceptance pending.
- Remaining next: Digital Twin missing-data chart and explanations, native photo dates/perspective/visibility, information architecture, Today true daily status, remaining technical/design acceptance. Keep PR draft until substantive and authenticated acceptance complete.

- Work package B (PDF pp. 10–11, 14): native radar renders only finite measured points, distinguishes a real zero from unknown, leaves incomplete polygons open, and opens interactive explanations for all seven dimensions. Shared web/API pillar guidance documents the actual formula sources and next steps; target and score change labels use points. Projection policy and PRO gating unchanged. Native photo comparison now supports distinct arbitrary dates, day interval, matching known capture perspectives, accessible slider adjustment and per-photo coach visibility/revocation. Web comparison rejects mixed or unknown perspectives and the archive includes authenticated owner visibility controls. Legacy photos with unknown perspective remain in archive but are not presumed to be front photos. Local `test-ashkan-twin-photos.mjs`, copy/catalog checks, feature contracts, native typecheck/layout/journey checks and web schema/TypeScript passed; actual camera, slider interaction and mobile store binary acceptance still pending.

- Work package C (PDF pp. 4–7, 10): dedicated Performance goal, Training planning and Today daily-goal routes on web and native; each editor submits only its own fields, existing travel expiry is not extended by an unrelated save, and native invalid/rolled-over dates are rejected. Web Today selects an actual unfinished local-day workout (including an unscheduled workout started today); neither a stale session nor tomorrow's booking becomes today's primary action. Future bookings are separately labelled. Native day strip includes unscheduled started sessions and prioritizes ongoing unfinished ones, with server-calculated local match date and distinct non-today empty-state copy. Daily check remains separately accessible. Automated local-day test, web schema and TypeScript, mobile TypeScript/layout/route checks, copy and language checks pass. Runtime/device checks remain outstanding. Active recovery completion and broader authenticated PDF acceptance remain open.

- Work package D (PDF pp. 4–5, 12–13): Today now displays the actual configured score target and count of three daily goals, including real daily active-recovery self-report. Athlete can mark/undo it on Recovery, and both Today clients reflect the same owner/day record. This intentionally does **not** create coach-approved rest days, award streaks, or change the BD Score. Authenticated POST accepts only today's local date and a boolean, rejects stale dates/foreign-owner payloads; composite primary key prevents duplicate completion. Web also uses same-day manual steps when wearable steps are absent. Added recovery completion to privacy export; account removal cascades. New additive schema table is not on production. Static schema-to-schema diff contains only CREATE TABLE and its FK (no destructive operations). Local recovery API mock, Today regression, web Prisma/TypeScript, native TypeScript/layout/route, navigation and language/copy checks passed. Added authenticated API/browser mark/undo/owner isolation checks and a PR-only workflow with disposable PostgreSQL 17 migration rehearsal and synthetic Playwright evidence (pending runtime outcome). Publication, current build number and main remain untouched.
