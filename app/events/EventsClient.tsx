"use client";
import {useState} from "react";
import {Copy,LocalizedValue} from "../components/Locale";

type EventItem={id:string;title:string;description:string|null;type:string;startsAt:string;endsAt:string|null;location:string|null;minTier:string;registered:boolean;meetingUrl:string|null};
export default function EventsClient({initial}:{initial:EventItem[]}){
  const [items,setItems]=useState(initial);const [status,setStatus]=useState("");
  async function join(id:string){
    setStatus("");
    const response=await fetch("/api/events/"+id+"/join",{method:"POST"});
    const body=await response.json().catch(()=>({}));
    if(!response.ok){setStatus(body.error||"Anmeldung fehlgeschlagen.");return;}
    setItems(current=>current.map(item=>item.id===id?{...item,registered:true,meetingUrl:body.meetingUrl??item.meetingUrl}:item));
    setStatus("Angemeldet.");
  }
  return <section className="bd-events-list">{items.length?items.map(item=><article className="panel bd-event-card" key={item.id}><header><div><span className="eyebrow"><Copy text={item.type==="VIDEO_CALL"?"VIDEO CALL":item.type==="TEST_DAY"?"TESTTAG":"TERMIN"}/></span><h2><Copy text={item.title}/></h2></div><span className="tag">{item.minTier}</span></header><time><LocalizedValue value={new Date(item.startsAt)} format="toLocaleString"/></time>{item.location&&<p>{item.location}</p>}{item.description&&<p className="muted"><Copy text={item.description}/></p>}{item.registered&&item.meetingUrl?<a className="primary" href={item.meetingUrl} target="_blank" rel="noreferrer"><Copy text="VIDEO CALL ÖFFNEN"/></a>:<button className="secondary" onClick={()=>void join(item.id)}>{item.registered?<Copy text="ANGEMELDET"/>:<Copy text="ANMELDEN"/>}</button>}</article>):<article className="panel"><h2><Copy text="Keine Termine geplant."/></h2></article>}{status&&<p role="status" className="muted">{status}</p>}</section>;
}
