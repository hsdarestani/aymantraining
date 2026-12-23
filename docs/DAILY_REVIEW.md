# Daily review checkpoint

Branch ux/daily-focus from 1ac0ced. Web and Expo use separate screens.
Start leads to the current session. Training owns plans, exercises and history.
Progress links into that history. Athlete owns health and the private calendar.
Coach keeps one weekly check link. The existing journal consent and separate coach
sharing controls remain authoritative. Calendar dots cover the 120 days the API returns.
The cycle bar visualizes estimated elapsed days only. No biological phases are inferred.

## Isolated review

Use a fresh local PostgreSQL database named bedifferent_review, never a shared host.
Set DATABASE_URL without query parameters and enable WOMEN_DASHBOARD_ENABLED,
CYCLE_JOURNAL_ENABLED and JOURNEY_ONBOARDING_ENABLED with the value true.
Run npm ci, npx prisma db push, node scripts/review-daily.mjs and npm run dev.
The script creates two random local logins, Lina (Pro, synthetic private journal)
and Max (Free), with one practice workout each. No media or external services required.
Open /login. Use Start → Zykluskalender öffnen → today → Tag speichern, then reload.
Open Training → Übungsbibliothek and Fortschritt → Trainingsverlauf.

Regression suites use bedifferent_test. Run step11-women-dashboard with onboarding
and women enabled and cycle disabled. Run step12-cycle and step12-cycle-journal
with the journal enabled. Native changes require simulator/device review.
No release request, schema, payment or production configuration changes.
