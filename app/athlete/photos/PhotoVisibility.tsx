"use client";
import {useState} from "react";
import {Copy} from "../../components/Locale";
export default function PhotoVisibility({id,initial}:{id:string;initial:boolean}){
 const [visible,setVisible]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function change(){setBusy(true);setError("");try{const result=await fetch(`/api/media/${id}`,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({coachVisible:!visible})});const data=await result.json();if(!result.ok)throw Error(data.error||"Änderung konnte nicht gespeichert werden.");setVisible(data.coachVisible);}catch(e){setError(e instanceof Error?e.message:"Änderung konnte nicht gespeichert werden.");}finally{setBusy(false);}}
 return <><span><Copy text={visible?"Coach freigegeben":"Privat"}/></span><button type="button" className="ghost" disabled={busy} onClick={change}><Copy text={visible?"Coach-Zugriff widerrufen":"Für meinen Coach freigeben"}/></button>{error&&<p role="alert"><Copy text={error}/></p>}</>;
}
