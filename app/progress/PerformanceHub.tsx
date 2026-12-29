import Link from "next/link";
import {requireUser} from "../../lib/auth";
import {prisma} from "../../lib/db";
import {hasFeature} from "../../lib/entitlements";
import {getDailyProfile} from "../../lib/daily-profile-service";
import {Copy, LocalizedValue} from "../components/Locale";
import ProgressClient from "./ProgressClient";
import BeforeAfter from "./BeforeAfter";
import ScoreTrace from "./ScoreTrace";
import {scoreQuality} from "../../lib/score-view";
import {getPersonalRecords} from "../../lib/personal-records";

export const dynamic = "force-dynamic";

const pillarExplanations = {
  strength: "Leistungstests, Referenznormen und mehrwöchige Trainingsdaten.",
  endurance: "Leistungstests, Referenznormen und mehrwöchige Trainingsdaten.",
  athleticism: "Leistungstests, Referenznormen und mehrwöchige Trainingsdaten.",
  mobility: "Leistungstests, Referenznormen und mehrwöchige Trainingsdaten.",
  recovery: "Schlaf, persönliche HRV- und Ruhepuls-Trends sowie dein Befinden.",
  fuel: "Erfasste Ernährung, Protein- und Trinkmengen.",
  consistency: "Planerfüllung und Tageschecks der letzten sieben Tage.",
} as const;

export default async function PerformanceHub() {
  const user = await requireUser();
  const milestones = process.env.MILESTONES_ENABLED === "true";
  const [daily, metrics, photos, details, timeline, completed, awards, personalRecords] = await Promise.all([
    getDailyProfile(user.id),
    prisma.bodyMetric.findMany({where:{userId:user.id},orderBy:[{date:"desc"},{createdAt:"desc"}],take:30}),
    prisma.mediaAsset.findMany({
      where:{relatedUserId:user.id,kind:"PROGRESS_PHOTO"},orderBy:{createdAt:"desc"},take:user.subscriptionTier==="FREE"?3:60,select:{id:true,createdAt:true,captureOrientation:true,coachVisible:true},
    }),
    hasFeature(user.subscriptionTier,"score_details"),
    hasFeature(user.subscriptionTier,"performance_timeline"),
    prisma.workout.count({where:{userId:user.id,completedAt:{not:null}}}),
    milestones ? prisma.milestoneAward.findMany({where:{userId:user.id},orderBy:{achievedAt:"desc"},take:4}) : Promise.resolve([]),
    getPersonalRecords(user.id),
  ]);
  const [scores, tests] = await Promise.all([
    prisma.scoreSnapshot.findMany({
      where:{userId:user.id,completeness:{gt:0}},orderBy:{date:"desc"},take:details?120:1,select:{date:true,total:true,completeness:true,strength:true,endurance:true,athleticism:true,mobility:true,recovery:true,fuel:true,consistency:true},
    }),
    timeline ? prisma.performanceTest.findMany({where:{userId:user.id},include:{results:true},orderBy:{completedAt:"desc"},take:30}) : Promise.resolve([]),
  ]);
  const profile = daily.profile;
  const latestScore = scores[0] ?? null;
  const history = scores.slice().reverse();
  const quality = scoreQuality(latestScore, history);
  const measurements = [
    {label:"Gewicht",unit:"kg",entry:metrics.find(m=>m.weightKg!=null),key:"weightKg"},
    {label:"Taille",unit:"cm",entry:metrics.find(m=>m.waistCm!=null),key:"waistCm"},
    {label:"Brust",unit:"cm",entry:metrics.find(m=>m.chestCm!=null),key:"chestCm"},
  ] as const;

  return <main className="bd-field bd-progress-wall" data-bd-screen="progress">
    <section className="bd-performance-board">
      <header>
        <span className="bd-kicker"><Copy text="ATHLETENPROFIL"/></span>
        <h1><Copy text="Deine Entwicklung"/></h1>
      </header>
      <div className="bd-scoreboard">
        <div className="bd-scoreboard-value">
          <span className="bd-kicker"><Copy text="BD SCORE"/></span>
          <div><strong>{profile.value ?? "—"}</strong>{profile.value != null && <span>/ 100</span>}</div>
          <p><Copy text={profile.value == null ? "Noch kein Messwert" : quality.status === "PRELIMINARY" ? "Vorläufiges Leistungsprofil" : "Langfristiges Leistungsprofil"}/></p>
          {profile.value != null && <span className={quality.status === "COMPLETE" ? "bd-score-quality complete" : "bd-score-quality"}><Copy text={quality.status === "COMPLETE" ? "VOLLSTÄNDIG ERFASST" : "VORLÄUFIG · DATEN UNVOLLSTÄNDIG"}/></span>}
          {quality.missingPillars.length > 0 && <p className="bd-score-missing"><Copy text="Fehlende Bereiche"/> · {quality.missingPillars.map(p => ({strength:"Kraft",endurance:"Ausdauer",athleticism:"Athletik",mobility:"Beweglichkeit",recovery:"Recovery",fuel:"Ernährung",consistency:"Konstanz"}[p])).join(", ")}</p>}
          {profile.recordedDate && <span className="bd-kicker"><Copy text="Messstand"/> <LocalizedValue value={new Date(profile.recordedDate+"T00:00:00Z")} format="toLocaleDateString" options={{timeZone:"UTC"}}/></span>}
          {profile.freshness === "OLD" && <span className="bd-kicker"><Copy text="Älterer Messwert"/></span>}
        </div>
        {details && scores.length ? <ScoreTrace points={history} today={new Date(daily.date+"T00:00:00Z")}/> :
          <div className="bd-scoreboard-note">
            <span className="bd-kicker"><Copy text="MESSREIHE"/></span>
            <h2><Copy text={details ? "Dein erster Messpunkt" : "Verlauf mit PRO"}/></h2>
            <p><Copy text={details ? "Sobald ein Messwert vorliegt, beginnt hier dein Verlauf." : "Mit PRO kannst du deine Messwerte im Zeitverlauf vergleichen."}/></p>
            {!details && <Link prefetch={false} href="/pricing" className="bd-text-link"><Copy text="Leistungsdetails mit PRO"/></Link>}
          </div>}
      </div>
    </section>
    <section className="bd-performance-tabs" aria-label="Leistungsbereiche"><Link className="active" href="/performance"><Copy text="Digital Twin"/></Link><a href="#entwicklung"><Copy text="Entwicklung"/></a><a href="#koerper"><Copy text="Körper"/></a></section>
    <section id="entwicklung" className="bd-performance-summary">
      <header><span className="eyebrow"><Copy text="DIGITAL TWIN · BD SCORE"/></span><h2><Copy text="Dein Leistungsprofil"/></h2><p><Copy text="Fehlende Messwerte bleiben sichtbar. Ein Bereich ohne Messgrundlage wird nicht als schlechte Leistung bewertet."/></p></header>
      {details ? <>
        <div className="bd-pillar-list">
          {([['strength','Kraft'],['endurance','Ausdauer'],['athleticism','Athletik'],['mobility','Beweglichkeit'],['recovery','Recovery'],['fuel','Ernährung'],['consistency','Konstanz']] as const).map(([key,label])=>{const n=latestScore?.[key]??null;return <div key={key}><span><Copy text={label}/></span><strong>{n == null ? "—" : n}</strong><small>{n == null ? <Copy text="Noch nicht erfasst"/> : <Copy text="Punkte · Berechnung aus deinen Daten"/>}</small><details><summary><Copy text="Berechnung verstehen"/></summary><p><Copy text={pillarExplanations[key]}/></p><p><Copy text="Fehlende Daten bleiben leer und werden nicht als schlechte Leistung bewertet."/></p></details></div>})}
        </div>
        <div className="bd-performance-explanation"><strong><Copy text="Prognose"/></strong>{quality.projectionAllowed ? <p><Copy text="Eine Trendprojektion ist mit den vorhandenen, vergleichbaren Messpunkten verfügbar."/></p> : <p><Copy text={quality.projectionPolicy === "UNAPPROVED" ? "Noch keine Prognose. Die Produktregel für ausreichende Daten ist noch nicht freigegeben." : "Noch keine Prognose. Dafür braucht es vergleichbare Messpunkte an unterschiedlichen Tagen."}/></p>}</div>
      </> : <div className="bd-performance-explanation"><strong><Copy text="Einzelwerte und Erklärungen sind PRO."/></strong><p><Copy text="FREE zeigt deinen aktuellen Gesamtwert. PRO zeigt alle Leistungsbereiche, deren Verlauf und die Erklärungen dahinter."/></p></div>}
    </section>
    <section className="bd-evidence-wall">
      <header className="bd-evidence-head"><h2><Copy text="Deine Nachweise"/></h2><Link href="/training#verlauf" className="bd-text-link"><Copy text="Trainingsverlauf"/> · {completed}</Link></header>
      <dl id="koerper" className="bd-measure-strip">
        {measurements.map(({label,unit,entry,key})=><div key={key}>
          <dt><Copy text={label}/></dt>
          <dd>{entry?<><LocalizedValue value={entry[key]} options={{maximumFractionDigits:1}}/> <small>{unit}</small></>:"—"}</dd>
          {entry&&<time><LocalizedValue value={entry.date} format="toLocaleDateString" options={{timeZone:"UTC"}}/></time>}
        </div>)}
      </dl>
      {milestones && <section className="bd-achievement-log">
        <div><h3><Copy text="Meilensteine"/></h3><Link prefetch={false} className="bd-text-link" href="/milestones"><Copy text="Alle Meilensteine"/></Link></div>
        {awards.length ? <ol>{awards.map(award => <li key={award.id}>
          <time><LocalizedValue value={award.achievedAt} format="toLocaleDateString" options={{day:"numeric",month:"short",timeZone:daily.timeZone}}/></time><strong><Copy text={award.title}/></strong>
        </li>)}</ol> : <p><Copy text="Deine verdienten Meilensteine erscheinen hier."/></p>}
      </section>}
      <section className="bd-test-ledger">
        <div><h3><Copy text="Leistungstests"/></h3><Link prefetch={false} className="bd-text-link" href="/tests"><Copy text="Zu den Leistungstests"/></Link></div>
        {timeline && tests.length ? <ol>{tests.map(test=><li key={test.id}>
          <time><LocalizedValue value={test.completedAt} format="toLocaleDateString" options={{timeZone:daily.timeZone}}/></time>
          <div><strong><Copy text={test.name}/></strong>
            <p>{test.results.map(result=><span key={result.id}><Copy text={result.metric}/> <b><LocalizedValue value={result.value}/> {result.unit}</b></span>)}</p></div>
        </li>)}</ol> : <p><Copy text={timeline ? "Noch kein Leistungstest gespeichert." : "Den vollständigen Testverlauf siehst du mit PRO."}/></p>}
      </section>
      <section className="bd-record-ledger" id="persoenliche-rekorde"><div><h3><Copy text="Persönliche Rekorde"/></h3><span className="eyebrow"><Copy text="AUS ABGESCHLOSSENEN EINHEITEN"/></span></div>{personalRecords.length ? <ol>{personalRecords.map(record=><li key={record.exerciseId}><strong><Copy text={record.exerciseName}/></strong><span>{record.value.toLocaleString("de-DE",{maximumFractionDigits:1})} {record.unit}</span><time><LocalizedValue value={record.achievedAt} format="toLocaleDateString" options={{day:"numeric",month:"short",timeZone:daily.timeZone}}/></time></li>)}</ol> : <p><Copy text="Deine persönlichen Rekorde erscheinen nach abgeschlossenen und gespeicherten Sätzen."/></p>}</section>
      {photos.length >= 2 && <BeforeAfter photos={photos.map(photo=>({id:photo.id,createdAt:photo.createdAt.toISOString(),captureOrientation:photo.captureOrientation}))}/>}
      <details className="bd-record-tools">
        <summary><Copy text="Maße oder Fortschrittsfoto hinzufügen"/></summary>
        <ProgressClient/>
      </details>
    </section>
  </main>;
}
