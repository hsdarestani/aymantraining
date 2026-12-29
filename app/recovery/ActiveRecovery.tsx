"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {Copy} from "../components/Locale";

export default function ActiveRecovery({date,completed:initial}:{date:string;completed:boolean}){
 const router=useRouter();
 const [completed,setCompleted]=useState(initial);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState("");
 useEffect(()=>{setCompleted(initial);},[initial,date]);
 async function save(){
  if(saving)return;setSaving(true);setError("");
  try{
   const response=await fetch("/api/recovery/completion",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({date,completed:!completed})});
   const data=await response.json();
   if(!response.ok)throw Error(data.error||"Speichern fehlgeschlagen.");
   setCompleted(data.activeRecoveryCompleted);
   router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Speichern fehlgeschlagen.");}
  finally{setSaving(false);}
 }
 return <section id="aktive-regeneration" className="panel bd-recovery-check">
  <div><h2><Copy text="Aktive Regeneration"/></h2><p><Copy text={completed?"Heute erledigt (Selbstauskunft).":"Bestätige deine heutige aktive Regeneration selbst."}/></p></div>
  <div><button type="button" className="primary" disabled={saving} onClick={save}><Copy text={saving?"Wird gespeichert …":completed?"Eintrag rückgängig machen":"Als erledigt markieren"}/></button>{error&&<p role="alert"><Copy text={error}/></p>}</div>
 </section>;
}
