"use client";
import {Copy,useT} from "../components/Locale";
import {radarPoints} from "../../lib/radar-data";
const labels=[["strength","Kraft"],["endurance","Ausdauer"],["athleticism","Athletik"],["mobility","Beweglichkeit"],["recovery","Recovery"],["fuel","Ernährung"],["consistency","Konstanz"]] as const;
export default function PerformanceRadar({values}:{values:Record<typeof labels[number][0],number|null|undefined>}){
 const t=useT();
 const keys=labels.map(([key])=>key);
 const points=radarPoints(keys,values),axes=radarPoints(keys,Object.fromEntries(keys.map(k=>[k,100]))),complete=points.every(Boolean);
 return <div className="bd-performance-radar"><svg viewBox="-30 -10 360 320" role="img" aria-label={t("BD Score")}>
   {[25,50,75,100].map(level=><circle key={level} cx="150" cy="150" r={1.12*level} fill="none" stroke="var(--field-line)"/>)}
   {axes.map((p,i)=><line key={i} x1={150} y1={150} x2={p!.x} y2={p!.y} stroke="var(--field-line)"/>)}
   {complete?<polygon points={points.map(p=>p!.x+","+p!.y).join(" ")} fill="var(--volt)" fillOpacity=".15" stroke="var(--volt)" strokeWidth="2"/>:points.map((p,i)=>{const n=points[(i+1)%points.length];return p&&n?<line key={i} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke="var(--volt)" strokeWidth="2"/>:null;})}
   {points.map((p,i)=>p?<circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--volt)"/>:null)}
   {axes.map((p,i)=><text key={i} x={150+(p!.x-150)*1.24} y={150+(p!.y-150)*1.22} textAnchor="middle" fill="currentColor" fontSize="9"><Copy text={labels[i][1]}/></text>)}
 </svg></div>;
}
