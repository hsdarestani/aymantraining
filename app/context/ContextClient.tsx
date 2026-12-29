"use client";
import {useEffect,useState} from "react";
import {Copy} from "../components/Locale";

type Context={nextMatchAt:string|null;travelModeUntil:string|null;targetScore:number|null;targetDate:string|null;stepTarget:number;waterTargetMl:number;proteinTargetG:number};
const dateValue=(value:string|null)=>value?value.slice(0,10):"";
export default function ContextClient({section="training"}:{section?:"training"|"performance"|"today"}){
  const [data,setData]=useState<Context|null>(null);const [travelDays,setTravelDays]=useState(0);const [status,setStatus]=useState("");const [travelChanged,setTravelChanged]=useState(false);const [saving,setSaving]=useState(false);
  useEffect(()=>{fetch("/api/athlete-context").then(r=>{if(!r.ok)throw Error();return r.json()}).then(x=>{const v=x.item||{};setData(v);setTravelDays(v.travelModeUntil?Math.max(0,Math.ceil((Date.parse(v.travelModeUntil)-Date.now())/86400000)):0)}).catch(()=>setStatus("Daten konnten nicht geladen werden."))},[]);
  if(!data)return <p className="muted"><Copy text={status||"Wird geladen …"}/></p>;
  const update=(key:string,value:string|number|null)=>setData(current=>current?({...current,[key]:value} as Context):current);
  async function save(){
    const current=data;
    if(!current){setStatus("Daten konnten nicht geladen werden.");return;}
    if(saving)return;
    const iso=(value:string|null,hour:string)=>value? (value.includes("T")?value:new Date(value+"T"+hour+":00:00Z").toISOString()):null;
    setSaving(true);setStatus("Wird gespeichert …");
    try{
      const body=section==="performance"?{targetScore:current.targetScore??null,targetDate:iso(current.targetDate,"12")}:
        section==="training"?{nextMatchAt:iso(current.nextMatchAt,"18"),...(travelChanged?{travelModeUntil:travelDays?new Date(Date.now()+travelDays*86400000).toISOString():null}:{})}:
        {stepTarget:Number(current.stepTarget),waterTargetMl:Number(current.waterTargetMl),proteinTargetG:Number(current.proteinTargetG)};
      const response=await fetch("/api/athlete-context",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
      const result=await response.json().catch(()=>({}));
      if(response.ok){setData(result.item);setTravelChanged(false);setStatus("Gespeichert.");}
      else setStatus(result.error||"Speichern fehlgeschlagen.");
    }catch{setStatus("Speichern fehlgeschlagen.");}finally{setSaving(false);}

  }
  return <div className="bd-context-stack">
    {section==="performance"&&<section className="panel"><span className="eyebrow"><Copy text="PERFORMANCE"/></span><h2><Copy text="Zielwert und Zieldatum"/></h2><p className="muted"><Copy text="Ein Ziel ist deine persönliche Vorgabe. Es wird nicht aus einem Score abgeleitet."/></p><div className="input-grid"><label><Copy text="Zielwert · Punkte 0–100"/><input type="number" min="0" max="100" value={data.targetScore??""} onChange={e=>update("targetScore",e.target.value===""?null:Number(e.target.value))}/></label><label><Copy text="Zieldatum"/><input type="date" value={dateValue(data.targetDate)} onChange={e=>update("targetDate",e.target.value||null)}/></label></div></section>}
    {section==="training"&&<section className="panel"><span className="eyebrow"><Copy text="TRAINING"/></span><h2><Copy text="Spieltag und Reisemodus"/></h2><p className="muted"><Copy text="Der Spieltag reduziert die Belastung in der Nähe des Termins. Der Reisemodus bevorzugt Einheiten ohne Geräte."/></p><div className="input-grid"><label><Copy text="Nächster Spieltag"/><input type="date" value={dateValue(data.nextMatchAt)} onChange={e=>update("nextMatchAt",e.target.value||null)}/></label><label><Copy text="Reisemodus"/><select value={travelDays} onChange={e=>{setTravelDays(Number(e.target.value));setTravelChanged(true)}}>{![0,3,7,14].includes(travelDays)&&<option value={travelDays}>{travelDays} <Copy text="Tage"/></option>}<option value={0}><Copy text="Aus"/></option><option value={3}><Copy text="3 Tage"/></option><option value={7}><Copy text="7 Tage"/></option><option value={14}><Copy text="14 Tage"/></option></select></label></div></section>}
    {section==="today"&&<section className="panel"><span className="eyebrow"><Copy text="TAGESZIELE"/></span><h2><Copy text="Deine persönlichen Richtwerte"/></h2><div className="input-grid"><label><Copy text="Schritte"/><input type="number" min="1000" value={data.stepTarget} onChange={e=>update("stepTarget",Number(e.target.value))}/></label><label><Copy text="Wasser · ml"/><input type="number" min="500" value={data.waterTargetMl} onChange={e=>update("waterTargetMl",Number(e.target.value))}/></label><label><Copy text="Protein · g"/><input type="number" min="0" value={data.proteinTargetG} onChange={e=>update("proteinTargetG",Number(e.target.value))}/></label></div></section>}
    <button className="primary" onClick={save} disabled={saving}><Copy text={section==="training"?"PLANUNG SPEICHERN →":"Speichern"}/></button>{status&&<p role="status" className="muted"><Copy text={status}/></p>}
  </div>;
}
