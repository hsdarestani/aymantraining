"use client";
import {Copy,LocalizedElement} from "../components/Locale";
import {useMemo,useState} from "react";
type Photo={id:string;createdAt:string;captureOrientation:string|null};
const label=(date:string)=>new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(date));
const perspective=(value:string)=>value==="SIDE"?"Seite":value==="BACK"?"Hinten":"Vorne";
const known=["FRONT","SIDE","BACK"];
export default function BeforeAfter({photos}:{photos:Photo[]}){
 const orientations=useMemo(()=>known.filter(key=>photos.filter(photo=>photo.captureOrientation===key).length>=2),[photos]);
 const [chosen,setChosen]=useState("");const orientation=orientations.includes(chosen)?chosen:orientations[0];
 const comparable=useMemo(()=>photos.filter(photo=>photo.captureOrientation===orientation).sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt)),[photos,orientation]);
 const [beforeId,setBeforeId]=useState("");const [afterId,setAfterId]=useState("");const [value,setValue]=useState(50);
 if(comparable.length<2)return <article className="panel before-after-panel"><p><Copy text="Für einen Vergleich brauchst du zwei Bilder aus derselben bekannten Perspektive."/></p></article>;
 const before=comparable.find(photo=>photo.id===beforeId)??comparable[0];
 const after=comparable.find(photo=>photo.id===afterId&&photo.id!==before.id)??comparable.filter(photo=>photo.id!==before.id).at(-1)!;
 const interval=Math.round(Math.abs(Date.parse(after.createdAt)-Date.parse(before.createdAt))/86400000);
 return <article className="panel before-after-panel">
  <div className="panel-head"><div><span className="eyebrow"><Copy text="VORHER UND NACHHER"/></span><h2><Copy text="Dein Fortschritt"/></h2><p className="muted">{interval} <Copy text={interval===1?"Tag Abstand":"Tage Abstand"}/></p></div><span className="tag"><Copy text="PRIVAT"/></span></div>
  <div className="bd-photo-compare-controls"><label><Copy text="Perspektive"/><select value={orientation} onChange={event=>{setChosen(event.target.value);setBeforeId("");setAfterId("");setValue(50);}}>{orientations.map(key=><option key={key} value={key}>{perspective(key)}</option>)}</select></label><label><Copy text="Vorher"/><select value={before.id} onChange={event=>{setBeforeId(event.target.value);setAfterId(after.id);}}>{comparable.filter(photo=>photo.id!==after.id).map(photo=><option key={photo.id} value={photo.id}>{label(photo.createdAt)}</option>)}</select></label><label><Copy text="Nachher"/><select value={after.id} onChange={event=>{setAfterId(event.target.value);setBeforeId(before.id);}}>{comparable.filter(photo=>photo.id!==before.id).map(photo=><option key={photo.id} value={photo.id}>{label(photo.createdAt)}</option>)}</select></label></div>
  <div className="before-after" style={{"--split":`${value}%`} as React.CSSProperties}>
   <LocalizedElement as="img" src={`/api/media/${after.id}`} alt="Nachher"/>
   <div className="after-layer"><LocalizedElement as="img" src={`/api/media/${before.id}`} alt="Vorher"/></div>
   <i/><span className="before-label"><Copy text="VORHER"/></span><span className="after-label"><Copy text="NACHHER"/></span>
  </div>
  <LocalizedElement as="input" className="compare-range" aria-label="Vorher Nachher Vergleich" type="range" min="0" max="100" value={value} onChange={e=>setValue(Number(e.target.value))}/>
 </article>;
}
