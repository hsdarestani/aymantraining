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
| 01 | Preserve BE DIFFERENT identity and improve the app as a system | In progress | Black/neon-yellow logo and typography remain. Unified product CSS layer is extended without rebuilding the app. |
| 02 | Main navigation Heute, Training, Performance, Recovery, Coach. Profile upper right | Implemented | `app/components/AppNav.tsx`, `app/profile/page.tsx`, mobile tabs and global mobile profile button. |
| 03 | Dynamic Today overview with current state, next task, BD Score, daily goals | Implemented in source | Existing Today data is retained. BD Score quality is visible. Training days open training, rest days open Recovery, and match-day context opens preparation. Web and native Today now expose a single daily-goals block with check-in, measured movement target and Recovery actions. |
| 04 | Program/week-oriented training instead of a flat list | Implemented on web, mobile review pending | Active program and week hero plus grouped week plan in `app/training/page.tsx`. Existing journey/program functionality is preserved. |
| 05 | Active session: checkmark completion, autosave, offline save/sync, rest timer, RPE explanation, technique media, previous values, unfinished-set confirmation, duration, Eigengewicht | Implemented on web; native regression checks pass | `app/training/[id]/WorkoutSession.tsx` and existing native session flow. Server completion still refuses incomplete required sets. |
| 06 | Unify Performance and Digital Twin, tests, measurements, history, body, photos | Implemented on web and canonicalized | `/performance` is the canonical hub. `/athlete` redirects to it. Tests, measurements, timeline, records and body evidence are shown together. |
| 07 | BD Score 0–100, missing data separate from poor performance, preliminary label, transparent dimensions, no unsupported projection/demo data | Implemented in source | `lib/score-view.ts`, `app/api/digital-twin/route.ts`, web Performance page and mobile Digital Twin. Projection is withheld until comparable history and 60% completeness. Each web dimension now has a clickable explanation tied to the existing scoring data sources. This threshold is an implementation policy and is documented for review. |
| 08 | Recovery center with health data, routines, nutrition/fluid goals, check-in, no single readiness algorithm | Implemented | `app/recovery/page.tsx`, `app/api/recovery/route.ts`, mobile Recovery tab. Missing values remain `—`. |
| 09 | Resolve Training Context into Performance goal, Training match/travel, Today daily goals, Training program | Implemented | `/context` now exposes goal, date, match day, travel mode and daily targets. Existing `contextualWorkout` adjusts match/travel sessions where supported. |
| 10 | Guided progress photos, front/side/back, date comparison and interval, protected archive, coach visibility choice, only Performance → Body | Partially implemented | Mobile silhouette capture and perspective selector, web guided upload link, protected media, coach visibility field, and free two-date before/after selector with interval. Existing legacy photo entry remains available and needs final routing cleanup. |
| 11 | Coach hub with messages, session-linked feedback, appointments and video calls | Partially implemented | Coach services cards and `/events` appointment/video-call page added. `VideoFeedback.workoutId` links feedback to completed sessions through journey submission and admin API. The coach inbox now lets a trainer select a completed unit when saving feedback. Existing message polling remains and needs authenticated live acceptance. |
| 12 | Simplify Profile and move functions to the correct areas | Partially implemented | `/profile` is a compact identity/membership/settings hub. Recovery, Coach and Training links are explicit. Existing legacy profile surface still needs a final removal/redirect review. |
| 13 | Unified design system, spacing, typography, cards, buttons, touch targets, terminology | In progress | Product CSS adds the specified dark/neon system, consistent card/button states, focus states, 20px margins and mobile touch sizing. Final screenshot comparison remains. |
| 14 | Remove duplicate locations and define one primary location | In progress | Canonical Performance route, new five-area nav and context redistribution are in place. Remaining legacy links are being audited. |
| 15 | Target architecture mapping | Partially implemented | Web and native routes now map to the five primary areas. Coach events and Profile routes are available. Full route inventory is being checked against the brief. |
| 16 | Resolve technical observations from screenshots | Partially implemented | Score projection/data quality, old next workout selection, date labels, missing-data states, media visibility and offline paths were addressed. Authenticated message loading and production offline verification remain. |
| 17 | Four-priority roadmap | In progress | Priorities 1 and 2 have broad implementation coverage. Priority 3 is in implementation. Priority 4 extensions are implemented where existing backend support exists. |
| 18 | Position as Athlete Performance System, BD Score as the heart | In progress | Today, Training, Performance, Recovery and Coach now form the primary product structure. Final copy and release validation remain. |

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

## Verification completed

- Web `DATABASE_URL=postgresql://user:pass@localhost:5432/bedifferent npm run check` passed.
- Remote Step 11 browser acceptance passed after verifying the FREE component-score boundary and the single PRO upgrade CTA.
- Web production `npm run build` passed with existing autoprefixer warnings only.
- Mobile `npm run typecheck` passed.
- Mobile `npm run check:layout` passed.
- Mobile `npm run check:journeys` passed.
- Mobile `npm run check:audio` passed.
- `node scripts/check-navigation.mjs` passed with 70 guarded web pages and the native main navigation.
- `node scripts/check-visible-copy.mjs` passed for 237 surface files.
- `node scripts/test-workout-regressions.mjs` passed.
- `node scripts/test-media-ranges.mjs` passed.
- `node scripts/test-feature-contracts.mjs` passed with 20 feature and Terra contract assertions.
- `node scripts/test-native-outbox.mjs` passed.
- `git diff --check` passed.

## Known limitations and genuine blockers

- The execution environment has no production database, authenticated user session or device farm. Authenticated end-to-end workflows, real synchronization timing, coach message loading and production media access cannot be honestly marked verified here.
- No production deployment has been performed. The schema adds nullable `VideoFeedback.workoutId` and defaulted `MediaAsset.coachVisible`/`captureOrientation`, so the protected deployment migration must run through the repository's existing release workflow.
- Visual before/after screenshots of the live application require an authenticated browser/device session. The PDF screenshot contact sheet is retained outside the repository as the design reference.
- The score projection rule (`>=2` shared pillars and `>=60%` completeness) is a conservative implementation policy because the brief forbids unsupported predictions. It should be confirmed against the product owner's scoring policy before release.

## Exact next steps

1. Poll the queued Actions runs and record final conclusions, diagnosing any failure without rerunning unrelated work.
2. Add/update route and requirement tests for media visibility, linked feedback and no-projection responses.
3. Complete the remaining Profile and legacy-link audit, then run authenticated acceptance if credentials are available.
4. Capture responsive screenshots at web and native target widths when a valid authenticated surface is available.
5. Prepare the protected deployment only after CI and migration review. Do not claim production release without live health verification.

## Release record

- Local implementation head: `9c52205e37182a4df99530dc9b0d41dc941ee2d7`
- Latest pushed remote source head: `184d8a930a125b35bbb0b7c331ac8daf09031bbd`
- Branch: `feature/be-different-optimization`
- Pull request: [#55](https://github.com/hsdarestani/aymantraining/pull/55)
- PR state: open, mergeable, not merged.
- GitHub status API: no commit-status rows reported. The applicable Actions runs below were queried from the PR event for the latest pushed source head.

### GitHub Actions for `184d8a930a125b35bbb0b7c331ac8daf09031bbd`

| Workflow | Run | State at checkpoint |
|---|---:|---|
| Step 03 Journey Integrity | [52414559818](https://github.com/hsdarestani/aymantraining/actions/runs/52414559818) | success |
| Step 04 Onboarding Acceptance | [52414559889](https://github.com/hsdarestani/aymantraining/actions/runs/52414559889) | success |
| Step 05 Coach Curriculum QA | [52414559969](https://github.com/hsdarestani/aymantraining/actions/runs/52414559969) | success |
| Step 07 Chapter Journey QA | [52414559864](https://github.com/hsdarestani/aymantraining/actions/runs/52414559864) | success |
| Step 08 Security and Activation Gate | [52414559767](https://github.com/hsdarestani/aymantraining/actions/runs/52414559767) | success |
| Step 09 Daily Coach QA | [52414559794](https://github.com/hsdarestani/aymantraining/actions/runs/52414559794) | success |
| Step 10 Score and Daily Profile QA | [52414559881](https://github.com/hsdarestani/aymantraining/actions/runs/52414559881) | success |
| Step 11 Women Dashboard QA | [52414559894](https://github.com/hsdarestani/aymantraining/actions/runs/52414559894) | success |
| Step 12 Private Cycle Journal QA | [52414559900](https://github.com/hsdarestani/aymantraining/actions/runs/52414559900) | success |
| Step 12 Private Cycle QA | [52414559822](https://github.com/hsdarestani/aymantraining/actions/runs/52414559822) | success |
| Step 13 Verified Streak and Milestones QA | [52414559774](https://github.com/hsdarestani/aymantraining/actions/runs/52414559774) | success |
| Step 14 Accessible Celebrations QA | [52414559735](https://github.com/hsdarestani/aymantraining/actions/runs/52414559735) | success |
| Step 15 Release Acceptance | [52414559895](https://github.com/hsdarestani/aymantraining/actions/runs/52414559895) | success |
| Step 15 Native Store Candidates | [52414559809](https://github.com/hsdarestani/aymantraining/actions/runs/52414559809) | in progress — Android candidate build, iOS companion job queued |
| Athlete experience checks | [52414559802](https://github.com/hsdarestani/aymantraining/actions/runs/52414559802) | success |
| iOS review purchase path regression | [52414559887](https://github.com/hsdarestani/aymantraining/actions/runs/52414559887) | success |
| Native phone review | [52414559772](https://github.com/hsdarestani/aymantraining/actions/runs/52414559772) | skipped by workflow conditions |
| Native screen pairs | [52414559773](https://github.com/hsdarestani/aymantraining/actions/runs/52414559773) | skipped by workflow conditions |

The next worker should poll run `52414559809` before changing source. If it completes successfully, update this table and the release record without creating another implementation commit. If it fails, inspect the failing job logs and make only the minimum source or workflow correction. No production deployment has been run from this branch.
