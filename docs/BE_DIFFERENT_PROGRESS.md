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
| 01 | Preserve BE DIFFERENT identity and improve the app as a system | Implemented in source; visual evidence pending | Black/neon-yellow logo and typography remain. Unified product CSS layer is extended without rebuilding the app. |
| 02 | Main navigation Heute, Training, Performance, Recovery, Coach. Profile upper right | Implemented | `app/components/AppNav.tsx`, `app/profile/page.tsx`, mobile tabs and global mobile profile button. |
| 03 | Dynamic Today overview with current state, next task, BD Score, daily goals | Implemented in source | Existing Today data is retained. BD Score quality is visible. Training days open training, rest days open Recovery, and match-day context opens preparation. Web and native Today now expose a single daily-goals block with check-in, measured movement target and Recovery actions. |
| 04 | Program/week-oriented training instead of a flat list | Implemented in source; checks pass | Active program and week hero plus grouped week plan in `app/training/page.tsx` and the native Training tab. Existing journey/program functionality is preserved. |
| 05 | Active session: checkmark completion, autosave, offline save/sync, rest timer, RPE explanation, technique media, previous values, unfinished-set confirmation, duration, Eigengewicht | Implemented on web; native regression checks pass | `app/training/[id]/WorkoutSession.tsx` and existing native session flow. Server completion still refuses incomplete required sets. |
| 06 | Unify Performance and Digital Twin, tests, measurements, history, body, photos | Implemented on web and canonicalized | `/performance` is the canonical hub. `/athlete` redirects to it. Tests, measurements, timeline, records and body evidence are shown together. |
| 07 | BD Score 0–100, missing data separate from poor performance, preliminary label, transparent dimensions, no unsupported projection/demo data | Implemented with release decision documented | `lib/score-view.ts`, `app/api/digital-twin/route.ts`, web Performance page and mobile Digital Twin. Projection is withheld by default because the brief defines no numeric sufficiency threshold or approved projection policy. It can only be enabled by an explicit release setting after owner approval. Each web dimension has a clickable explanation tied to existing scoring data sources. |
| 08 | Recovery center with health data, routines, nutrition/fluid goals, check-in, no single readiness algorithm | Implemented | `app/recovery/page.tsx`, `app/api/recovery/route.ts`, mobile Recovery tab. Missing values remain `—`. |
| 09 | Resolve Training Context into Performance goal, Training match/travel, Today daily goals, Training program | Implemented in source; authenticated acceptance pending | `/training/context` is the canonical editor for goals, dates, match day, travel mode and daily targets. `/context` remains a redirect for old links. Existing `contextualWorkout` adjusts match/travel sessions where supported. |
| 10 | Guided progress photos, front/side/back, date comparison and interval, protected archive, coach visibility choice, only Performance → Body | Implemented in source; authenticated media acceptance pending | Mobile silhouette capture and perspective selector, canonical web route `/performance/body/photos`, protected media, coach visibility choice, and free two-date before/after selector with interval. The legacy photo route redirects to the canonical Performance → Body location. |
| 11 | Coach hub with messages, session-linked feedback, appointments and video calls | Implemented in source; authenticated acceptance pending | Coach services cards and canonical `/coach/events` appointment/video-call page are backed by existing event APIs. `VideoFeedback.workoutId` links feedback to completed sessions through journey submission and admin API. The coach inbox lets a trainer select a completed unit when saving feedback. |
| 12 | Simplify Profile and move functions to the correct areas | Implemented in source; authenticated acceptance pending | `/profile` is a compact identity, membership and settings hub. Web and native legacy profile surfaces no longer expose context, routines, health overview, appointments or community as a second profile location. Recovery, Coach and Training links remain in their primary areas. |
| 13 | Unified design system, spacing, typography, cards, buttons, touch targets, terminology | Implemented in source; screenshot comparison pending | Product CSS and native styles use the specified dark/neon system, consistent card/button states, focus states, 20px web margins and mobile touch sizing. Language coverage now validates 1,351 fixed web labels and 425 native copy literals. |
| 14 | Remove duplicate locations and define one primary location | Implemented in source; route audit passes | Performance, Training context, Coach events and guided photos each have one canonical route. Legacy web routes redirect, the old native profile route redirects to `/profile`, and `scripts/check-navigation.mjs` verifies these mappings. |
| 15 | Target architecture mapping | Implemented in source; route checks pass | Web and native routes map to Heute, Training, Performance, Recovery and Coach. Profile remains an upper-right/global action. Canonical route mappings are checked by the navigation audit. |
| 16 | Resolve technical observations from screenshots | Implemented in source; production verification pending | Score projection/data quality, old next-workout selection, date labels, missing-data states, media visibility, daily-check routing, offline paths and migration safety were addressed. Authenticated message loading, device synchronization and production offline verification remain blocked by missing access. |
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

## Known limitations and genuine blockers

- The execution environment has no production database, authenticated user session or device farm. Authenticated end-to-end workflows, real synchronization timing, coach message loading and production media access cannot be honestly marked verified here.
- No production deployment has been performed. The schema adds nullable `VideoFeedback.workoutId` and defaulted `MediaAsset.coachVisible`/`captureOrientation`. The migrator now generates a live `prisma migrate diff`, rejects destructive table/column/type operations before `prisma db push`, and then applies the additive schema through the existing protected deployment workflow.
- Visual before/after screenshots of the live application require an authenticated browser/device session. The PDF screenshot contact sheet is retained outside the repository as the design reference.
- Score projection is intentionally disabled by default. The brief requires sufficient, comparable data but defines no numeric threshold or approved prediction rule. `BD_SCORE_PROJECTION_POLICY=approved` is an explicit release decision and must remain unset until the product owner approves the rule. No unsupported prediction is shown in the current build.
- [Native Store Candidates 52503559130](https://github.com/hsdarestani/aymantraining/actions/runs/52503559130) completed on `macos-15` with a successful iOS simulator archive. Android failed in `:app:packageDebug` before emulator smoke. Neither is a signed Store release.

## Release continuation

- Resumed PR #55 at `c1b1ffc7f7a2d1715536f96543fcb0081663fff3`. [Release Acceptance 52503559086](https://github.com/hsdarestani/aymantraining/actions/runs/52503559086) expected a sign-out control on the retired ATHLET screen. The legacy route still redirects to Profile and is now explicitly hidden from the Expo tab bar. Profile and Settings are the only logout surfaces.
- Passed locally: `node scripts/test-native-logout-safe-areas.mjs`, `node scripts/check-navigation.mjs`, `git diff --check`. The updated test executes the legacy redirect and real logout/session modules with stubbed device services and network. It covers POST revocation, offline cleanup, simultaneous taps, token and owner deletion, nested stack dismissal and return to login.
- Pending: verify PR checks, authenticated browser and native evidence against the brief, protected migration/deploy and live acceptance, then verify release identity and both Publisher submissions. Keep `BD_SCORE_PROJECTION_POLICY` unset.

## Earlier release record

- Source milestone head: `d488e2e58b2b8b929640912dc35495918e6c7640`
- Documentation update is being committed directly on the same protected PR branch through the connected GitHub API.
- Branch: `feature/be-different-optimization`
- Pull request: [#55](https://github.com/hsdarestani/aymantraining/pull/55)
- PR state: open, mergeable, not merged.
- GitHub status API: no commit-status rows reported. The applicable Actions runs below were queried from the PR event for the latest pushed source head.

### GitHub Actions for `d488e2e58b2b8b929640912dc35495918e6c7640`

| Workflow | Run | State at checkpoint |
|---|---:|---|
| Step 03 Journey Integrity | [52503336477](https://github.com/hsdarestani/aymantraining/actions/runs/52503336477) | queued |
| Step 04 Onboarding Acceptance | [52503336609](https://github.com/hsdarestani/aymantraining/actions/runs/52503336609) | queued |
| Step 05 Coach Curriculum QA | [52503336493](https://github.com/hsdarestani/aymantraining/actions/runs/52503336493) | queued |
| Step 07 Chapter Journey QA | [52503336478](https://github.com/hsdarestani/aymantraining/actions/runs/52503336478) | queued |
| Step 08 Security and Activation Gate | [52503336496](https://github.com/hsdarestani/aymantraining/actions/runs/52503336496) | queued |
| Step 09 Daily Coach QA | [52503336487](https://github.com/hsdarestani/aymantraining/actions/runs/52503336487) | queued |
| Step 10 Score and Daily Profile QA | [52503336483](https://github.com/hsdarestani/aymantraining/actions/runs/52503336483) | queued |
| Step 11 Women Dashboard QA | [52503336543](https://github.com/hsdarestani/aymantraining/actions/runs/52503336543) | queued |
| Step 12 Private Cycle Journal QA | [52503336488](https://github.com/hsdarestani/aymantraining/actions/runs/52503336488) | queued |
| Step 12 Private Cycle QA | [52503336510](https://github.com/hsdarestani/aymantraining/actions/runs/52503336510) | queued |
| Step 13 Verified Streak and Milestones QA | [52503336500](https://github.com/hsdarestani/aymantraining/actions/runs/52503336500) | queued |
| Step 14 Accessible Celebrations QA | [52503336642](https://github.com/hsdarestani/aymantraining/actions/runs/52503336642) | queued |
| Step 15 Release Acceptance | [52503336480](https://github.com/hsdarestani/aymantraining/actions/runs/52503336480) | queued |
| Step 15 Native Store Candidates | [52503336514](https://github.com/hsdarestani/aymantraining/actions/runs/52503336514) | queued |
| Athlete experience checks | [52503336673](https://github.com/hsdarestani/aymantraining/actions/runs/52503336673) | queued |
| iOS review purchase path regression | [52503336554](https://github.com/hsdarestani/aymantraining/actions/runs/52503336554) | queued |
| Native phone review | [52503336531](https://github.com/hsdarestani/aymantraining/actions/runs/52503336531) | skipped by workflow conditions |
| Native screen pairs | [52503336484](https://github.com/hsdarestani/aymantraining/actions/runs/52503336484) | skipped by workflow conditions |

The latest source milestone runs for `d488e2e58b2b8b929640912dc35495918e6c7640` are queued below. No production deployment or store submission has been run from this branch.
