"use client";
import CoachAudioControls from "../../components/CoachAudioControls";
import {Copy,ExerciseName,useT} from "../../components/Locale";
import {useCoachVoice} from "../../components/useCoachVoice";
import Link from "next/link";
import {queueWebWorkout,flushWebWorkout,webWorkoutOutbox,cancelWebCompletion} from "../../../lib/web-workout-outbox";
import {useEffect,useMemo,useRef,useState} from "react";

type Ex={id:string;exerciseId:string;targetSets:number;targetReps:string|null;targetRpe:number|null;restSeconds:number;exercise:{id:string;nameDe:string;nameEn?:string|null;equipment:string|null;coachCue1:string|null;coachCue2:string|null;coachCue3:string|null;imageStart:string|null;imageMiddle:string|null;imageEnd:string|null;videoUrl:string|null}};
type S={exerciseId:string;setNumber:number;reps:number|null;weightKg:number|null;rpe:number|null;durationS?:number|null;distanceM?:number|null};
export default function WorkoutSession({ownerId,workoutId,exercises,existing,previous,startedAt=null,completedAt=null,completed=false}:{ownerId:string;completedAt?:Date|string|null;completed?:boolean;workoutId:string;exercises:Ex[];existing:S[];previous:S[];startedAt?:Date|string|null}){
  const t=useT();
  const voice=useCoachVoice("COOL_DOWN");
  const [cooldown,setCooldown]=useState(false);
  const initial=useMemo(()=>new Map(existing.map(s=>[`${s.exerciseId}:${s.setNumber}`,s])),[existing]);
  const previousMap=useMemo(()=>new Map(previous.map(s=>[`${s.exerciseId}:${s.setNumber}`,s])),[previous]);
  const [error,setError]=useState("");
  const [saved,setSaved]=useState(initial);const [busy,setBusy]=useState("");const [completeBusy,setCompleteBusy]=useState(false);
  const [rest,setRest]=useState<{seconds:number;total:number;until:number}|null>(null);
  const [hydrated,setHydrated]=useState(completed);const [queuedFinish,setQueuedFinish]=useState(false);const finishPending=useRef(false);const finishBusy=useRef(false);const saves=useRef<Promise<void>>(Promise.resolve());
  const path=`/api/workouts/${workoutId}`;
  const [elapsed,setElapsed]=useState(()=>startedAt&&completedAt?Math.max(0,Math.floor((+new Date(completedAt)- +new Date(startedAt))/1000)):0);
  const totalSets=useMemo(()=>exercises.reduce((total,exercise)=>total+exercise.targetSets,0),[exercises]);
  const completedSets=useMemo(()=>Array.from(saved.values()).filter(set=>(set.reps??0)>0||(set.durationS??0)>0||(set.distanceM??0)>0).length,[saved]);

  useEffect(()=>{
    if(completed)return;let active=true;
    function restore(){
      const entries=webWorkoutOutbox(ownerId);
      const completion=entries.some(e=>e.path===path&&e.method==="PATCH"&&e.body.action==="complete");
      finishPending.current=completion;setQueuedFinish(completion);
      setSaved(old=>{const next=new Map(old);for(const entry of entries)if(entry.path===path+"/sets")next.set(`${entry.body.exerciseId}:${entry.body.setNumber}`,entry.body);return next;});setHydrated(true);
    }
    const sync=async()=>{try{const result=await flushWebWorkout(ownerId);if(!active)return;if(result.blocked)setError(result.error||"Synchronisierung fehlgeschlagen.");if(finishPending.current&&!webWorkoutOutbox(ownerId).some(e=>e.path===path&&e.body.action==="complete"))window.location.reload();}catch(e){if(active)setError(e instanceof Error?e.message:"Synchronisierung fehlgeschlagen.");}};
    try{restore();}catch(e){setError(e instanceof Error?e.message:"Offline-Speicher konnte nicht gelesen werden.");setHydrated(true);}
    if(!startedAt&&!finishPending.current)void queueWebWorkout(ownerId,path,"PATCH",{action:"start"}).then(sync).catch(()=>setError("Offline-Speicher konnte nicht gelesen werden."));else void sync();
    const online=()=>{void sync()};window.addEventListener("online",online);return()=>{active=false;window.removeEventListener("online",online)};
  },[ownerId,path,completed,startedAt]);
  useEffect(()=>{if(!rest)return;const timer=window.setInterval(()=>setRest(x=>x?{...x,seconds:Math.max(0,Math.ceil((x.until-Date.now())/1000))}:x),500);return()=>clearInterval(timer)},[rest?.until]);
  useEffect(()=>{
    if(completed)return;
    const start=startedAt?new Date(startedAt).getTime():Date.now();
    const tick=()=>setElapsed(Math.max(0,Math.floor((Date.now()-start)/1000)));
    tick();
    const timer=window.setInterval(tick,1000);
    return()=>clearInterval(timer);
  },[completed,startedAt,workoutId]);

  function saveSet(exerciseId:string,setNumber:number,restSeconds:number,form:HTMLFormElement){
    if(completed||finishPending.current||finishBusy.current)return;setError("");const data=new FormData(form);const key=`${exerciseId}:${setNumber}`;
    const payload={exerciseId,setNumber,reps:data.get("reps")?Number(data.get("reps")):undefined,durationS:data.get("durationS")?Number(data.get("durationS")):undefined,weightKg:data.get("weightKg")?Number(data.get("weightKg")):null,rpe:data.get("rpe")?Number(data.get("rpe")):null};
    if(!((payload.reps??0)>0||(payload.durationS??0)>0)||!form.checkValidity())return;
    const work=async()=>{setBusy(key);
      try{
       await queueWebWorkout(ownerId,path+"/sets","POST",payload);
       const result=await flushWebWorkout(ownerId);
       if(result.blocked){setError(result.error||"Synchronisierung fehlgeschlagen.");return;}
       setSaved(old=>{const next=new Map(old);next.set(key,payload as S);return next});
       if(navigator.vibrate)navigator.vibrate(35);setRest({seconds:restSeconds,total:restSeconds,until:Date.now()+restSeconds*1000});
      }catch(e){setError(e instanceof Error?e.message:"Satz konnte nicht gespeichert werden.");}
      finally{setBusy("");}
    };saves.current=saves.current.then(work,work);
  }
  function confirmed(){
    if(navigator.vibrate)navigator.vibrate([70,50,120]);if(!voice.ready||voice.enabled||voice.libraryError){setCooldown(true);if(voice.item?.locale===voice.locale)voice.play()}else window.location.href="/dashboard";
  }
  async function finish(){
    if(completed||finishPending.current||finishBusy.current)return;setError("");
    if(completedSets<totalSets){setError("Bitte dokumentiere zuerst alle geplanten Sätze mit Wiederholungen, Dauer oder Distanz.");return;}
    const value=window.prompt(t("Wie hart war die Einheit? RPE von 1 bis 10"),"");if(value===null)return;
    const rpe=value.trim()?Number(value):undefined;if(rpe!==undefined&&(!Number.isInteger(rpe)||rpe<1||rpe>10))return;
    finishBusy.current=true;setCompleteBusy(true);
    try{
      await saves.current;await queueWebWorkout(ownerId,path,"PATCH",{action:"complete",rpe});finishPending.current=true;setQueuedFinish(true);
      const result=await flushWebWorkout(ownerId);
      if(!webWorkoutOutbox(ownerId).some(e=>e.path===path&&e.body.action==="complete")){finishPending.current=false;setQueuedFinish(false);confirmed();}
      else if(result.blocked)setError(result.error||"Synchronisierung fehlgeschlagen.");
    }catch(e){setError(e instanceof Error?e.message:"Training konnte nicht abgeschlossen werden.");}
    finally{finishBusy.current=false;setCompleteBusy(false);}
  }
  async function cancelCompletion(){
    try{if(await cancelWebCompletion(ownerId,path)){finishPending.current=false;setQueuedFinish(false);setError("");}else window.location.reload();}
    catch(e){setError(e instanceof Error?e.message:"Synchronisierung fehlgeschlagen.");}
  }
  if(cooldown)return <section className="panel" style={{padding:24}}><h2><Copy text="Abwärmen"/></h2><CoachAudioControls voice={voice}/><button className="primary" onClick={()=>{voice.stop();window.location.href="/dashboard"}}><Copy text="Weiter"/></button></section>;
  if(!hydrated)return <p><Copy text="Wird geladen…"/></p>;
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
      <div className="set-grid">{Array.from({length:we.targetSets},(_,index)=>{const n=index+1,key=`${we.exerciseId}:${n}`;const current=saved.get(key);const prior=previousMap.get(key);const duration=/sek|sec|minute/i.test(we.targetReps||"");const auto=(input:HTMLInputElement)=>{if(!completed&&input.form&&input.form.elements.namedItem(duration?"durationS":"reps") instanceof HTMLInputElement){const value=(input.form.elements.namedItem(duration?"durationS":"reps") as HTMLInputElement).value;if(value)void saveSet(we.exerciseId,n,we.restSeconds,input.form)}};return <form key={key} onSubmit={ev=>{ev.preventDefault();void saveSet(we.exerciseId,n,we.restSeconds,ev.currentTarget)}}><strong><Copy text="SATZ"/> {n}</strong><label className="brand-field"><span>{equipment?<Copy text={prior?.weightKg!=null?`${prior.weightKg} kg`:"kg"}/>:<Copy text="Eigengewicht"/>}</span><input disabled={completed||queuedFinish||completeBusy} name="weightKg" type="number" step="0.5" min="0" placeholder={prior?.weightKg!=null?`${prior.weightKg} kg`:equipment?"kg":"+ kg"} defaultValue={current?.weightKg??""} onBlur={ev=>auto(ev.currentTarget)}/></label><label className="brand-field"><span><Copy text={prior?.reps!=null?`${prior.reps} Wdh.`:duration?"Sekunden":"Wdh."}/></span><input disabled={completed||queuedFinish||completeBusy} name={duration?"durationS":"reps"} type="number" min="0" placeholder={duration?"Sekunden":prior?.reps!=null?`${prior.reps} Wdh.`:"Wdh."} defaultValue={(duration?current?.durationS:current?.reps)??""} onBlur={ev=>auto(ev.currentTarget)}/></label><label className="brand-field"><span><Copy text={prior?.rpe!=null?`RPE ${prior.rpe}`:"RPE"}/></span><input disabled={completed||queuedFinish||completeBusy} name="rpe" type="number" min="1" max="10" placeholder={prior?.rpe!=null?`RPE ${prior.rpe}`:"RPE"} defaultValue={current?.rpe??""} onBlur={ev=>auto(ev.currentTarget)}/></label><button aria-label={current?"Gespeichert":"Satz automatisch speichern"} disabled={completed||queuedFinish||completeBusy||busy===key} className={current?"set-done":""}><Copy text={busy===key?"…":"✓"}/></button></form>})}</div><small className="rest-copy"><Copy text={`PAUSE · ${we.restSeconds} SEKUNDEN · Automatisch gespeichert`}/></small>
    </article>})}
    <button className="primary finish-workout" onClick={finish} disabled={completed||completeBusy||queuedFinish||!!busy}><Copy text={completed?"ABGESCHLOSSEN":completeBusy?"SPEICHERN…":"TRAINING ABSCHLIESSEN →"}/></button>{queuedFinish&&<div role="status"><p><Copy text="Abschluss wartet auf Synchronisierung."/></p><button onClick={()=>void cancelCompletion()}><Copy text="Abschluss zurücknehmen"/></button></div>}</div>
  </>;
}
