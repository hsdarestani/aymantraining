import Link from "next/link";
import {requireUser} from "../../lib/auth";
import {prisma} from "../../lib/db";
import {displayWorkoutTitle} from "../../lib/workout-title";
import {getJourneyOverview} from "../../lib/journey-reader";
import {Copy, LocalizedValue} from "../components/Locale";
import JourneyOverview from "../journey/JourneyOverview";
import "../journey/journey.css";

export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  const user = await requireUser();
  const now = new Date();
  const cutoff = new Date(+now - 12 * 3600000);
  const [upcoming, history, journey, assignment, context] = await Promise.all([
    prisma.workout.findMany({
      where: {userId: user.id, completedAt: null, OR: [{startedAt: {not: null}}, {scheduledAt: null}, {scheduledAt: {gte: cutoff}}]},
      select: {id: true, title: true, startedAt: true, scheduledAt: true, completedAt: true, trainingPlan:{select:{id:true,name:true}}, _count: {select: {exercises: true}}},
      orderBy: {scheduledAt: "asc"},
      take: 120,
    }),
    prisma.workout.findMany({
      where: {userId: user.id, completedAt: user.subscriptionTier === "FREE" ? {gte: new Date(+now - 30 * 86400000)} : {not: null}},
      select: {id: true, title: true, scheduledAt:true, completedAt: true, rpe: true, trainingPlan:{select:{id:true,name:true}}},
      orderBy: {completedAt: "desc"},
      take: user.subscriptionTier === "FREE" ? 30 : 100,
    }),
    user.role === "ATHLETE" && process.env.JOURNEY_OVERVIEW_ENABLED === "true" ? getJourneyOverview(user.id) : null,
    prisma.planAssignment.findFirst({where:{userId:user.id,active:true},orderBy:{startsAt:"desc"},include:{plan:{select:{id:true,name:true}}}}),
    prisma.athleteContext.findUnique({where:{userId:user.id},select:{nextMatchAt:true,travelModeUntil:true}}),
  ]);
  const next = upcoming.find(w => w.startedAt) ?? upcoming[0];

  const activeProgram = assignment?.plan.name ?? next?.trainingPlan?.name ?? history[0]?.trainingPlan?.name ?? null;
  const monday = new Date(now);
  monday.setHours(0,0,0,0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const nextMonday = new Date(monday);
  nextMonday.setDate(monday.getDate()+7);
  const weekWorkouts = [...upcoming, ...history].filter(w => w.scheduledAt && w.scheduledAt >= monday && w.scheduledAt < nextMonday);
  const weekCompleted = weekWorkouts.filter(w => w.completedAt).length;
  const weekTotal = weekWorkouts.length;
  const weekNumber = assignment ? Math.max(1, Math.floor((now.getTime() - assignment.startsAt.getTime()) / (7 * 86400000)) + 1) : null;

  const later = upcoming.filter(w => w.id !== next?.id);
  const weeks = new Map<string, typeof upcoming>();
  for (const workout of upcoming) {
    if (!workout.scheduledAt) continue;
    const mondayKey = new Date(workout.scheduledAt);
    mondayKey.setHours(0,0,0,0);
    mondayKey.setDate(mondayKey.getDate() - ((mondayKey.getDay() + 6) % 7));
    const key = new Date(Date.UTC(mondayKey.getFullYear(),mondayKey.getMonth(),mondayKey.getDate())).toISOString().slice(0,10);
    weeks.set(key,[...(weeks.get(key)??[]),workout]);
  }
  const weekLabel = (key:string,index:number) => {
    const mondayUtc=Date.UTC(monday.getFullYear(),monday.getMonth(),monday.getDate());
    return "Woche "+(weekNumber===null?index+1:Math.max(1,weekNumber+Math.round((Date.parse(key)-mondayUtc)/604800000)));
  };
  const weekGroups = [...weeks.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(0,8);
  return <main className="bd-field bd-training" data-bd-screen="training">
    <header className="bd-training-lead">
      <div><span className="bd-kicker"><Copy text="TRAINING"/></span><h1><Copy text="Dein Training"/></h1></div>
      {next && <Link prefetch={false} href={"/training/" + next.id} className="bd-training-next">
        <span className="bd-kicker"><Copy text={next.startedAt ? "LAUFENDE EINHEIT" : "NÄCHSTE EINHEIT"}/></span>
        <strong><Copy text={displayWorkoutTitle(next.title)}/></strong>
        <span>{next.scheduledAt && <><LocalizedValue value={next.scheduledAt} options={{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}}/> · </>}{next._count.exercises} <Copy text={next._count.exercises===1?"Übung":"Übungen"}/></span>
        <span className="bd-text-link"><Copy text={next.startedAt ? "Training fortsetzen" : "Einheit öffnen"}/></span>
      </Link>}
    </header>
    <section className="bd-program-hero">
      <div><span className="eyebrow"><Copy text="AKTIVES PROGRAMM"/></span><h2>{activeProgram ? <Copy text={activeProgram}/> : <Copy text="Dein Programm"/>}</h2><p>{weekTotal ? <><Copy text="Diese Woche"/> · {weekCompleted} / {weekTotal} <Copy text="Einheiten abgeschlossen"/></> : <Copy text="Ordne deine Einheiten nach Programmen und Wochen."/>}</p></div>
      <div className="bd-program-week"><span><Copy text="WOCHE"/></span><strong>{weekNumber ?? "—"}</strong><small><Copy text={weekNumber == null ? "Noch keine Programmzuordnung" : "aktuelle Planung"}/></small></div>
    </section>
    {(context?.nextMatchAt || context?.travelModeUntil) && <section className="bd-training-context"><span className="eyebrow"><Copy text="PLANUNGSKONTEXT"/></span>{context.nextMatchAt && <span><Copy text="Spieltag"/> · <LocalizedValue value={context.nextMatchAt} options={{weekday:"short",day:"numeric",month:"short"}}/></span>}{context.travelModeUntil && context.travelModeUntil > now && <span><Copy text="Reisemodus aktiv bis"/> · <LocalizedValue value={context.travelModeUntil} options={{day:"numeric",month:"short"}}/></span>}<Link href="/training/context" className="bd-text-link"><Copy text="Bearbeiten"/></Link></section>}
    <div className="bd-field-links"><Link prefetch={false} href="/training/context"><Copy text="Planungskontext"/></Link><Link prefetch={false} href="/plans"><Copy text="Trainingsprogramme"/></Link><Link prefetch={false} href="/library"><Copy text="Übungsbibliothek"/></Link><Link prefetch={false} href="/training#verlauf"><Copy text="Trainingshistorie"/></Link></div>
    <section className="bd-training-weeks"><header><span className="eyebrow"><Copy text="WOCHENPLAN"/></span><h2><Copy text="Deine Einheiten nach Woche"/></h2></header>{weekGroups.length?weekGroups.map(([key,items],index)=><details key={key} open={index===0}><summary><strong><Copy text={weekLabel(key,index)}/></strong><span><LocalizedValue value={new Date(key+"T12:00:00Z")} options={{day:"numeric",month:"short"}}/> – {items.length} <Copy text="Einheiten"/></span></summary><ol>{items.map(item=><li key={item.id}><span className="bd-kicker"><Copy text={item.id===next?.id?"NÄCHSTE EINHEIT":item.startedAt?"GESTARTET":"GEPLANT"}/></span><Link prefetch={false} href={"/training/"+item.id}><strong><Copy text={displayWorkoutTitle(item.title)}/></strong></Link><small>{item._count.exercises} <Copy text={item._count.exercises===1?"Übung":"Übungen"}/></small></li>)}</ol></details>):<p className="muted"><Copy text="Sobald Einheiten geplant sind, erscheinen sie hier nach Wochen."/></p>}</section>
    {journey && <section className="bd-training-journey">
      <JourneyOverview initial={journey} embedded/>
      <div className="bd-field-links">
        {journey.legacy.transitionAvailable && <Link prefetch={false} href="/journey"><Copy text="Trainingsweg wählen"/></Link>}
        {journey.intake && <Link prefetch={false} href="/journey"><Copy text="Dein Einstieg"/></Link>}
        {journey.testsEnabled && !journey.enrollments.length && <Link prefetch={false} href="/journey/tests"><Copy text="Tests und Rückmeldungen"/></Link>}
      </div>
    </section>}
    <div className="bd-training-log">
      {(!next || later.length>0) && <section>
        <h2><Copy text={next?"Weitere Einheiten":"Deine Einheiten"}/></h2>
        {later.length ? <ol className="bd-session-list">
          {later.map(w => <li key={w.id}><Link prefetch={false} href={"/training/" + w.id}>
            <span className="bd-kicker">{w.startedAt ? <Copy text="GESTARTET"/> : w.scheduledAt
              ? <LocalizedValue value={w.scheduledAt} format="toLocaleDateString" options={{weekday:"short", day:"numeric", month:"numeric"}}/>
              : <Copy text="Ohne Termin"/>}</span>
            <strong><Copy text={displayWorkoutTitle(w.title)}/></strong><span>{w._count.exercises} <Copy text="Übungen"/></span>
          </Link></li>)}
        </ol> : <p><Copy text="Keine Einheit geplant."/></p>}

      </section>}
      <section>
        <h2 id="verlauf"><Copy text="Trainingsverlauf"/></h2>
        {user.subscriptionTier === "FREE" && <span className="bd-kicker"><Copy text="Letzte 30 Tage"/></span>}
        {history.length ? <ol className="bd-session-list bd-session-history">
          {history.map(w => <li key={w.id}>
            <time><LocalizedValue value={w.completedAt} format="toLocaleDateString" options={{day:"numeric", month:"numeric"}}/></time>
            <strong><Copy text={displayWorkoutTitle(w.title)}/></strong>
            {w.rpe != null && <span>RPE {w.rpe}</span>}
          </li>)}
        </ol> : <p><Copy text="Hier erscheinen deine abgeschlossenen Einheiten."/></p>}
      </section>
    </div>
  </main>;
}
