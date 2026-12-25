# BE DIFFERENT · native review

**Review branch only.** Release 1.3.10, build 31, based on [d9819a9](https://github.com/hsdarestani/aymantraining/commit/d9819a9ac4089018ff33ee7536c625d884a74f97). The version and product identifiers are unchanged. There is no store submission, backend migration or production data change.

## Review materials

Open the [native screen pairs runs](https://github.com/hsdarestani/aymantraining/actions/workflows/native-comparison.yml) for this PR. Download the corresponding comparison artifact, extract the ZIP, and open **index.html**. The report uses local links to full resolution PNG files and works offline. A successful capture job checks that all 68 pairs exist. It does not evaluate their visual quality.

The unmodified [original Android sign in](original-login.png) was saved before development. The [installable APK and simulator package](https://github.com/hsdarestani/aymantraining/actions/workflows/native-review.yml) are built independently from the review source. Use the commit linked from the PR. GitHub may require sign in. The iOS simulator app is for a Mac and excludes watch targets. No builds are submitted to stores.

## How to read the comparison

The inventory covers 40 Expo Router phone routes and 68 capture cases. The two layout modules provide the stack and five tabs. Some routes have several cases, such as new and completed workouts, account creation and the steps in setup. The general and optional women’s appearances use the same structure. Appearance is a user preference. The app does not infer a person's gender from the theme.

The original Android sign in was captured on a [clean emulator before implementation](https://github.com/hsdarestani/aymantraining/actions/runs/51776851179). The first iOS simulator app compiled, but SpringBoard denied launch. The other baseline images, where present, were taken **after implementation by replaying the original source**. This misses the requested pre-change timing for those cases.

The [comparison harness](../../scripts/native-review) uses temporary copies of each revision and the same platform runtime for both. It drives actual native screens with isolated example responses, separate from the distributable apps. Leon and Lea, their training data, journal state and entitlements are synthetic. Initial step, pane and selected modal state can be selected directly. Captures demonstrate rendering of those states only. They do not prove that the tap sequence, network operations or purchases work. The debug overlay is off in the disposable capture project. Production bundles are built independently. Device clocks, dates, status bars and motion settings can vary. No browser captures are included.

## What became simpler

| Area | Baseline | Review |
| --- | --- | --- |
| Internal navigation | Four dock controls and a second menu with 13 destinations | A named stack header with one back control. The five tabs remain on the main screens |
| Training | Five level rows, including expanded chapter detail | One closed path row, below the next action |
| Active workout with three exercises of three sets each | Nine set editor rows | Three at a time. Other exercises stay available by name |
| Progress feed | Up to eight records | Up to three on first view, with the rest on demand |
| Edit profile | Four destination rows | One for membership. Health data, pictures and preferences live in their own areas |
| Settings | Five card groups plus preferences | Five expandable categories, language and an optional calendar entry |
| Coach feedback | Tab and another button for the same conversation | One Messages tab |
| Video recording | Upload on stop | One additional choice before sharing, to send or discard |

These counts describe the source and stated data cases. They are not timing measurements. Expanding a section may add one tap for an occasional action. Primary training, check-in and profile actions remain visible.

## Representative paths

| Start from | Action | What to check |
| --- | --- | --- |
| Start | Choose a day, then a workout | No separate detail page is needed to begin logging. Completed sessions stay read only. |
| Training | Open the next chapter or placement test | The main button reflects eligibility. Levels and completed sessions remain discoverable. |
| Progress | Change time range, open the performance profile | The score stays visible when additional metrics are hidden. |
| Profile | Open routines, then breathing | The timer is separate from energy, mood, soreness, stress and sleep. |
| Settings | Open the optional private calendar | In general mode look under Health data. In women's mode setup is a dedicated row. A dashboard link appears in women's mode only after activation. |
| Coach | Open messages and record a video | Discarding must send no media. Explicit send uses the existing media and messaging endpoints. |

## Dialogs, variants and system surfaces

These are source reviews and follow-up checks. They do not have individual captures unless included in the comparison. The image lightbox, OS dialogs, nested preferences, destructive confirmations and every possible combination of data and entitlement remain outside the matched set.

| Surface | Review and outstanding checks |
| --- | --- |
| Launch and session | Retain branded intro, session lookup, resume retry, expired session return and logout cleanup. Test interrupted launch, slow network, back stack and an expired token on each platform. |
| Account | Sign in and registration share a screen. Forgotten password opens the existing external site. No additional native reset page. Test validation, keyboard, password manager and return from the site. |
| Setup | Journey mode has goals, basics, experience, optional health consent, start test and result. Legacy mode omits the dedicated experience step. Check back, consent denial, validation, disabled rollout, fallback and duplicate submission. |
| Navigation | Removed the secondary drawer and its modal. Stack back falls back to Start when there is no history. Verify interactive iOS back, Android system back, notification deep links, keyboard inset changes and large text. |
| Training | Check locked levels, multiple enrollments, legacy transition, pending placement, chapter assessments, missing measurements, failed, pending and passed attempts and coach retest windows. Check date selection, rest days and sessions with identical titles. |
| Workout | Check exercise lightbox, native video and fullscreen, technique modal, audio controls, rest timer, saved and queued sets, offline retry, personal record, effort, notes, cooldown and finish. A completed session must issue no start or set mutation. |
| Progress | Check no measurement, partial or single trend point, periods, PRO lock, report variants, avatar focus, test proof, insufficient photos, slider and gallery. Test achievement acknowledgement, mute and reduced motion. |
| Coaching | Check unassigned, free and PRO, chat pagination, recording, voice playback, unsupported video, upload failure, library cancellation, explicit camera send or discard, AI handoff and meeting launch. |
| Health and food | Check scanner permission, unknown product and lookup retry, nutrition save, morning routine, timer pause and resume, daily and weekly check failures, health permission revocation, provider redirects, expired pairing code and device sync. |
| Private cycle | Check disabled rollout, opt in, forecast uncertainty, empty dates, previous weeks, unsaved day change, older entry confirmation, edit and delete day, reminders, separate sharing approval, revoke sharing and confirmed deletion of all records. The API reads up to 120 recent entries, shorter than its permitted write range. |
| Preferences | Check language sync failure alert, dashboard and presenter choice, celebration, recorded voice, reminders, push toggles, platform settings handoff, data export sheet, legal links, logout and account deletion confirmation. Never test destructive controls on a real account. |
| Push | The foreground alert, OS permission prompt and background or cold launch routing are the notification surfaces. No dedicated native inbox. Delivery and deep links still need a configured test device. |
| Membership | The existing mobile client displays tier and refreshes access. In-app PRO purchase is unavailable in this version. No new billing flow was introduced. Verify actual free and premium accounts and subscription changes separately. |
| Other native surfaces | Camera and microphone system prompts, photo or video picker, OS share sheet for invites or export, health permission sheets, external browser and native player controls remain platform-owned. No live permissions or uploads were exercised. |
| Companions | Phone pairing and widget guidance are part of the review. The separate watchOS and Wear OS pairing, dashboard, exercise logging and finish views, the watch widget, Android widget and iOS widget were inventoried. This includes the mobile targets, Android widget plugin and the separate companion folder. Their implementations are unchanged and their device behavior is unverified. |

## Validation boundary

Local mobile TypeScript, layout, journey and audio checks, navigation, copy and translations, logout and safe area checks, offline outbox, presenter, private cycle, celebrations and release contract tests passed. Metro exported Android and iOS production bundles. The route checks include header coverage, journal payload filtering, date arithmetic and set counting. The source checks do not establish device accessibility or visual acceptance.

The review did not use real accounts, production services, subscriptions, notification delivery, personal media or sensitive data. Permission prompts, external integrations, hardware behavior, full keyboard traversal, screen readers and enlarged text on compact phones remain open. No signed physical iPhone distribution build is represented by a Simulator ZIP.


## Screen inventory

The platform reports place native screenshots beside the notes below. Counts of Card and Eyebrow elements describe occurrences in the route source, including conditional branches. They are structural counts, not a count of visible controls at runtime.

| Screen | Route module | Simplification | Open functional check |
| --- | --- | --- | --- |
| Sign in | `index` | Removed the large English slogan. The email and password lead straight to sign in. Session resume errors have a retry. | Resume, password reset and sign in |
| Create account | `index` | Same form, plus the name field. One submit action and a return to sign in. Validation stays inline. | Register and enter setup |
| Goals | `onboarding` | One question replaces stacked captions. Multi goal selection stays available in journey setup. Legacy setup uses one choice. | Save goals |
| Personal details | `onboarding` | Shorter heading with back and continue in one flow. Optional dashboard preference stays with personal details. | Validate details and choose appearance |
| Experience | `onboarding` | The step indicator carries sequence information. One experience choice drives placement in journey mode. | Select level and go back |
| Health consent | `onboarding` | Condensed the permission explanation. The profile now matches the name of the destination for later import. | Continue with and without consent |
| Starting test | `onboarding` | The action names the save operation. Optional running result stays secondary to the two basic measures. | Save or retry a test |
| Setup result | `onboarding` | A single exit opens Start. Provisional score and unconfirmed placement remain distinct. | Complete setup and restore session |
| Start, general | `(tabs)/index` | Removed the score and goal banner and repeated shortcuts. Day, session, plan progress and the launch action share one area. Coach detail expands. | Change day and open session |
| Start, women | `(tabs)/index` | Replaced the separate dashboard with the same day and workout layout. One optional calendar entry replaces exposed journal details. Training advice expands. | Change day, check calendar visibility |
| Training, general | `(tabs)/training` | One next action resolves placement, chapter, test, workout or plan. The five level rows move into one disclosure. Completed sessions stay under history. | Start and review sessions |
| Training, women | `(tabs)/training` | The same next action and chapter progression use the preferred palette. Removed repeated active workout rows when the hero already opens one. | Verify placement and locks |
| Training path | `journey` | Reduced level and chapter stacks to sections that open at the current level. Kept the transition for legacy accounts. | Select a path, switch levels |
| Chapter | `journey` | The first unfinished item opens automatically. Remaining descriptions, exercise guidance and media stay within their own item. | Open media and mark an item |
| Placement and chapter tests | `journey-tests` | Group requirements, result and feedback under the relevant chapter. Pending placement no longer passes a chapter filter. | Submit, retry and verify outcome |
| Plans | `plans` | Show the plan name, access and block count together. Removed repeated card shells. Expand to start a plan, or start directly when only one is offered. <br>Source counts · Card 1 to 0, Eyebrow 1 to 0 | Start eligible plan and check access |
| Exercise library | `library` | Removed card wrappers around every result. A compact list keeps exercise names central and offers recovery from a failed load. <br>Source counts · Card 1 to 0, Eyebrow 1 to 0 | Browse, load and select |
| Exercise details | `exercise/[id]` | Technique and media lead. Muscles and common mistakes expand separately. Keep image viewer, playback and easier or harder alternatives. <br>Source counts · Card 4 to 2, Eyebrow 5 to 2 | Play media and swap difficulty |
| Active workout | `workout/[id]` | Show one exercise editor at a time. Live set count, progress and completed marks replace a long wall of inputs. Finish reveals effort and notes. | Save sets, pause, complete and sync offline |
| Workout technique modal | `workout/[id]` | The exercise name can wrap beside a fixed 48 point close control. The prior header shrank both labels. Opening motion observes the system setting. | Open, play, dismiss and resume |
| Completed workout | `workout/[id]` | The history view opens the first logged exercise without starting a workout. It omits unrecorded set editors. Edit and completion controls are hidden for completed sessions. | Review previous sets with no mutation |
| Progress, general | `(tabs)/progress` | The score and trend share a themed surface. The activity list initially shows at most three of eight records. Profile detail expands. | Change period and expand activity |
| Progress, women | `(tabs)/progress` | Reused the same score, trend and history. Replaced fixed dark chart styling with appearance colors. | Compare trends, missing data and access |
| Performance timeline | `performance-timeline` | Removed the extra page headline above the chart and used the selected palette for axes and points. The stack title identifies the route. Keep restricted, empty and data states. <br>Source counts · Eyebrow 5 to 4 | Check timeline entitlement |
| Performance tests | `tests` | Show due tests first. Previous results move into History. Keep video evidence and result entry beside each test. <br>Source counts · Eyebrow 4 to 2 | Attach evidence and save |
| Milestones | `milestones` | Show streak and earned milestones first. The explanation of what counts now expands. | Check streak and awards |
| Achievement modal | `milestones` | Preserved the existing celebration and reduced motion mode above a simpler milestones page. No change to award logic. | Acknowledge, dismiss and change preference |
| Digital Twin | `digital-twin` | Removed the repeated full figure above measured data. Score and target lead. Body details now group the interactive strength, athleticism and recovery illustration. <br>Source counts · Card 6 to 5, Eyebrow 6 to 3 | Select focus and review body data |
| Weekly report | `report` | Removed repeated eyebrow headings and page branding. Grouped report sections keep strengths, focus and actions distinct. <br>Source counts · Eyebrow 5 to 1 | Compare restricted and full report |
| Progress photos | `progress-photos` | Photo comparison stays first. The full gallery expands under history and empty state leads to capture. <br>Source counts · Card 3 to 2, Eyebrow 2 to 0 | Take and compare two photos |
| Photo capture | `progress-photo` | Removed local navigation competing with the camera. Each state offers permission or capture. | Allow, deny, capture and upload |
| Coach, general | `(tabs)/coach` | Removed repeated entry into messages. One switch separates feedback and chat. The dedicated note link only appears for separate content or media. The daily check is offered when needed. | Switch panes and review feedback |
| Coach, women | `(tabs)/coach` | Same message and feedback hierarchy. Private journal data is absent from the message composer. | Verify coach visibility and access |
| Coach conversation | `(tabs)/coach` | Group text, voice, video and send around one composer. Direct recording is available alongside library selection. | Record, discard, send, page and replay |
| Coach briefing | `coach-brief` | Removed redundant page caption. Lead with the actual message, voice control and publication date. Added retry. <br>Source counts · Eyebrow 2 to 1 | Open and stop voice message |
| Daily plan and feedback | `journey-today` | Removed the repeated title and back control. Retain recovery, instructions, coach notes and the upload question in context. | Submit a technique question |
| Record technique | `technique-video` | One camera action. The recorded clip requires explicit send or discard before media upload. This adds one confirmation for privacy. | Grant access, record, discard and send |
| Different AI | `different-ai` | Removed two introductory labels and kept the conversation, send action and coach handoff together. <br>Source counts · Eyebrow 2 to 0 | Send, request coach and check locks |
| Weekly check | `checkin` | Inputs and optional media stay with submission. Moved older submissions under history. <br>Source counts · Card 3 to 2, Eyebrow 3 to 1 | Save with and without photos |
| Profile, general | `(tabs)/athlete` | Removed the second performance dashboard. Identity and account actions lead. Grouped four routines and two community destinations. | Edit profile and find routines |
| Profile, women | `(tabs)/athlete` | Same grouped profile. Appearance and calendar remain optional through preferences. No cycle fields in identity. | Find preferences and sign out |
| Edit profile | `profile` | Kept name editing and membership together. Removed duplicate feature links from account details. | Save name and open membership |
| Settings | `settings` | Replaced five always expanded card groups with five disclosure rows. Separate appearance, alerts, health, privacy and account. Women’s mode shows the optional calendar directly. General mode keeps setup in health preferences. <br>Source counts · Card 5 to 0, Eyebrow 6 to 0 | Change settings and inspect destructive prompts |
| Membership | `membership` | Show current tier and one refresh action with result or retry. Removed repeated heading. No new checkout or purchase links. | Verify free and paid entitlements |
| Training context | `context` | Lead with targets. Match day, travel and daily targets expand separately. A failed read offers retry before editing. <br>Source counts · Card 5 to 1, Eyebrow 6 to 1 | Load and save preferences |
| Morning routine | `awake` | One energy check replaces the list of competing actions. Four additional routines share one disclosure. | Save energy and reopen |
| Breathing | `focus` | Separate breathing from daily data entry. Timer and audio stay together. The daily check is a contextual link. <br>Source counts · Card 2 to 1, Eyebrow 2 to 1 | Start, pause, stop and check reduced motion |
| Daily check | `focus` | Open the scales directly from Start. No timer above the form. A failed read blocks editing default values. <br>Source counts · Card 2 to 1, Eyebrow 2 to 1 | Save mood, energy, sleep, stress and soreness |
| Sleep and recovery | `lifestyle` | The summary comes first. Trends, sleep detail and individual recovery instructions expand separately. <br>Source counts · Card 7 to 6, Eyebrow 9 to 6 | Inspect trends and restricted metrics |
| Nutrition | `fuel` | Keep common entries, targets and scanner accessible. Additional nutrients and the scoring explanation expand. <br>Source counts · Card 5 to 4, Eyebrow 6 to 4 | Save intake, water and scanned values |
| Food scanner | `barcode` | Removed page branding above the scanner. Keep permission, lookup, product, retry and return to nutrition in sequence. | Deny access, retry and use a product |
| Journal opt in | `cycle` | Explain privacy before activation, with explicit consent and a single activation action. Coach sharing stays separate. | Decline and enable separately |
| Private journal | `cycle` | A selectable week replaces manual date entry. Four disclosures contain optional ratings, history, forecast settings and privacy. Switching days protects unsaved edits. | Edit, save, delete, revoke and check sharing |
| Health data | `wearables` | Platform health access is prominent. Secondary providers and sources move under two rows. Pairing has its own destination. <br>Source counts · Card 4 to 2, Eyebrow 5 to 2 | Authorize, sync and disconnect |
| Watch and widgets | `watch` | Lead with optional pairing. Return to health import uses navigation to the existing route. Keep code expiry and widget guidance. <br>Source counts · Eyebrow 2 to 1 | Pair device, expire and return |
| Events and calls | `events` | Removed the introductory block above appointments. Keep joining and the meeting link within the event. <br>Source counts · Eyebrow 2 to 1 | Join and open call |
| Community | `community` | Challenges stay visible. Badges and ranking expand independently. Fewer stacked cards. <br>Source counts · Card 5 to 3, Eyebrow 6 to 3 | Join a challenge and view leaderboard |
| Invite friends | `referral` | Share a code first. Redeeming a code is a separate expandable action with feedback. <br>Source counts · Card 2 to 1, Eyebrow 2 to 0 | Share and redeem |
| Cooldown | `workout/[id]` | Audio and one exit stay together after completion. The session editor is no longer visible. | Stop audio and return to Start |
| Finish and effort | `workout/[id]` | One finish panel groups effort, notes and completion. Set editors are collapsed for inactive exercises. | Complete and confirm offline queue behavior |
| Standard membership | `membership` | Keep the access explanation and account refresh together without a checkout link. | Verify server entitlement change |
| Library loading | `library` | Retain search context while the shared loading indicator is shown. <br>Source counts · Card 1 to 0, Eyebrow 1 to 0 | Load a delayed result |
| Library failure | `library` | The retry stays beside the search field without a second search button. Empty results use a separate message. <br>Source counts · Card 1 to 0, Eyebrow 1 to 0 | Retry a failed request |
| Legacy goal | `onboarding` | A single choice and plain heading replace the numbered caption. | Select one goal |
| Legacy details | `onboarding` | The same form fits the five-step flow without a duplicate number. | Validate and go back |
| Legacy consent | `onboarding` | Health consent follows personal details directly. No journey experience step is injected. | Continue without granting access |
| Legacy initial test | `onboarding` | Keep the same two basic measures and optional run together. | Save legacy results |
| Legacy result | `onboarding` | One exit to Start without a journey placement prompt. | Return to Start |
