"use client";
import {useState} from "react";
import {Copy,LocalizedValue} from "../components/Locale";
import {evidenceLabels,filterEvidence,type Evidence,type EvidenceKind} from "../../lib/performance-evidence";
export default function PerformanceLedger({rows,today,timeZone,full}:{rows:Evidence[];today:string;timeZone:string;full:boolean}){
 const [kind,setKind]=useState<EvidenceKind|"all">("all");
 const [days,setDays]=useState(90);const [limit,setLimit]=useState(12);
 const visible=filterEvidence(rows,kind,days,today,timeZone);
 const choices=(Object.keys(evidenceLabels) as EvidenceKind[]).filter(key=>full||!["score","test","workout"].includes(key));
 return <section className="bd-test-ledger bd-performance-ledger" id="entwicklung">
   <h2><Copy text="Leistungsverlauf"/></h2>
   <div className="bd-ledger-controls">
     <label><Copy text="Kategorie"/><select value={kind} onChange={e=>{setKind(e.target.value as EvidenceKind|"all");setLimit(12);}}><option value="all"><Copy text="Alle Messungen"/></option>{choices.map(key=><option key={key} value={key}><Copy text={evidenceLabels[key]}/></option>)}</select></label>
     <label><Copy text="Zeitraum auswählen"/><select value={days} onChange={e=>{setDays(Number(e.target.value));setLimit(12);}}>{[30,90,365].map(day=><option key={day} value={day}>{day} <Copy text="Tage"/></option>)}</select></label>
   </div>
   {!full&&<p><Copy text="Den vollständigen Testverlauf siehst du mit PRO."/></p>}
   {visible.length?<ol>{visible.slice(0,limit).map(row=><li key={row.kind+row.id}>
     <time><LocalizedValue value={new Date(row.date)} format="toLocaleDateString" options={{timeZone:row.dateOnly?"UTC":timeZone}}/></time>
     <div><small><Copy text={evidenceLabels[row.kind]}/></small><br/><strong><Copy text={row.title}/></strong>
       <p>{row.values.map((v,i)=><span key={i}>{v.label&&<Copy text={v.label}/>} <b><LocalizedValue value={v.value}/> <Copy text={v.unit}/></b></span>)}</p>
     </div>
   </li>)}</ol>:<p><Copy text="Keine Messpunkte in diesem Zeitraum."/></p>}
   {visible.length>limit&&<button type="button" className="secondary" onClick={()=>setLimit(n=>n+12)}><Copy text="Mehr anzeigen"/></button>}
 </section>;
}
