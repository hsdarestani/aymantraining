import Link from "next/link";
import {requireUser} from "../../lib/auth";
import {prisma} from "../../lib/db";
import {displayWorkoutTitle} from "../../lib/workout-title";
import {currentCoach, publishedCoachBrief} from "../../lib/coach-context";
import {getDailyProfile} from "../../lib/daily-profile-service";
import {currentTrainingWeek} from "../../lib/training-calendar";
import {selectTodayWorkout} from "../../lib/today-workout";
import {localDateKey} from "../../lib/daily-profile";
import {displayJourneyLevel, JOURNEY_ONBOARDING_GOALS} from "../../lib/journey-onboarding";
import {getDashboardPreference} from "../../lib/women-dashboard";
import {womenTrainingContext} from "../../lib/women-training";
import {privateCycle} from "../../lib/cycle-service";
import {Copy, LocalizedValue} from "../components/Locale";
import RhythmHorizon from "../components/RhythmHorizon";
import WomenDashboard from "../components/WomenDashboard";
import CelebrationOverlay from "../components/CelebrationOverlay";
import "../women-dashboard.css";

export const dynamic = "force-dynamic";

const dayMs = 86400000;
const offsetHour = 3600000;


export default async function Dashboard() {
  const user = await requireUser();
  const [daily, preference, cycle, goals, assignment, brief, context, wearable] = await Promise.all([
    getDailyProfile(user.id),
    getDashboardPreference(user.id),
    privateCycle(user.id, {includeEntries: false}),
    prisma.goal.findMany({where: {userId: user.id, active: true}, select: {type: true}, orderBy: {createdAt: "asc"}, take: 12}),
    currentCoach(user.id),
    publishedCoachBrief(user.subscriptionTier),
    prisma.athleteContext.findUnique({where:{userId:user.id},select:{nextMatchAt:true,travelModeUntil:true,stepTarget:true,targetScore:true,targetDate:true}}),
    prisma.wearableDaily.findFirst({where:{userId:user.id},orderBy:{date:"desc"},select:{date:true,steps:true}}),
  ]);
  const today = new Date(daily.date + "T00:00:00Z");
  const week=currentTrainingWeek(new Date(),daily.timeZone);
  const [scheduled, next, ongoing, recommendation, check, activeRecovery] = await Promise.all([
    prisma.workout.findMany({
      where: {userId: user.id, OR:[{scheduledAt: {gte: new Date(Date.parse(week[0].date)-14*offsetHour), lt: new Date(Date.parse(week[6].date)+dayMs+14*offsetHour)}},{scheduledAt:null,startedAt:{gte:new Date(Date.parse(week[0].date)-14*offsetHour),lt:new Date(Date.parse(week[6].date)+dayMs+14*offsetHour)}}]},
      select: {id: true, title: true, scheduledAt: true, completedAt: true, startedAt:true, _count:{select:{exercises:true}}},
      orderBy: {scheduledAt: "asc"},
    }),
    prisma.workout.findFirst({
      where: {userId: user.id, completedAt: null, scheduledAt: {gte: new Date()}},
      select: {id: true, title: true, scheduledAt: true, startedAt: true, completedAt:true, _count: {select: {exercises: true}}},
      orderBy: {scheduledAt: "asc"},
    }),
    prisma.workout.findFirst({
      where: {userId: user.id, completedAt: null, scheduledAt:null,startedAt: {gte:new Date(+today-14*offsetHour),lt:new Date(+today+dayMs+14*offsetHour)}},
      select: {id: true, title: true, scheduledAt: true, startedAt: true, completedAt:true, _count: {select: {exercises: true}}},
      orderBy: {startedAt: "desc"},
    }),
    prisma.recommendation.findFirst({
      where: {userId: user.id, date: today, sourceRule: {not: "cycle_context"}, coachStatus: "APPROVED"},
      orderBy: {createdAt: "desc"},
      select: {title: true, action: true, sourceRule: true},
    }),
    prisma.dailyCheck.findUnique({where:{userId_date:{userId:user.id,date:today}},select:{steps:true}}),
    prisma.dailyRecoveryCompletion.findUnique({where:{userId_date:{userId:user.id,date:today}}}),
  ]);
  // Today's action never promotes a stale session or future booking.
  const workout = selectTodayWorkout([...scheduled,...(ongoing&&!scheduled.some(w=>w.id===ongoing.id)?[ongoing]:[])],daily.date,daily.timeZone);
  const coach = assignment?.coach.name;
  const goal = goals[0]?.type;
  const goalLabel = JOURNEY_ONBOARDING_GOALS.find(item => item.slug === goal)?.label ?? goal;
  const matchToday = context?.nextMatchAt ? localDateKey(context.nextMatchAt,daily.timeZone) === daily.date : false;
  const stepsToday = wearable?.date && wearable.date.toISOString().slice(0,10) === daily.date ? wearable.steps ?? check?.steps ?? null : check?.steps ?? null;
  const stepTarget = context?.stepTarget ?? 10000;
  const dailyGoalsCompleted=Number(daily.today.hasCheckIn)+Number(stepsToday!=null&&stepsToday>=stepTarget)+Number(Boolean(activeRecovery));
  const dayPlan = workout ? (process.env.JOURNEY_DAILY_ENABLED === "true" && user.role === "ATHLETE" ? "/journey/today" : "/training") : matchToday ? "/training" : "/recovery";
  const timeline=week.map(({date:key,offset})=>({
    date:new Date(key+"T12:00:00Z"),offset,
    workouts:scheduled.filter(w=>(w.scheduledAt??w.startedAt)&&localDateKey((w.scheduledAt??w.startedAt)!,daily.timeZone)===key)
      .map(w=>({...w,title:displayWorkoutTitle(w.title),completed:Boolean(w.completedAt)}))
  }));

  const coachPanel = <aside className="bd-coach-signal">
        <span className="bd-kicker"><span className="bd-signal"/><Copy text="COACH"/></span>
        <h2>{coach || brief?.coach.name || <Copy text="Deine Betreuung"/>}</h2>
        {recommendation && <><span className="bd-kicker"><Copy text="HEUTE WICHTIG"/></span><strong><Copy text={recommendation.title}/></strong><p><Copy text={recommendation.action}/></p></>}
        {!recommendation && brief && <><strong><Copy text={brief.title}/></strong>{brief.body && <p className="bd-brief-excerpt"><Copy text={brief.body}/></p>}</>}
        {!recommendation && !brief && <p><Copy text="Halte fest, wie du dich fühlst. Dein Tagescheck hilft bei der nächsten Einheit."/></p>}
        <div className="bd-signal-actions">
          <Link prefetch={false} className="bd-text-link" href="/coach"><Copy text="Zum Coach"/></Link>
          {!(preference.enabled && preference.mode === "WOMEN" && !daily.today.hasCheckIn) && <Link prefetch={false} className="bd-text-link" href={daily.today.hasCheckIn ? dayPlan : "/daily-check"}><Copy text={daily.today.hasCheckIn ? "Tagesplan" : "Tagescheck"}/></Link>}
        </div>
      </aside>;

  if (preference.enabled && preference.mode === "WOMEN") {
    const training = await womenTrainingContext(user.id, daily.date, daily.today.energy, cycle.enabled);
    return <>
      {process.env.CELEBRATIONS_ENABLED === "true" && <CelebrationOverlay/>}
      <WomenDashboard name={user.name} date={daily.date} goals={goals.map(({type}) =>
        JOURNEY_ONBOARDING_GOALS.find(item => item.slug === type)?.label ?? type)}
        level={daily.journey.confirmedLevel ? displayJourneyLevel(daily.journey.confirmedLevel) : null}
        energy={daily.today.energy} sleep={daily.today.sleepHours} completed={daily.plan.completed} scheduled={daily.plan.scheduled}
        cycleEnabled={cycle.enabled} cycleDay={cycle.forecast?.day ?? null} journalEnergy={training.journalEnergy} guidance={training.guidance}
        workoutTitle={workout ? displayWorkoutTitle(workout.title) : daily.plan.status === "DONE" ? "Training erledigt." : "Plane dein Training."}
        workoutHref={workout ? "/training/" + workout.id : dayPlan}
        workoutAction={workout ? (workout.startedAt ? "Training fortsetzen" : "Einheit öffnen") : "Zum Trainingsplan"}
        timeline={<RhythmHorizon days={timeline} timeZone={daily.timeZone}/>} coaching={coachPanel}/>
    </>;
  }

  return <main className="bd-field bd-start" data-bd-screen="start">
    {process.env.CELEBRATIONS_ENABLED === "true" && <CelebrationOverlay/>}
    <section className="bd-cockpit">
      <div className="bd-cockpit-track" aria-hidden="true">
        <svg viewBox="0 0 620 410" fill="none" preserveAspectRatio="xMidYMid slice">
          <path className="track-fill" d="M-50 342h344c138 0 216-72 216-178S432-15 294-15H-50z"/>
          <path d="M-50 388h350c159 0 250-96 250-224S459-60 300-60H-50M-50 364h350c147 0 226-84 226-200S447-36 300-36H-50M-50 340h350c135 0 202-72 202-176S435-12 300-12H-50M-50 316h350c123 0 178-60 178-152S423 12 300 12H-50M-50 292h350c111 0 154-48 154-128S411 36 300 36H-50M-50 268h350c99 0 130-36 130-104S399 60 300 60H-50"/>
          <path className="track-marker" d="M405 260l73 113M489 204l55 20M352 264l10 121"/>
        </svg>
      </div>
      <div className="bd-cockpit-content">
        <div className="bd-cockpit-identity">
          <span className="bd-kicker"><span className="bd-signal"/><Copy text="DEIN TAG"/></span>
          <time dateTime={daily.date}><LocalizedValue value={today} format="toLocaleDateString" options={{weekday:"short", day:"numeric", month:"short", timeZone:"UTC"}}/></time>
        </div>
        <p className="bd-cockpit-name">{user.name || <Copy text="Athlet"/>}</p>
        <span className="bd-kicker bd-cockpit-next"><Copy text={workout ? (workout.startedAt ? "LAUFENDE EINHEIT" : "NÄCHSTE EINHEIT") : "DEIN NÄCHSTER SCHRITT"}/></span>
        <h1><Copy text={workout ? displayWorkoutTitle(workout.title) : matchToday ? "Wettkampfvorbereitung." : (daily.plan.status === "DONE" ? "Training erledigt." : "Heute steht Regeneration an.")}/></h1>
        {workout && <p className="bd-cockpit-meta">
          {workout.scheduledAt && <LocalizedValue value={workout.scheduledAt} options={{weekday:"short", hour:"2-digit", minute:"2-digit", timeZone:daily.timeZone}}/>}
          {workout.scheduledAt && " · "}{workout._count.exercises} <Copy text={workout._count.exercises===1?"Übung":"Übungen"}/>
        </p>}
        {!workout&&next?.scheduledAt&&<Link className="bd-text-link" href={"/training/"+next.id}><Copy text="Nächster Termin"/> · <LocalizedValue value={next.scheduledAt} options={{weekday:"short",day:"numeric",month:"short",timeZone:daily.timeZone}}/></Link>}
        <Link prefetch={false} className="bd-action" href={workout ? "/training/" + workout.id : dayPlan}>
          <Copy text={workout ? (workout.startedAt ? "Training fortsetzen" : "Einheit öffnen") : matchToday ? "Vorbereitung öffnen" : "Recovery öffnen"}/>
          <span className="bd-action-mark" aria-hidden="true"/>
        </Link>
      </div>
      <dl className="bd-cockpit-rail">
        <div className="bd-today-score"><dt><Copy text="BD SCORE"/></dt><dd><Link prefetch={false} href="/performance">{daily.profile.value ?? "—"}</Link><small>/ 100</small></dd><span><Copy text={daily.profile.quality === "PRELIMINARY" ? "Vorläufig · Daten unvollständig" : daily.profile.value == null ? "Noch keine Messdaten" : "Leistungsprofil"}/></span></div>
        <div><dt><Copy text="ZIEL"/></dt><dd><Link href="/performance/goals">{context?.targetScore!=null? <>{context.targetScore} / 100</>:<Copy text={goalLabel ?? "Offen"}/>}</Link></dd></div>
        <div><dt><Copy text="BESTÄTIGTE STUFE"/></dt><dd>{daily.journey.confirmedLevel ? displayJourneyLevel(daily.journey.confirmedLevel) : <Copy text="Einstufung offen"/>}</dd></div>
      </dl>
    </section>
    <section className="bd-daily-goals" aria-label="Tagesziele">
      <header><span className="bd-kicker"><Copy text="TAGESZIELE"/></span><strong><Copy text="Was heute noch zählt"/> · {dailyGoalsCompleted} / 3</strong><Link href="/dashboard/goals" className="bd-text-link"><Copy text="Tagesziele bearbeiten"/></Link></header>
      <ol>
        <li className={daily.today.hasCheckIn ? "done" : ""}><span aria-hidden="true">{daily.today.hasCheckIn ? "✓" : "○"}</span><div><strong><Copy text="Tagescheck"/></strong><small><Copy text={daily.today.hasCheckIn ? "Erfasst" : "Noch offen"}/></small></div><Link href="/daily-check"><Copy text={daily.today.hasCheckIn ? "Ansehen" : "Starten"}/></Link></li>
        <li className={stepsToday != null && stepsToday >= stepTarget ? "done" : ""}><span aria-hidden="true">{stepsToday != null && stepsToday >= stepTarget ? "✓" : "○"}</span><div><strong><Copy text="Bewegungsziel"/></strong><small>{stepsToday == null ? <Copy text="Keine Messung verfügbar"/> : <><LocalizedValue value={stepsToday}/> / <LocalizedValue value={stepTarget}/> <Copy text="Schritte"/></>}</small></div><Link href="/recovery"><Copy text="Recovery"/></Link></li>
        <li className={activeRecovery?"done":""}><span aria-hidden="true">{activeRecovery?"✓":"○"}</span><div><strong><Copy text="Aktive Regeneration"/></strong><small><Copy text={activeRecovery?"Erfasst":"Noch offen"}/></small></div><Link href="/recovery#aktive-regeneration"><Copy text="Öffnen"/></Link></li>
      </ol>
    </section>

    <div className="bd-start-below">
      <RhythmHorizon days={timeline} timeZone={daily.timeZone}/>
      {coachPanel}
    </div>


    <footer className="bd-field-links">
      <Link prefetch={false} href="/performance"><Copy text="Performance"/></Link>
      <Link prefetch={false} href="/focus"><Copy text="BE FOCUSED"/></Link>
      <Link prefetch={false} href="/community"><Copy text="Gemeinschaft"/></Link>
      {process.env.MILESTONES_ENABLED === "true" && <Link prefetch={false} href="/milestones"><Copy text="Meilensteine"/></Link>}
      {cycle.enabled && <Link prefetch={false} href="/cycle"><Copy text="Privater Zykluskalender"/></Link>}
    </footer>
  </main>;
}
