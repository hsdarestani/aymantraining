"use client";
import {Copy,LocalizedElement} from "../components/Locale";
import Link from "next/link";

import {FormEvent,useState} from "react";
export default function ProgressClient(){
  const [status,setStatus]=useState("");
  const [consent,setConsent]=useState(false);
  async function metric(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const f=new FormData(e.currentTarget);
    const body={weightKg:Number(f.get("weightKg"))||undefined,waistCm:Number(f.get("waistCm"))||undefined,chestCm:Number(f.get("chestCm"))||undefined,bodyFat:Number(f.get("bodyFat"))||undefined};
    const r=await fetch("/api/body-metrics",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    setStatus(r.ok?"Gespeichert.":"Speichern fehlgeschlagen.");if(r.ok)setTimeout(()=>location.reload(),350);
  }
  async function photo(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!consent){setStatus("Bitte bestätige zuerst die persönliche Fotoverarbeitung.");return;}
    await fetch("/api/consent",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"media_processing",version:"1.0",granted:true})});
    const f=new FormData(e.currentTarget);f.set("kind","PROGRESS_PHOTO");
    const r=await fetch("/api/media",{method:"POST",body:f});const j=await r.json().catch(()=>({}));
    setStatus(r.ok?"Foto privat gespeichert.":j.error||"Hochladen fehlgeschlagen.");if(r.ok)setTimeout(()=>location.reload(),350);
  }
  return <div className="progress-actions">
    <form className="panel mini-form" onSubmit={metric}><span className="eyebrow"><Copy text={"KÖRPERWERTE"}/></span><h2><Copy text={"Maße eintragen"}/></h2><label className="brand-field"><span><Copy text={"Gewicht kg"}/></span><LocalizedElement as="input" name="weightKg" type="number" step=".1" placeholder="Gewicht kg"/></label><label className="brand-field"><span><Copy text={"Taille cm"}/></span><LocalizedElement as="input" name="waistCm" type="number" step=".1" placeholder="Taille cm"/></label><label className="brand-field"><span><Copy text={"Brust cm"}/></span><LocalizedElement as="input" name="chestCm" type="number" step=".1" placeholder="Brust cm"/></label><label className="brand-field"><span><Copy text="Körperfett"/> %</span><LocalizedElement as="input" name="bodyFat" type="number" step=".1" placeholder="Körperfett"/></label><button className="secondary"><Copy text={"SPEICHERN"}/></button></form>
    <form className="panel mini-form" onSubmit={photo}><span className="eyebrow"><Copy text={"PRIVATES FOTO"}/></span><h2><Copy text={"Fortschrittsbild"}/></h2><Link className="bd-text-link" href="/performance/body/photos"><Copy text="Geführte Aufnahme öffnen"/></Link><label className="brand-field"><span><Copy text="Perspektive"/></span><select name="captureOrientation" defaultValue="FRONT"><option value="FRONT"><Copy text="Vorne"/></option><option value="SIDE"><Copy text="Seite"/></option><option value="BACK"><Copy text="Hinten"/></option></select></label><input name="file" type="file" accept="image/jpeg,image/png,image/webp" required/><label className="consent-line"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><Copy text={"Ich stimme der privaten Verarbeitung dieses Fortschrittsbildes zu."}/></label><label className="consent-line"><input name="coachVisible" value="true" type="checkbox"/><Copy text={"Für meinen Coach freigeben"}/></label><button className="secondary"><Copy text={"HOCHLADEN"}/></button></form>
    {status&&<div className="save-toast"><Copy text={status}/></div>}
  </div>
}
