import {NextResponse} from "next/server";
import {getCurrentUser} from "../../../../lib/auth";
import {errorJson} from "../../../../lib/http";
import {getDashboardPreference} from "../../../../lib/women-dashboard";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return errorJson("Nicht angemeldet.", 401);
  return NextResponse.json({
    ok: true,
    user: {id: user.id, email: user.email, name: user.name, role: user.role, tier: user.subscriptionTier,
      locale: user.locale, onboardingCompleted: user.onboardingCompleted},
    journeyOnboardingEnabled: process.env.JOURNEY_ONBOARDING_ENABLED === "true",
    dashboardPreference: await getDashboardPreference(user.id),
  }, {headers: {"cache-control": "private, no-store"}});
}
