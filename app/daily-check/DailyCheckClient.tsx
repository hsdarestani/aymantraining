"use client";

import {FormEvent,useEffect,useState} from "react";
import {Copy} from "../components/Locale";

type Check={energy:number|null;soreness:number|null;mood:number|null;stress:number|null;sleepHours:number|null;steps:number|null;waterMl:number|null;proteinG:number|null}|null;

export default function DailyCheckClient(){
  const [check,setCheck]=useState<Check>(null);
  const [loaded,setLoaded]=useState(false);
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{fetch("/api/daily-check",{cache:"no-store"}).then(response=>response.json()).then(body=>setCheck(body.item??null)).catch(()=>setStatus("Daten konnten nicht geladen werden.")).finally(()=>setLoaded(true));},[]);
  const value=(key:keyof NonNullable<Check>)=>check?.[key] == null ? "" : String(check[key]);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(busy)return;
    setBusy(true);setStatus("");
    const form=new FormData(event.currentTarget);
    const number=(key:string)=>{const raw=String(form.get(key)||"").trim();if(!raw)return undefined;const result=Number(raw);return Number.isFinite(result)?result:undefined};
    const response=await fetch("/api/daily-check",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({energy:number("energy"),soreness:number("soreness"),mood:number("mood"),stress:number("stress"),sleepHours:number("sleepHours"),steps:number("steps"),waterMl:number("waterMl"),proteinG:number("proteinG")})}).catch(()=>null);
    setBusy(false);
    if(response?.ok){setCheck((await response.json()).item??null);setStatus("Tagescheck gespeichert.");}
    else setStatus("Tagescheck konnte nicht gespeichert werden.");
  }
  return <form key={loaded?"loaded":"loading"} className="panel mini-form wide" onSubmit={submit}>
    <span className="eyebrow"><Copy text="10 SEKUNDEN TAGESCHECK"/></span>
    <h2><Copy text="Dein heutiger Zustand"/></h2>
    <div className="input-grid compact-inputs">
      <label><Copy text="Energie 1 bis 10"/><input name="energy" type="number" min="1" max="10" defaultValue={value("energy")}/></label>
      <label><Copy text="Muskelkater 1 bis 10"/><input name="soreness" type="number" min="1" max="10" defaultValue={value("soreness")}/></label>
      <label><Copy text="Stimmung 1 bis 10"/><input name="mood" type="number" min="1" max="10" defaultValue={value("mood")}/></label>
      <label><Copy text="Stress 1 bis 10"/><input name="stress" type="number" min="1" max="10" defaultValue={value("stress")}/></label>
      <label><Copy text="Schlaf Stunden"/><input name="sleepHours" type="number" step=".1" min="0" max="24" defaultValue={value("sleepHours")}/></label>
      <label><Copy text="Schritte"/><input name="steps" type="number" min="0" defaultValue={value("steps")}/></label>
      <label><Copy text="Wasser ml"/><input name="waterMl" type="number" min="0" defaultValue={value("waterMl")}/></label>
      <label><Copy text="Protein g"/><input name="proteinG" type="number" min="0" defaultValue={value("proteinG")}/></label>
    </div>
    <button className="primary" disabled={busy}><Copy text={busy?"WIRD GESPEICHERT …":"TAGESCHECK SPEICHERN"}/></button>
    {status&&<p role="status" className="muted">{status}</p>}
  </form>;
}
