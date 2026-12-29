"use client";
import {Copy,LocalizedElement} from "../components/Locale";



import {useMemo,useState} from "react";
type Photo={id:string;createdAt:string;captureOrientation:string|null};
const label=(date:string)=>new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(date));
export default function BeforeAfter({photos}:{photos:Photo[]}){
  const orientations=useMemo(()=>Array.from(new Set(photos.map(photo=>photo.captureOrientation||"FRONT"))),[photos]);
  const [orientation,setOrientation]=useState(orientations[0]||"FRONT");
  const comparable=useMemo(()=>photos.filter(photo=>(photo.captureOrientation||"FRONT")===orientation),[photos,orientation]);
  const oldest=comparable[comparable.length-1]??photos[photos.length-1], newest=comparable[0]??photos[0];
  const [beforeId,setBeforeId]=useState(oldest.id);
  const [afterId,setAfterId]=useState(newest.id);
  const before=comparable.find(photo=>photo.id===beforeId)??oldest;
  const after=comparable.find(photo=>photo.id===afterId)??newest;
  const [value,setValue]=useState(50);
  const interval=useMemo(()=>Math.round(Math.abs(Date.parse(after.createdAt)-Date.parse(before.createdAt))/86400000),[after.createdAt,before.createdAt]);
  const perspective=(value:string|null)=>value==="SIDE"?"Seite":value==="BACK"?"Hinten":"Vorne";
  return <article className="panel before-after-panel">
    <div className="panel-head"><div><span className="eyebrow"><Copy text={"VORHER UND NACHHER"}/></span><h2><Copy text={"Dein Fortschritt"}/></h2><p className="muted">{interval} <Copy text={interval===1?"Tag Abstand":"Tage Abstand"}/></p></div><span className="tag"><Copy text={"PRIVAT"}/></span></div>
    <div className="bd-photo-compare-controls"><label><Copy text="Perspektive"/><select value={orientation} onChange={event=>{setOrientation(event.target.value);const next=photos.filter(photo=>(photo.captureOrientation||"FRONT")===event.target.value);setBeforeId(next.at(-1)?.id??oldest.id);setAfterId(next[0]?.id??newest.id)}}>{orientations.map(value=><option key={value} value={value}>{perspective(value)}</option>)}</select></label><label><Copy text="Vorher"/><select value={before.id} onChange={event=>setBeforeId(event.target.value)}>{comparable.map(photo=><option key={photo.id} value={photo.id}>{label(photo.createdAt)}</option>)}</select></label><label><Copy text="Nachher"/><select value={after.id} onChange={event=>setAfterId(event.target.value)}>{comparable.map(photo=><option key={photo.id} value={photo.id}>{label(photo.createdAt)}</option>)}</select></label></div>
    <div className="before-after" style={{"--split":`${value}%`} as React.CSSProperties}>
      <LocalizedElement as="img" src={`/api/media/${beforeId}`} alt="Vorher"/>
      <div className="after-layer"><LocalizedElement as="img" src={`/api/media/${afterId}`} alt="Nachher"/></div>
      <i/>
      <span className="before-label"><Copy text={"VORHER"}/></span><span className="after-label"><Copy text={"NACHHER"}/></span>
    </div>
    <LocalizedElement as="input" className="compare-range" aria-label="Vorher Nachher Vergleich" type="range" min="0" max="100" value={value} onChange={e=>setValue(Number(e.target.value))}/>
  </article>
}
