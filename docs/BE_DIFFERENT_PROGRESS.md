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

### Isolated review of 8b3df0f

- [Build 33 PR checks](https://github.com/hsdarestani/aymantraining/actions/runs/52550731782). Rerunning the authenticated screens because Today and Performance changed. Reusing Android shell 18145193989 and [Xcode-signed simulator 17877224505](https://github.com/hsdarestani/aymantraining/actions/runs/51846295170/job/160325128863). Verified the latter contains __TEXT,__entitlements and the correct application identifier, unlike 18139723336. The fixture checks unchanged native dependencies, embeds the reviewed JS and exercises login, SecureStore and logout. The simulator shell has no distribution status.

### Release checkpoints · 15:24 UTC

- PR head [8b3df0f](https://github.com/hsdarestani/aymantraining/commit/8b3df0f5efb08a8af0e0513245bac510b23d1ffb). All 15 other active PR workflows passed, including [Release Acceptance](https://github.com/hsdarestani/aymantraining/actions/runs/52550732238). [Native candidates](https://github.com/hsdarestani/aymantraining/actions/runs/52550731782) pending. Two legacy branch-only reviews skipped.
- [Android authenticated QA](https://github.com/hsdarestani/aymantraining/actions/runs/52550953328/job/162592852484) passed on [1afab49](https://github.com/hsdarestani/aymantraining/commit/1afab49197bb9123c8d0f785d2f261806602156a). Downloaded artifact 18158215485 and matched SHA-256 350c768d305e01ebc2c9d2c1d58b2b19ebdba6383b24ac872753d505b36b6438. Reviewed updated six screens against the PDF. Today and Performance both show a preliminary 73/100, masthead matches tab, all five labels fit. Auth, profile, duplicate sign-out and revoked bearer passed. iOS still pending.
- [Shared host PR 106](https://github.com/hsdarestani/a_esthetic/pull/106) at ba654224c5a58445181b6e9ca999e4abb680a898 pins PR #55, authenticated QA and nine main gates. It rehearses the pinned additive schema delta and checks private backups, drift, isolated loopback and live FREE/PRO demo sessions. [Host PR check](https://github.com/hsdarestani/a_esthetic/actions/runs/52551575502) passed. This is a draft, no switch or production migration yet.

### iOS infrastructure follow-up

- The newly supplied 26-page PDF is byte-identical to the reviewed copy. No brief changes.
- [Intel iOS QA 162592851575](https://github.com/hsdarestani/aymantraining/actions/runs/52550953328/job/162592851575) was compiling PostgreSQL dependencies from source (icu4c, OpenSSL and CMake in the Homebrew dependency chain), before native launch. Return isolated QA only to the macos-15 ARM image used for the previous 17.12 bottle. Keep the Xcode-signed universal shell and verify Android job 162592852484 against the same code. Native candidate builds remain unchanged and running.

### Build 33 artifact and iOS runner recovery

- [Build 33 Android job](https://github.com/hsdarestani/aymantraining/actions/runs/52550731782/job/162592066378) passed 10/10 cold starts, artifact 18158093878. Debug APK only. [ARM QA](https://github.com/hsdarestani/aymantraining/actions/runs/52552676622/job/162598845971) cancelled without a runner after 15 min. The Android evidence check passed.
- Intel was still building the DB after 24 min. Use the SHA-512 pinned, locally inspected PostgreSQL 17.12 Intel archive on the disposable runner only. Preserve the same fixture, login, score, Keychain and revocation tests. Keep store candidates untouched.

### Authenticated iOS accepted · 16:36 UTC

- [QA 8c03ee4](https://github.com/hsdarestani/aymantraining/commit/8c03ee4fef25a2e8bdb6b8f6e4de20f3984dbd6f), [run 52555720194 attempt 2](https://github.com/hsdarestani/aymantraining/actions/runs/52555720194/attempts/2) passed both jobs. [iOS 162619754046](https://github.com/hsdarestani/aymantraining/actions/runs/52555720194/job/162619754046) passed real login, SecureStore identity and bearer verification, score 73 without projection, five tabs, Profile, duplicate logout, local token removal and HTTP 401 on reuse. [Android evidence](https://github.com/hsdarestani/aymantraining/actions/runs/52555720194/job/162619757632) confirmed the same product code as job 162592852484. The superseded Homebrew job was cancelled while compiling CMake. No Android emulator rerun for iOS-only infrastructure changes.
- Downloaded and verified seven iOS captures from artifact 18161658356, SHA-256 4a9827ab52a56ea938ebb97f68a563f5d13a8cd4c679bd6456efba4ff996c0fd. Compared sections 02–04, 06–08, 11–15 to both updated native sets. The preliminary score, Performance title, grouped week, missing Recovery readings, feedback association and compact Profile are visible. Synthetic credentials are prefilled only in the instrumented QA copy. No signed IPA, real sensors or video playback certified.
- [Shared host release 106](https://github.com/hsdarestani/a_esthetic/pull/106) now pins this passing QA run at 6a3f99c0334f2f07111a74b7655eabb71be09d4d. [Host PR check](https://github.com/hsdarestani/a_esthetic/actions/runs/52556293947) passed. [Build 33 iOS candidate](https://github.com/hsdarestani/aymantraining/actions/runs/52550731782/job/162592065306) still compiling. PR #55 head unchanged. No production rollout or store trigger yet.

### PR 55 merged · 16:39 UTC

- All 16 applicable workflows passed on 8b3df0f. [iOS simulator candidate](https://github.com/hsdarestani/aymantraining/actions/runs/52550731782/job/162592065306) artifact 18162413536, SHA-256 c34e9a1d3578afe6bd52cb8bf7e53a17f0d964fe2309eeb7e5705941c0b09b67. Independently verified Info.plist com.smarbiz.bedifferent, 1.3.12 (33), iOS simulator 18.5, widget, Watch and watch widget. [Android debug candidate](https://github.com/hsdarestani/aymantraining/actions/runs/52550731782/job/162592066378) 18158093878. These are CI artifacts only.
- [Merge 384070c](https://github.com/hsdarestani/aymantraining/commit/384070cd6d90cb961bd1c18eb59841b41fd744b5) confirmed. Reviewed tree and main both 9e718a9b3c12354b1925f4ce0e379e9b18ee3d15. The nine exact main gates are running, including [Native App Check](https://github.com/hsdarestani/aymantraining/actions/runs/52565902390), [candidates](https://github.com/hsdarestani/aymantraining/actions/runs/52565902455) and [Product Quality](https://github.com/hsdarestani/aymantraining/actions/runs/52565902592). [Publisher 52565902377](https://github.com/hsdarestani/aymantraining/actions/runs/52565902377) waits on CI and the exact live web SHA. [Host PR 106](https://github.com/hsdarestani/a_esthetic/pull/106) pins QA 52555720194 and the merged tree.

### Verify Publisher failure and active main retry

Publisher 52565902377 job 162644960512 stopped at 16:57:40 UTC on Native App Check failure for 384070c. Run 52565902390 already has fresh jobs, typecheck and wearos passed, ios-companions 162662373778 compiling. Candidate 52565902455 Android passed, iOS 162644961409 running. Seven other main workflows passed. Retrieve first attempt before deciding on a fix. No new deploy or store action.

### Isolate Native App Check attempt 1 failure

[Job 162644960630](https://github.com/hsdarestani/aymantraining/actions/runs/52565902390/job/162644960630) failed at 16:56:51 UTC linking watch.debug.dylib for Debug-watchsimulator x86_64. Xcode 16.4 reported `watch_dependency_info.dat: empty operand` in generated DerivedData. Attempt 2 on 384070cd6d90cb961bd1c18eb59841b41fd744b5 is already rebuilding with fresh DerivedData on a separate runner. Keep all companion checks. Publisher attempt 1 never reached the queue step.

### Verify linker collision and host pins before rollout

The two x86_64 clang link commands for watch.debug.dylib and __preview.dylib both write the same watch_dependency_info.dat. This is consistent with a concurrent write. Attempt 2 is past the original failure time and still compiling. Host PR 106 remains open and clean at 6a3f99c0334f2f07111a74b7655eabb71be09d4d, only .github/workflows/bedifferent-1.3.12-b33-release.yml changed. Host django 52556293947 and QA 52555720194 passed with the pinned SHAs. Main tree matches 9e718a9b3c12354b1925f4ce0e379e9b18ee3d15. The workflow checks backup, schema, authenticated sessions and sibling services, still pending execution. Wait for both remaining main gates before merge.

### Main native candidates passed on 384070c

Run 52565902455 succeeded for both platforms. Unexpired iOS simulator artifact 18172025197 and Android debug APK with smoke artifact 18163968925 are verification builds only. Eight of nine main gates passed. Native App Check attempt 2 still running.

### Native App Check recovered, all nine required gates green

Run 52565902390 attempt 2 succeeded at 18:23:50 UTC including iOS job 162662373778. The clean retry resolved the generated file error without changing app code, build settings or release gates. Verified all nine mandatory push checks plus Android cold-start smoke succeeded on unchanged main 384070c. Host #106 still clean at reviewed head. Publisher remains failed pending production verification.

### Merge reviewed host PR 106

Host merge f4306eda32ceb2e8a58cd50a194b91a1fac5a1f5 accepted with expected head SHA enforced. Monitor [production workflow](https://github.com/hsdarestani/a_esthetic/actions/runs/52585292739). Merge alone does not establish live deployment.

### Production source gate passed

Host job 162712482524 independently verified PR 55, authenticated QA, main tree and required exact-commit CI. Host build 162712618467 queued for rehearsal and packaging.

### Production package and migration rehearsal passed

Host build job 162712618467 passed. Production job 162714437965 started. Verify private backup and live checks from actual deploy logs before triggering Publisher.

### Production verified on 384070cd6d90cb961bd1c18eb59841b41fd744b5

Host 52585292739 completed successfully at 18:29:05 UTC. [Deploy job](https://github.com/hsdarestani/a_esthetic/actions/runs/52585292739/job/162714437965) logged BD33_PRIVATE_BACKUP_VERIFIED (private DB dump, environment and media), three ALTER TABLE statements, BD33_SCHEMA_VERIFIED (zero drift), FREE and PRO web/API, score policy and temporary session cleanup on canary and live. Anonymous admin page passed login redirect guard. Exact published SHA, HTTPS readiness, protected API 401s and both sibling services passed. BD_B33_PRODUCTION_VERIFIED=YES. Resume Publisher 52565902377 failed trigger only.

### Publisher release 100 accepted for 1.3.12 (33)

[Trigger attempt 2 job 162715281809](https://github.com/hsdarestani/aymantraining/actions/runs/52565902377/job/162715281809) passed exact main and live web gates. HTTP 200, be-different, iOS job 1924 and Android job 1925 queued, skipped none. Do not retrigger. Use publisher read-only check 52525652399 for independent store verification.

### Verify Publisher source and worker IDs

Read-only Publisher check 52525652399 job 162715862588 confirmed release 100 production track and source_commit 384070cd6d90cb961bd1c18eb59841b41fd744b5. Android Cloud Linux 52586142496 job 162715448187, iOS Cloud Mac 52586139033 job 162715437652. Both builds initially queued, no submissions. Apple latest valid 32, Play query deferred during active work.

### Release 100 — Google Play 33 confirmed, iOS recovery queued

Publisher 52525652399 job 162728413386 verified source 384070cd6d90cb961bd1c18eb59841b41fd744b5, 1.3.12 (33). Android 52586142496 job 162715448187 checked out that SHA, jarsigner verified, 34/34 chunks. No GitHub artifact. Publisher build 185, job 1925, submit_google 1928 succeeded, submission 129 in_review at 18:47:03 UTC (external ID empty). Google Play production completed ["33"], approval/public install not separately verified. No resubmission.
 
Publisher f4de35a5b77ef67f53df88b944aca1b90dd525d8 run 52590263112 job 162729633020 read all 69,784,685 bytes and ZIP CRC, SHA256 aa7c82999a3e3954018c21bfc982625d06ee355f776b04483816af1837bc3147 matched stored checksum, certificate SHA256 4a4ee24e2d32213ab1f5b1c01e3b581adbc40c30dcc407463fd311c2d07d03e8. iOS 52586139033 job 162715437652 cancelled without steps/log, Publisher 1924 failed exit 1, build 184 empty. Apple latest 32. Mac 52587466031 cancelled, 52588363996 queued. Guarded retry 1929 on same build/release dispatched 52590318398, no new release. 8c63a7f7cdef9ff8d068ab7806124132147cbd4e converted recovery to read-only diagnostics. No website or app changes.

### BE DIFFERENT Mac signing adapter and Android manifest verified

Read-only 52590415806 job 162730157798 decoded the AAB protobuf package com.smarbiz.bedifferent, versionName 1.3.12 and versionCode 33. Publisher 1924 failed because the shared adapter demanded XcodeGen project.yml. Mac workflow 41e90a38604f32d5a82debafe401650136ebb1e1 selects only the compatible manual signing adapter from 461dfffd8c6123bdef93c59debc9cce574d4151c (verified difference limited to XcodeGen), macos-26-intel and strict codesign verification before altool. 52590318398 cancelled while pending, 52590626030 pending behind 52588363996. Publisher 1929 remains the only retry. Monitor workflow_dispatch on Publisher main if queue recovery supersedes the pending run.


### Final store recovery continuation · 29 December 2026 · 19:20 UTC

- Re-read this checkpoint and inspected Publisher release 100, current workflow runs, job records, release artifacts and the exact Publisher source. No duplicate release or new store submission was created.
- Android is already delivered through Publisher: release 100 / source `384070cd6d90cb961bd1c18eb59841b41fd744b5`; Android Publisher job 1925 built Publisher artifact 185; `submit_google` job 1928 succeeded. Google Play submission 129 is recorded as `in_review`; production track has version code 33. The AAB was independently read from Publisher storage (69,784,685 bytes), ZIP CRC passed, SHA-256 `aa7c82999a3e3954018c21bfc982625d06ee355f776b04483816af1837bc3147` matched Publisher's stored checksum, package `com.smarbiz.bedifferent`, versionName `1.3.12`, versionCode `33`, signing certificate SHA-256 `4a4ee24e2d32213ab1f5b1c01e3b581adbc40c30dcc407463fd311c2d07d03e8`. No Android rebuild or resubmission is needed.
- The first iOS Publisher job 1924 failed because the shared macOS adapter required an XcodeGen `project.yml` that this app does not use: `XcodeGen project.yml with all signing targets was not found.` This is a Publisher adapter/workflow incompatibility, not an app source or certificate failure.
- The smallest app-specific correction is committed in Publisher as `41e90a38604f32d5a82debafe401650136ebb1e1`. Only `.github/workflows/be-different-cloud-macos.yml` is committed as changed. It uses `macos-26-intel`, checks out the compatible manual-signing adapter from Publisher commit `461dfffd8c6123bdef93c59debc9cce574d4151c` into an isolated `compatible/` directory, copies that adapter over the runtime agent only for this workflow, and retains the current altool upload client with a pre-upload IPA signature/identity validation step. No global Publisher agent behavior or BE DIFFERENT app source changed.
- Recovery workflow: [Publisher run 52590626030](https://github.com/hsdarestani/publisher/actions/runs/52590626030), job `162733988491`. It claimed the existing Publisher iOS job `1929` / build `184` within release 100; it did not create another release. Steps 1–8 completed successfully. Step 9, “Build and deliver BE DIFFERENT iOS”, is still running.
- The job log confirms Xcode 26.6 is compiling the Release-iphoneos Pods and using the existing Apple Distribution identity for codesigning; no XcodeGen lookup error has occurred. The workflow's strict `codesign --verify --deep --strict` and IPA bundle/version checks run before altool upload. At this checkpoint there is not yet a verified IPA, Apple upload, App Store Connect build ID or submission.
- Diagnostic run [52591552144](https://github.com/hsdarestani/publisher/actions/runs/52591552144) confirmed release 100 remains on the exact source SHA and that Android submission 129 is `in_review`. It retired only the old queued macOS run `52588363996`; it did not cancel the active recovery run 52590626030.
- Next action: continue monitoring job 162733988491; if it succeeds, independently verify the signed IPA identity, SHA-256, certificate/profile and Publisher build record, then verify App Store Connect upload processing/submission state. If it fails, inspect the precise failure and retry only the same release 100 iOS job after correcting the app-specific workflow. Do not retrigger Android, create a new Publisher release, redeploy production, or alter app code.


### iOS pipeline contract confirmed · 29 December 2026 · 19:22 UTC

- Read Publisher `agents/runner.py`, the dedicated Cloud Mac adapter, `apps/publisher/agent_completion.py`, `apps/publisher/tasks.py` and Apple Store integration. The native IPA build and App Store delivery/review are separate Publisher jobs.
- Existing release request has `auto_submit: true`, exact app identifier `com.smarbiz.bedifferent`, version `1.3.12`, build `33`, source branch `main`, and request revision 24. The app's `mobile/app.json` independently confirms bundle ID, version, build and Apple Team ID `884MVA2MD5`; `mobile/app.config.ts` injects the Publisher version/build into Expo configuration.
- Expected existing flow: build job 1929 (build record 184) completes and transfers the signed IPA to Publisher; Publisher then queues `upload_apple` for the same build. The dedicated Cloud Mac workflow has `PUBLISHER_MAX_JOBS=2`, so its agent can claim the upload job in the same run. The upload agent downloads the Publisher artifact, runs the added deep/strict codesign and identity checks, uploads with `xcrun altool`, and waits for Apple's processing state to become `VALID`.
- On successful `upload_apple`, existing Publisher completion logic automatically queues `submit_apple` because `auto_submit=true`. That backend job applies the configured App Store metadata/compliance, attaches the processed build to version 1.3.12, reuses/creates the appropriate review submission idempotently, and records the Apple submission ID/state. Therefore final iOS completion requires both the macOS upload job and the subsequent Apple review-submission job to succeed.
- No changes were made to Publisher application logic or Apple account/signing configuration. The active iOS build remains run 52590626030 / job 162733988491; last inspected logs (19:21 UTC) were still compiling Release-iphoneos Pods and signing framework targets with the existing Apple Distribution identity. No IPA/upload/review submission is yet confirmed.


### iOS build progress · exact source and signing evidence · 29 December 2026 · 19:28 UTC

- Active Publisher run 52590626030 / GitHub job 162733988491 has claimed Publisher job 1929, build record 184, for release 100. Its agent explicitly fetched and checked out app commit `384070cd6d90cb961bd1c18eb59841b41fd744b5`.
- The build command is a real Release archive: Xcode 26.6, workspace `BEDIFFERENT.xcworkspace`, scheme `BEDIFFERENT`, destination `generic/platform=iOS`, archive `mobile/ios/build/BE-DIFFERENT.xcarchive`, team `884MVA2MD5`, manual Apple Distribution signing.
- Logs show Apple Distribution identity `A+ Solution GmbH (884MVA2MD5)` used successfully and the existing Store provisioning profiles selected for the iOS widget, Watch app and Watch widget targets. Native build has progressed beyond the previous XcodeGen failure into archive compilation/signing. Main app profile/signing and archive completion are still pending.
- The runner experienced intermittent log-delivery network errors (remote disconnect, Publisher hostname DNS resolution and one GitHub OIDC token endpoint timeout) between 19:13 and 19:23 UTC. The Xcode build continued and logs advanced through 19:27 UTC; no further network error was recorded after 19:23 at this check. Watch the final Publisher artifact chunk transfer/completion closely because it requires the same authenticated network path.
- At this check the iOS job is still `in_progress`; no signed IPA, artifact checksum, Apple upload, or App Store review submission is confirmed. Do not start another run while this one is active.


### iOS profile naming cross-check · 29 December 2026

- Cross-checked the observed `Native Store 63TW4TCZ2D` profile suffix against Publisher's dedicated `ensure_be_different_ios_signing_bundle` implementation. It is the prefix of the managed Apple Distribution certificate resource ID, not a conflicting Team ID.
- The special BE DIFFERENT signing function creates four certificate-scoped App Store profiles for `BEDIFFERENT`, `widget`, `watch`, and `watchwidget`; it enables HealthKit and Push Notifications on the main app bundle. This matches the targets and profile names appearing in the active build log. No signing credential/profile change is indicated.


### iOS native release script validated · 29 December 2026

- Verified the active Publisher job runs the exact app-owned command `bash mobile/scripts/build-ios.sh` after checking out source commit `384070cd6d90cb961bd1c18eb59841b41fd744b5`.
- Reviewed `mobile/scripts/build-ios.sh`: it explicitly sets `APPLE_PUSH_ENV=production`, maps `IOS_TEAM_ID` to `APPLE_TEAM_ID`, consumes the job-scoped `IOS_TARGET_PROFILES_JSON` to assign Manual Distribution signing per Xcode target, and writes App Store Connect ExportOptions using `IOS_BUNDLE_PROFILES_JSON`. It archives for `generic/platform=iOS`, exports the signed IPA, and fails if no IPA is produced.
- This confirms the manual adapter's environment variables are consumed by the app's native release script; the production APNs entitlement and per-target provisioning are not relying on the default development configuration. No app or signing change is needed.


### Fresh Publisher database verification · diagnostic attempt 2 · 29 December 2026 · 19:39 UTC

- Re-ran only the read-only `verify` job from diagnostic workflow run 52591552144 (attempt 2); new GitHub job `162758002543` completed its SSH inspection of the live Publisher database. The separate `retire-incompatible-run` job was not rerun.
- Fresh database result: release 100 `auto_submit=true`; iOS job 1929 is still `running` on build 184; Android build job 1925 and Google submission job 1928 remain `succeeded`; legacy iOS job 1924 remains failed solely for the known XcodeGen `project.yml` error.
- The fresh filtered iOS log contains one compiler warning from React renderer CSS (unused template parameter) and no fatal build error. Publisher still reports no successful iOS artifact at this point.
- Android verification remains unchanged: artifact 185, SHA-256 matches Publisher checksum, exact package/version/build, signing certificate fingerprint verified; Submission 129 is `in_review`.
- Active macOS workflow 52590626030 / GitHub job 162733988491 remains `in_progress`; its last Actions log snapshot is 19:34 UTC. Continue monitoring; do not start a duplicate iOS job while Publisher job 1929 is running.


### Publisher repository concurrency check · 29 December 2026 · 19:42 UTC

- Rechecked the latest 50 Publisher Actions runs and current `main`. There are no newer BE DIFFERENT runs or duplicate Release 100 jobs: the only active BE DIFFERENT run remains 52590626030; diagnostics run 52591552144 is complete.
- Publisher `main` advanced to `a82a813cc5382413d75a6c2d8525b8d0e26bef76` because a separate NūrScreen release 99 recovery task is active. The BE DIFFERENT workflow file on current main is unchanged in substance (blob `050dc8604ec50f5082ef5ad5803d1befda41993d`); the active run remains pinned to workflow commit `41e90a38604f32d5a82debafe401650136ebb1e1`.
- Several unrelated NūrScreen / other Publisher workflows are failing on those later commits. Do not modify, cancel, or otherwise interfere with those unrelated workflows. No new BE DIFFERENT build or store submission was initiated.


### Second fresh Publisher status check · 29 December 2026 · 19:46 UTC

- Re-ran only the read-only verification job again (diagnostic job `162762236712` in run 52591552144). It successfully connected to Publisher and confirms job 1929 / build 184 is still `running`, with no new fatal error in its stored logs.
- The same query independently revalidated Android build 185 and submission 129 as `in_review`; the AAB checksum, signing certificate and package/version/build remain exact.
- The GitHub macOS log snapshot has not advanced beyond 19:34 UTC (last observed action was Xcode `ScanDependencies` for `React-RCTAppDelegate-dummy.o`), while the Publisher job remains running at 19:46 UTC. No duplicate job was started and no cancellation was issued. Keep the existing 90-minute workflow timeout in force; if it fails/times out, inspect Publisher job 1929 and reuse release 100 rather than creating another release.


### iOS build resumed in log stream · 29 December 2026 · 19:47 UTC

- A fresh Actions log fetch advanced beyond the earlier 19:34 snapshot: at 19:46:49 UTC Xcode was compiling the native `RNSVGClipPath.mm` target. This confirms the build had continued; the previous apparent pause was a stale log snapshot, not evidence that the runner was hung.
- Publisher job 1929 / build 184 remains `running`; no fatal compiler or signing error is present in the latest observed output. Continue the existing run 52590626030; do not cancel or duplicate it.


### iOS native compilation advanced · fresh Publisher log at 19:51 UTC · 29 December 2026

- Re-ran the read-only Publisher verification job `162764905441` in diagnostic workflow 52591552144. It confirms existing iOS job 1929 / build 184 remains `running`.
- Publisher's persisted build log now contains warnings from React Native Reanimated (`REAScreensHelper.m`, incomplete implementation warnings), after the earlier RNSVG compilation. These are compiler warnings, not fatal errors. The previous GitHub Actions log snapshot was stale; Publisher's own job log shows newer compilation output.
- Android build 185 and submission 129 remain succeeded / `in_review`; exact artifact checksum, signing certificate and version identity still match.
- No IPA, App Store Connect upload, or Apple submission exists yet. Keep the existing run 52590626030 active and continue monitoring.


### iOS signing evidence and Swift build progress · 29 December 2026 · 19:51 UTC

- Latest GitHub Actions log for job 162733988491 has progressed through native Reanimated framework compilation/signing and into the large `ExpoModulesCore` Swift compilation batch. This is further progress beyond RNSVG.
- Xcode signed `RNReanimated.framework` with the existing temporary Publisher signing keychain and Apple Distribution certificate fingerprint (SHA-1) `8904F46466F7F292A81A6BD172F87D9DE59883EB`; the log shows `codesign` completing and the framework execution-policy registration succeeding.
- Publisher job 1929 / build 184 remains `running`. The current log has only non-fatal React Native warnings; archive, IPA export and artifact upload are not yet confirmed.


### iOS archive compile sequence continued · 29 December 2026 · 19:52 UTC

- Latest GitHub Actions output advanced through `react-native-nitro-modules` Swift compilation and into the large `ExpoModulesCore` Swift compilation batch. The Reanimated framework signing step completed using the existing distribution certificate/keychain.
- Current Publisher iOS job remains active; no fatal errors, archive completion, IPA, or Apple upload have been observed yet.


### Final Release 100 store delivery and independent verification · 29 December 2026 · 20:25 UTC

- Production application implementation and website remain unchanged. The production web deployment was already independently verified at `https://bedifferent.smarbiz.sbs` against application source `384070cd6d90cb961bd1c18eb59841b41fd744b5`. No redeployment, migration, or database change was performed during mobile release recovery.
- Publisher release 100 remains the single release for BE DIFFERENT 1.3.12 (33), source commit `384070cd6d90cb961bd1c18eb59841b41fd744b5`. No duplicate release was created.
- Android: Publisher build record 185 and build job 1925 succeeded; `submit_google` job 1928 succeeded. The signed AAB is 69,784,685 bytes, SHA-256 `aa7c82999a3e3954018c21bfc982625d06ee355f776b04483816af1837bc3147`, checksum matches Publisher storage, ZIP CRC passed, package `com.smarbiz.bedifferent`, versionName `1.3.12`, versionCode `33`. Signing certificate SHA-256: `4a4ee24e2d32213ab1f5b1c01e3b581adbc40c30dcc407463fd311c2d07d03e8`. Google Play submission ID `129`, state `in_review`. Production track contains version code 33; approval and public availability are not confirmed.
- iOS root cause was the shared Publisher adapter's unnecessary XcodeGen `project.yml` requirement. The app-specific workflow correction in Publisher commit `41e90a38604f32d5a82debafe401650136ebb1e1` uses the compatible manual-signing adapter from `461dfffd8c6123bdef93c59debc9cce574d4151c` only within `.github/workflows/be-different-cloud-macos.yml`; no global Publisher agent behavior or BE DIFFERENT app source was changed.
- iOS recovery run [52590626030](https://github.com/hsdarestani/publisher/actions/runs/52590626030), job `162733988491`, completed successfully. Existing Publisher release 100 iOS job `1929` / build record `184` succeeded. The archive and export both succeeded; IPA artifact was uploaded in 10/10 accepted chunks. The strict IPA signature check passed (`codesign --verify --deep --strict`; app valid on disk and satisfies its designated requirement). IPA identity: `com.smarbiz.bedifferent`, `1.3.12`, build `33`. Artifact size 20,274,185 bytes; SHA-256 `5d5d3bbdde24091ea6974692591a9c7173a34081b2491a5558960dfd7cf33667`, matching Publisher's stored checksum.
- Apple delivery succeeded: `upload_apple` job `1935` succeeded; Apple Delivery UUID `e84e0d6d-4002-48a5-8f69-5f5a4ba380c9`. Apple processing reached `VALID`. The existing auto-submit flow then completed `submit_apple` job `1936` successfully. App Store Connect review submission ID `131`, state `in_review`.
- Independent read-only verification was rerun in Publisher diagnostic workflow [52591552144](https://github.com/hsdarestani/publisher/actions/runs/52591552144), latest verify job `162785768180`, completed successfully at 20:25 UTC. It independently read both stored Publisher artifacts, recomputed matching SHA-256 checksums, checked ZIP CRC, verified both application identities, and reported jobs `1929`, `1935`, `1936`, `1925`, and `1928` succeeded. It reported Submission 131 (iOS) and Submission 129 (Android), both `in_review`.
- Apple's upload included warning 90725: the binary uses iOS 26.5 SDK; Apple states iOS 27 SDK/Xcode 27 will be required starting April 2027. This is a future notice, not a current upload or processing failure.
- Final distinction: Android and iOS builds succeeded; signed artifacts were generated and delivered; Google Play and App Store Connect submissions completed; both stores currently report `in_review`. Neither store approval nor public availability has been independently confirmed.
- No further build, upload, resubmission, app-code change, website redeployment, or database action is required now. Remaining work is monitoring the two existing store submissions until their review states change. Preserve BD Score projection as disabled.
