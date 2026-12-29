"use client";
import {useEffect,useState} from "react";
import {Copy} from "../components/Locale";

type Context={nextMatchAt:string|null;travelModeUntil:string|null;targetScore:number|null;targetDate:string|null;stepTarget:number;waterTargetMl:number;proteinTargetG:number};
const dateValue=(value:string|null)=>value?value.slice(0,10):"";
export default function ContextClient(){
  const [data,setData]=useState<Context|null>(null);const [travelDays,setTravelDays]=useState(0);const [status,setStatus]=useState("");
  useEffect(()=>{fetch("/api/athlete-context").then(r=>r.json()).then(x=>{const v=x.item||{};setData(v);setTravelDays(v.travelModeUntil?Math.max(0,Math.ceil((Date.parse(v.travelModeUntil)-Date.now())/86400000)):0)}).catch(()=>setStatus("Daten konnten nicht geladen werden."))},[]);
  if(!data)return <p className="muted">{status||"Wird geladen …"}</p>;
  const update=(key:string,value:string|number|null)=>setData(current=>current?({...current,[key]:value} as Context):current);
  async function save(){
    const current=data;
    if(!current){setStatus("Daten konnten nicht geladen werden.");return;}
    setStatus("Wird gespeichert …");
    const body={targetScore:current.targetScore==null?null:Number(current.targetScore),targetDate:current.targetDate?new Date(current.targetDate+"T12:00:00Z").toISOString():null,nextMatchAt:current.nextMatchAt?new Date(current.nextMatchAt+"T18:00:00Z").toISOString():null,travelModeUntil:travelDays?new Date(Date.now()+travelDays*86400000).toISOString():null,stepTarget:Number(current.stepTarget),waterTargetMl:Number(current.waterTargetMl),proteinTargetG:Number(current.proteinTargetG)};
    const response=await fetch("/api/athlete-context",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    setStatus(response.ok?"Gespeichert.":((await response.json().catch(()=>({}))).error||"Speichern fehlgeschlagen."));
  }
  return <div className="bd-context-stack">
    <section className="panel"><span className="eyebrow"><Copy text="PERFORMANCE"/></span><h2><Copy text="Zielwert und Zieldatum"/></h2><p className="muted"><Copy text="Ein Ziel ist deine persönliche Vorgabe. Es wird nicht aus einem Score abgeleitet."/></p><div className="input-grid"><label><Copy text="Zielwert · Punkte 0–100"/><input type="number" min="0" max="100" value={data.targetScore??""} onChange={e=>update("targetScore",e.target.value===""?null:Number(e.target.value))}/></label><label><Copy text="Zieldatum"/><input type="date" value={dateValue(data.targetDate)} onChange={e=>update("targetDate",e.target.value||null)}/></label></div></section>
    <section className="panel"><span className="eyebrow"><Copy text="TRAINING"/></span><h2><Copy text="Spieltag und Reisemodus"/></h2><p className="muted"><Copy text="Der Spieltag reduziert die Belastung in der Nähe des Termins. Der Reisemodus bevorzugt Einheiten ohne Geräte."/></p><div className="input-grid"><label><Copy text="Nächster Spieltag"/><input type="date" value={dateValue(data.nextMatchAt)} onChange={e=>update("nextMatchAt",e.target.value||null)}/></label><label><Copy text="Reisemodus"/><select value={travelDays} onChange={e=>setTravelDays(Number(e.target.value))}><option value={0}>Aus</option><option value={3}>3 Tage</option><option value={7}>7 Tage</option><option value={14}>14 Tage</option></select></label></div></section>
    <section className="panel"><span className="eyebrow"><Copy text="TAGESZIELE"/></span><h2><Copy text="Deine persönlichen Richtwerte"/></h2><div className="input-grid"><label><Copy text="Schritte"/><input type="number" min="1000" value={data.stepTarget} onChange={e=>update("stepTarget",Number(e.target.value))}/></label><label><Copy text="Wasser · ml"/><input type="number" min="500" value={data.waterTargetMl} onChange={e=>update("waterTargetMl",Number(e.target.value))}/></label><label><Copy text="Protein · g"/><input type="number" min="0" value={data.proteinTargetG} onChange={e=>update("proteinTargetG",Number(e.target.value))}/></label></div></section>
    <button className="primary" onClick={save}><Copy text="PLANUNG SPEICHERN →"/></button>{status&&<p role="status" className="muted">{status}</p>}
  </div>;
}
