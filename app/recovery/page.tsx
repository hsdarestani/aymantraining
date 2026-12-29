import Link from "next/link";
import ActiveRecovery from "./ActiveRecovery";
import {requireUser} from "../../lib/auth";
import {prisma} from "../../lib/db";
import {getDailyProfile} from "../../lib/daily-profile-service";
import {Copy,LocalizedValue} from "../components/Locale";

export const dynamic = "force-dynamic";

const value = (input:number|null|undefined, suffix="") => input == null ? "—" : `${input}${suffix}`;

export default async function RecoveryPage() {
  const user = await requireUser();
  const daily = await getDailyProfile(user.id);
  const date = new Date(daily.date + "T00:00:00.000Z");
  const [check, wearable, nutrition, recommendations, activeRecovery] = await Promise.all([
    prisma.dailyCheck.findUnique({where:{userId_date:{userId:user.id,date}}}),
    prisma.wearableDaily.findFirst({where:{userId:user.id,date},orderBy:{createdAt:"desc"}}),
    prisma.nutritionDaily.findUnique({where:{userId_date:{userId:user.id,date}}}),
    prisma.recommendation.findMany({where:{userId:user.id,date,coachStatus:"APPROVED"},orderBy:{createdAt:"desc"},take:3}),
    prisma.dailyRecoveryCompletion.findUnique({where:{userId_date:{userId:user.id,date}}}),
  ]);
  const sleep = daily.today.sleepHours;
  return <main className="bd-field bd-recovery" data-bd-screen="recovery">
    <header className="bd-recovery-head"><span className="bd-kicker"><Copy text="RECOVERY"/></span><h1><Copy text="Dein Körper. Deine Regeneration."/></h1><p><Copy text="Trainingsbereitschaft entsteht aus deinem Befinden, deiner Belastung und den Daten, die tatsächlich verfügbar sind."/></p></header>
    <section className="bd-recovery-check panel">
      <div><span className="eyebrow"><Copy text={daily.today.hasCheckIn ? "TAGESCHECK ERFASST" : "TAGESCHECK AUSSTEHEND"}/></span><h2><Copy text={daily.today.hasCheckIn ? "Dein Check-in ist gespeichert." : "Erfasse dein Wohlbefinden."}/></h2></div>
      <Link href="/daily-check" className="bd-action"><Copy text={daily.today.hasCheckIn ? "CHECK-IN ANSEHEN" : "CHECK-IN STARTEN"}/><span className="bd-action-mark" aria-hidden="true"/></Link>
    </section>
    <section className="bd-recovery-metrics" aria-label="Gesundheitsdaten">
      <div><span><Copy text="SCHLAF"/></span><strong>{value(sleep," h")}</strong><small><Copy text="letzte verfügbare Nacht"/></small></div>
      <div><span><Copy text="SCHRITTE"/></span><strong>{wearable?.steps ?? check?.steps ?? "—"}</strong><small><Copy text="Tagesstand"/></small></div>
      <div><span><Copy text="RUHEPULS"/></span><strong>{value(wearable?.restingHr ?? check?.restingHr," bpm")}</strong><small><Copy text="nur wenn gemessen"/></small></div>
      <div><span><Copy text="HRV"/></span><strong>{value(wearable?.hrv ?? check?.hrv," ms")}</strong><small><Copy text="nur wenn gemessen"/></small></div>
    </section>
    {recommendations.length > 0 && <section className="bd-recovery-recommendations"><div className="bd-recovery-section-head"><span className="eyebrow"><Copy text="DEIN NÄCHSTER SCHRITT"/></span><span className="bd-kicker"><Copy text="AUS DEINEN DATEN"/></span></div>{recommendations.map(item=><article key={item.id}><strong><Copy text={item.title}/></strong><p><Copy text={item.action}/></p></article>)}</section>}
    <section className="bd-recovery-routines"><header><span className="eyebrow"><Copy text="DEINE ROUTINEN"/></span><h2><Copy text="Kleine Schritte, die heute helfen."/></h2></header><div className="bd-recovery-routine-grid"><Link href="/focus"><strong><Copy text="Mobility"/></strong><span><Copy text="Beweglichkeit pflegen"/></span></Link><Link href="/lifestyle"><strong><Copy text="Regeneration"/></strong><span><Copy text="Schlaf und Entlastung"/></span></Link><Link href="/fuel"><strong><Copy text="Ernährung & Flüssigkeit"/></strong><span>{nutrition?.waterMl != null ? <><LocalizedValue value={nutrition.waterMl}/> ml · </> : null}<Copy text="Tagesziele"/></span></Link></div></section>
    <ActiveRecovery date={daily.date} completed={Boolean(activeRecovery)}/>
    <p className="bd-recovery-note"><Copy text="Trainingsbereitschaft wird nicht aus einem pauschalen Algorithmus abgeleitet. Fehlende Gesundheitsdaten bleiben als fehlend sichtbar."/></p>
  </main>;
}
