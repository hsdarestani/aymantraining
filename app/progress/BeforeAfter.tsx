"use client";
import {Copy,LocalizedElement} from "../components/Locale";



import {useMemo,useState} from "react";
type Photo={id:string;createdAt:string};
const label=(date:string)=>new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(date));
export default function BeforeAfter({photos}:{photos:Photo[]}){
  const oldest=photos[photos.length-1], newest=photos[0];
  const [beforeId,setBeforeId]=useState(oldest.id);
  const [afterId,setAfterId]=useState(newest.id);
  const [value,setValue]=useState(50);
  const before=photos.find(photo=>photo.id===beforeId)??oldest;
  const after=photos.find(photo=>photo.id===afterId)??newest;
  const interval=useMemo(()=>Math.round(Math.abs(Date.parse(after.createdAt)-Date.parse(before.createdAt))/86400000),[after.createdAt,before.createdAt]);
  return <article className="panel before-after-panel">
    <div className="panel-head"><div><span className="eyebrow"><Copy text={"VORHER UND NACHHER"}/></span><h2><Copy text={"Dein Fortschritt"}/></h2><p className="muted">{interval} <Copy text={interval===1?"Tag Abstand":"Tage Abstand"}/></p></div><span className="tag"><Copy text={"PRIVAT"}/></span></div>
    <div className="bd-photo-compare-controls"><label><Copy text="Vorher"/><select value={beforeId} onChange={event=>setBeforeId(event.target.value)}>{photos.map(photo=><option key={photo.id} value={photo.id}>{label(photo.createdAt)}</option>)}</select></label><label><Copy text="Nachher"/><select value={afterId} onChange={event=>setAfterId(event.target.value)}>{photos.map(photo=><option key={photo.id} value={photo.id}>{label(photo.createdAt)}</option>)}</select></label></div>
    <div className="before-after" style={{"--split":`${value}%`} as React.CSSProperties}>
      <LocalizedElement as="img" src={`/api/media/${beforeId}`} alt="Vorher"/>
      <div className="after-layer"><LocalizedElement as="img" src={`/api/media/${afterId}`} alt="Nachher"/></div>
      <i/>
      <span className="before-label"><Copy text={"VORHER"}/></span><span className="after-label"><Copy text={"NACHHER"}/></span>
    </div>
    <LocalizedElement as="input" className="compare-range" aria-label="Vorher Nachher Vergleich" type="range" min="0" max="100" value={value} onChange={e=>setValue(Number(e.target.value))}/>
  </article>
}
