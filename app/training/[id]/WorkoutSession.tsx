"use client";
import CoachAudioControls from "../../components/CoachAudioControls";
import {Copy,ExerciseName,useT} from "../../components/Locale";
import {useCoachVoice} from "../../components/useCoachVoice";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";

type Ex={id:string;exerciseId:string;targetSets:number;targetReps:string|null;targetRpe:number|null;restSeconds:number;exercise:{id:string;nameDe:string;nameEn?:string|null;equipment:string|null;coachCue1:string|null;coachCue2:string|null;coachCue3:string|null;imageStart:string|null;imageMiddle:string|null;imageEnd:string|null;videoUrl:string|null}};
type S={exerciseId:string;setNumber:number;reps:number|null;weightKg:number|null;rpe:number|null;durationS?:number|null;distanceM?:number|null};
function queueOffline(url:string,body:unknown){const key="bd_outbox";const list=JSON.parse(localStorage.getItem(key)||"[]");list.push({url,body,createdAt:Date.now()});localStorage.setItem(key,JSON.stringify(list));}
async function flushOffline(){const key="bd_outbox";const list=JSON.parse(localStorage.getItem(key)||"[]");const remaining=[];for(const item of list){try{const r=await fetch(item.url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(item.body)});if(!r.ok)remaining.push(item);}catch{remaining.push(item);}}localStorage.setItem(key,JSON.stringify(remaining));return remaining.length;}

export default function WorkoutSession({workoutId,exercises,existing,previous,startedAt=null,completedAt=null,completed=false}:{completedAt?:Date|string|null;completed?:boolean;workoutId:string;exercises:Ex[];existing:S[];previous:S[];startedAt?:Date|string|null}){
  const t=useT();
  const voice=useCoachVoice("COOL_DOWN");
  const [cooldown,setCooldown]=useState(false);
  const initial=useMemo(()=>new Map(existing.map(s=>[`${s.exerciseId}:${s.setNumber}`,s])),[existing]);
  const previousMap=useMemo(()=>new Map(previous.map(s=>[`${s.exerciseId}:${s.setNumber}`,s])),[previous]);
  const [error,setError]=useState("");
  const [saved,setSaved]=useState(initial);const [busy,setBusy]=useState("");const [completeBusy,setCompleteBusy]=useState(false);
  const [rest,setRest]=useState<{seconds:number;total:number}|null>(null);
  const [elapsed,setElapsed]=useState(()=>startedAt&&completedAt?Math.max(0,Math.floor((+new Date(completedAt)- +new Date(startedAt))/1000)):0);
  const totalSets=useMemo(()=>exercises.reduce((total,exercise)=>total+exercise.targetSets,0),[exercises]);
  const completedSets=useMemo(()=>Array.from(saved.values()).filter(set=>(set.reps??0)>0||(set.durationS??0)>0||(set.distanceM??0)>0).length,[saved]);

  useEffect(()=>{if(completed)return;fetch(`/api/workouts/${workoutId}`,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({action:"start"})}).catch(()=>undefined);const online=()=>{void flushOffline()};window.addEventListener("online",online);void flushOffline();return()=>window.removeEventListener("online",online)},[workoutId,completed]);
  useEffect(()=>{if(!rest||rest.seconds<=0)return;const timer=window.setInterval(()=>setRest(x=>x?{...x,seconds:Math.max(0,x.seconds-1)}:x),1000);return()=>clearInterval(timer)},[rest]);
  useEffect(()=>{
    if(completed)return;
    const start=startedAt?new Date(startedAt).getTime():Date.now();
    const tick=()=>setElapsed(Math.max(0,Math.floor((Date.now()-start)/1000)));
    tick();
    const timer=window.setInterval(tick,1000);
    return()=>clearInterval(timer);
  },[completed,startedAt,workoutId]);

  async function saveSet(exerciseId:string,setNumber:number,restSeconds:number,form:HTMLFormElement){
    if(completed)return;setError("");const data=new FormData(form);const key=`${exerciseId}:${setNumber}`;setBusy(key);
    const payload={exerciseId,setNumber,reps:data.get("reps")?Number(data.get("reps")):undefined,durationS:data.get("durationS")?Number(data.get("durationS")):undefined,weightKg:data.get("weightKg")?Number(data.get("weightKg")):undefined,rpe:Number(data.get("rpe"))||undefined};
    if(!payload.reps&&!payload.durationS&&!payload.weightKg){setBusy("");return;}
    try{const response=await fetch(`/api/workouts/${workoutId}/sets`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});if(!response.ok){const body=await response.json().catch(()=>({}));setError(body.error||t("Satz konnte nicht gespeichert werden."));setBusy("");return;}const json=await response.json();setSaved(old=>{const next=new Map(old);next.set(key,json.set);return next})}
    catch{queueOffline(`/api/workouts/${workoutId}/sets`,payload);setSaved(old=>{const next=new Map(old);next.set(key,payload as S);return next})}
    if(navigator.vibrate)navigator.vibrate(35);setBusy("");setRest({seconds:restSeconds,total:restSeconds});
  }
  async function finish(){
    if(completed)return;setError("");
    if(completedSets<totalSets&&!window.confirm(t("Einige Sätze sind noch offen. Trotzdem abschließen?")))return;
    const value=window.prompt(t("Wie hart war die Einheit? RPE von 1 bis 10"),"8");const rpe=Number(value);if(!Number.isInteger(rpe)||rpe<1||rpe>10)return;
    setCompleteBusy(true);
    try{if(await flushOffline()>0){setError(t("Offline gespeicherte Sätze konnten noch nicht synchronisiert werden."));return;}const response=await fetch(`/api/workouts/${workoutId}`,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({action:"complete",rpe})});if(response.ok){if(navigator.vibrate)navigator.vibrate([70,50,120]);if(!voice.ready||voice.enabled||voice.libraryError){setCooldown(true);if(voice.item?.locale===voice.locale)voice.play()}else window.location.href="/dashboard";}else{const body=await response.json().catch(()=>({}));setError(body.error||t("Training konnte nicht abgeschlossen werden."));}}catch{setError(t("Keine Verbindung. Deine Einheit wurde noch nicht abgeschlossen."));}finally{setCompleteBusy(false);}
  }
  if(cooldown)return <section className="panel" style={{padding:24}}><h2><Copy text="Abwärmen"/></h2><CoachAudioControls voice={voice}/><button className="primary" onClick={()=>{voice.stop();window.location.href="/dashboard"}}><Copy text="Weiter"/></button></section>;
  return <>
    {error&&<p role="alert">{t(error)}</p>}
    <div className="session-progress-bar"><span><Copy text={completed?"ABGESCHLOSSEN":"AKTIVES TRAINING"}/></span><strong>{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,"0")}</strong><small>{completedSets} / {totalSets} <Copy text="Sätze"/></small></div>
    {rest&&rest.seconds>0&&<div className="rest-timer"><span><Copy text="PAUSE"/></span><strong>{Math.floor(rest.seconds/60)}:{String(rest.seconds%60).padStart(2,"0")}</strong><button onClick={()=>setRest(null)}><Copy text="ÜBERSPRINGEN"/></button></div>}
    <div className="session-list">{exercises.map(we=>{
      const equipment=we.exercise.equipment?.trim().replace(/^(keine|kein|none|bodyweight|eigengewicht)$/i,"");
      return <article className="panel session-exercise" key={we.id}>
      <div className="panel-head"><div><span className="eyebrow">{we.exercise.id.replace(/[-\u2010-\u2015]/g," ")}</span><h2><ExerciseName exercise={we.exercise}/></h2><p className="muted">{equipment||<Copy text="Eigengewicht"/>}<Copy text=" · Ziel "/>{we.targetReps||<Copy text="frei"/>} · RPE {we.targetRpe||<Copy text="Keine Angabe"/>}</p></div><Link className="tag" href={`/exercise/${we.exercise.id}`}><Copy text="TECHNIK ↗"/></Link></div>
      <div className="workout-media-mini">{[we.exercise.imageStart,we.exercise.imageMiddle,we.exercise.imageEnd].map((src,i)=>src?<img key={src} src={src} alt={t(["Start","Mitte","Ende"][i])}/>:<div key={i}><Copy text={["BEGINNEN","MITTE","ENDE"][i]}/></div>)}</div>
      <div className="cue-row">{[we.exercise.coachCue1,we.exercise.coachCue2,we.exercise.coachCue3].filter(Boolean).map(c=><span key={c!}>{c}</span>)}</div>
      <details className="rpe-help"><summary><Copy text="RPE erklären"/></summary><p><Copy text="RPE 1 ist sehr leicht, RPE 10 ist maximale Anstrengung. Wähle den Wert, der zu diesem Satz passt."/></p></details>
      <div className="set-grid">{Array.from({length:we.targetSets},(_,index)=>{const n=index+1,key=`${we.exerciseId}:${n}`;const current=saved.get(key);const prior=previousMap.get(key);const duration=/sek|sec|minute/i.test(we.targetReps||"");const auto=(input:HTMLInputElement)=>{if(!completed&&input.form&&input.form.elements.namedItem(duration?"durationS":"reps") instanceof HTMLInputElement){const value=(input.form.elements.namedItem(duration?"durationS":"reps") as HTMLInputElement).value;if(value)void saveSet(we.exerciseId,n,we.restSeconds,input.form)}};return <form key={key} onSubmit={ev=>{ev.preventDefault();void saveSet(we.exerciseId,n,we.restSeconds,ev.currentTarget)}}><strong><Copy text="SATZ"/> {n}</strong><label className="brand-field"><span>{equipment?<Copy text={prior?.weightKg!=null?`${prior.weightKg} kg`:"kg"}/>:<Copy text="Eigengewicht"/>}</span><input disabled={completed} name="weightKg" type="number" step="0.5" min="0" placeholder={prior?.weightKg!=null?`${prior.weightKg} kg`:equipment?"kg":"Eigengewicht"} defaultValue={current?.weightKg??""} onBlur={ev=>auto(ev.currentTarget)}/></label><label className="brand-field"><span><Copy text={prior?.reps!=null?`${prior.reps} Wdh.`:duration?"Sekunden":"Wdh."}/></span><input disabled={completed} name={duration?"durationS":"reps"} type="number" min="0" placeholder={duration?"Sekunden":prior?.reps!=null?`${prior.reps} Wdh.`:"Wdh."} defaultValue={(duration?current?.durationS:current?.reps)??""} onBlur={ev=>auto(ev.currentTarget)}/></label><label className="brand-field"><span><Copy text={prior?.rpe!=null?`RPE ${prior.rpe}`:"RPE"}/></span><input disabled={completed} name="rpe" type="number" min="1" max="10" placeholder={prior?.rpe!=null?`RPE ${prior.rpe}`:"RPE"} defaultValue={current?.rpe??""} onBlur={ev=>auto(ev.currentTarget)}/></label><button aria-label={current?"Gespeichert":"Satz automatisch speichern"} disabled={completed||busy===key} className={current?"set-done":""}><Copy text={busy===key?"…":"✓"}/></button></form>})}</div><small className="rest-copy"><Copy text={`PAUSE · ${we.restSeconds} SEKUNDEN · Automatisch gespeichert`}/></small>
    </article>})}
    <button className="primary finish-workout" onClick={finish} disabled={completed||completeBusy}><Copy text={completed?"ABGESCHLOSSEN":completeBusy?"SPEICHERN…":"TRAINING ABSCHLIESSEN →"}/></button></div>
  </>;
}
