
import {Copy,LocalizedValue} from "../components/Locale";


import Link from "next/link";
import {requireUser} from "../../lib/auth";
import {prisma} from "../../lib/db";
import {hasFeature} from "../../lib/entitlements";
import LifestyleClient from "./LifestyleClient";
export const dynamic="force-dynamic";
const avg=(xs:number[])=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;

export default async function Lifestyle(){
  const user=await requireUser();
  const advanced=await hasFeature(user.subscriptionTier,"sleep_advanced");
  const since30=new Date(Date.now()-30*86400000);
  const since7=new Date(Date.now()-7*86400000);
  const [wearables,checks,nextWorkout,score,context]=await Promise.all([
    prisma.wearableDaily.findMany({where:{userId:user.id,date:{gte:since30}},orderBy:{date:"desc"}}),
    prisma.dailyCheck.findMany({where:{userId:user.id,date:{gte:since30}},orderBy:{date:"desc"}}),
    prisma.workout.findFirst({where:{userId:user.id,completedAt:null,scheduledAt:{gte:new Date()}},orderBy:{scheduledAt:"asc"}}),
    prisma.scoreSnapshot.findFirst({where:{userId:user.id},orderBy:{date:"desc"}}),
    prisma.athleteContext.findUnique({where:{userId:user.id},select:{stepTarget:true}})
  ]);
  const latest=wearables[0];
  const stageObject=latest?.sleepStages&&typeof latest.sleepStages==="object"&&!Array.isArray(latest.sleepStages)?latest.sleepStages as Record<string,unknown>:null;
  const stageMetric=(key:string)=>{const value=stageObject?.[key];return typeof value==="number"&&Number.isFinite(value)?value:null};
  const deepPercent=stageMetric("deepPercent"),lightPercent=stageMetric("lightPercent"),awakenings=stageMetric("awakenings"),averageSleepHr=stageMetric("averageSleepHr"),currentHeartRate=stageMetric("currentHeartRate"),sleepTargetMinutes=stageMetric("sleepTargetMinutes");
  const rhrHistory=wearables.filter(x=>x.restingHr!=null).slice(0,7).reverse();
  const sleep7=wearables.filter(x=>x.date>=since7).map(x=>x.sleepMinutes).filter((v):v is number=>v!=null).map(v=>v/60);
  const sleep30=wearables.map(x=>x.sleepMinutes).filter((v):v is number=>v!=null).map(v=>v/60);
  const s7=avg(sleep7),s30=avg(sleep30);
  const sleepScore=s7==null?null:Math.max(0,Math.min(100,Math.round(s7/8*100)));
  const steps=latest?.steps??checks[0]?.steps??null;
  const stepTarget=context?.stepTarget??10000;
  const stepPct=steps==null?0:Math.min(100,Math.round(steps/stepTarget*100));
  const sleepText=latest?.sleepMinutes
    ? Math.floor(latest.sleepMinutes/60)+":"+String(latest.sleepMinutes%60).padStart(2,"0")
    : checks[0]?.sleepHours
      ? String(checks[0].sleepHours)+" h"
      : "—";
  const line=score?.recovery!=null&&score.recovery<60
    ? "Regeneration gehört zum Training. Erhole dich bewusst."
    : nextWorkout
      ? "Den Plan für heute erfüllen. Das macht den Unterschied."
      : "Beständigkeit schlägt Motivation.";
  const ringBackground="conic-gradient(var(--volt) 0 "+stepPct+"%,rgba(255,255,255,.07) "+stepPct+"% 100%)";

  return <main className="sub-shell">
    <header className="sub-top"><Link href="/dashboard" className="brand">BE <span>DIFFERENT</span></Link></header>
    <section className="page-hero compact-hero">
      <div><span className="eyebrow"><Copy text={"REGENERATION"}/></span><h1><Copy text={"Regeneration ist Teil der Leistung."}/></h1><p><Copy text={"Schlaf, Aktivität und Fokus ergänzen das Training, ohne daraus medizinische Diagnosen abzuleiten."}/></p></div>
      <div className="hero-stat"><span><Copy text={"REGENERATION"}/></span><strong>{score?.recovery??"—"}</strong><small><Copy text={"TRAININGSSIGNAL"}/></small></div>
    </section>
    <section className="lifestyle-grid">
      <article className="panel rested-card">
        <span className="eyebrow"><Copy text={"SCHLAF"}/></span><h2><Copy text={"Schlaf"}/></h2>
        <div className="sleep-number"><strong>{sleepText}</strong><span><Copy text={"LETZTE NACHT"}/></span></div>
        {advanced?<><div className="body-stats">
          <div><span><Copy text={"SCHLAFWERT"}/></span><strong>{sleepScore??"—"}</strong><small><Copy text={"0 bis 100"}/></small></div>
          <div><span><Copy text={"ZIEL"}/></span><strong>{sleepTargetMinutes?Math.round(sleepTargetMinutes/60*10)/10:8} h</strong><small><Copy text={"Schlafziel"}/></small></div>
          <div><span><Copy text={"TIEFSCHLAF"}/></span><strong>{deepPercent==null?"—":deepPercent+"%"}</strong><small><Copy text={"Letzte Nacht"}/></small></div>
          <div><span><Copy text={"LEICHTSCHLAF"}/></span><strong>{lightPercent==null?"—":lightPercent+"%"}</strong><small><Copy text={"Letzte Nacht"}/></small></div>
          <div><span><Copy text={"AUFWACHEN"}/></span><strong>{awakenings??"—"}</strong><small><Copy text={"Letzte Nacht"}/></small></div>
          <div><span><Copy text={"Ø SCHLAF HR"}/></span><strong>{averageSleepHr==null?"—":averageSleepHr+" bpm"}</strong><small><Copy text={"Im Schlaf"}/></small></div>
          <div><span><Copy text={"RUHEPULS"}/></span><strong>{latest?.restingHr==null?"—":Math.round(latest.restingHr)+" bpm"}</strong><small><Copy text={"Heute"}/></small></div>
          <div><span><Copy text={"PULS JETZT"}/></span><strong>{currentHeartRate==null?"—":currentHeartRate+" bpm"}</strong><small><Copy text={"Momentaufnahme"}/></small></div>
        </div>
        {rhrHistory.length>1?<div className="bd-rhr-trend"><div className="bd-rhr-trend-head"><span><Copy text={"7 TAGE RUHEPULS"}/></span><strong>{latest?.restingHr==null?"—":Math.round(latest.restingHr)+" bpm"}</strong></div><div className="bd-rhr-bars">{rhrHistory.map((x,i)=><i key={x.id} style={{height:Math.max(12,Math.min(58,12+((x.restingHr??55)-50)*2))}}><span>{Math.round(x.restingHr??0)}</span></i>)}</div></div>:null}
        <p className="muted"><Copy text={s7==null?"Für einen Schlaftrend fehlen noch Schlafdaten.":s7<7?"Schlaf liegt aktuell unter deinem Ziel. Heute Abend früher runterfahren und die nächste Belastung im Kontext deiner Regeneration betrachten.":"Dein Schlaftrend ist stabil. Regelmäßigkeit beibehalten."}/></p></>:<div className="locked-copy"><p className="muted"><Copy text={"KOSTENLOS zeigt die Schlafdauer. Qualität, Trend und persönliche Tipps sind PRO."}/></p><Link href="/pricing" className="secondary"><Copy text={"PRO TESTEN"}/></Link></div>}
      </article>
      <article className="panel active-card">
        <span className="eyebrow"><Copy text={"AKTIVITÄT"}/></span><h2><Copy text={"Heute bewegen."}/></h2>
        <div className="activity-ring" style={{background:ringBackground}}><div><strong>{steps==null?<Copy text="Keine Messung"/>:<LocalizedValue value={steps} format="toLocaleString"/>}</strong><small><Copy text={"SCHRITTE"}/></small></div></div>
        <div className="body-stats"><div><span><Copy text={"AKTIVE KCAL"}/></span><strong>{latest?.activeCalories==null?<Copy text="Keine Messung"/>:Math.round(latest.activeCalories)}</strong></div><div><span>VO2MAX</span><strong>{advanced?latest?.vo2max??<Copy text="Keine Messung"/>:"PRO"}</strong></div></div>
      </article>
      <LifestyleClient/>
      <article className="panel different-line"><span className="eyebrow"><Copy text={"TAGESIMPULS"}/></span><blockquote>“{line}”</blockquote><Link className="secondary" href="/daily-check"><Copy text={"TAGESCHECK"}/></Link></article>
    </section>
  </main>;
}
