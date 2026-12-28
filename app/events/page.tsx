import Link from "next/link";
import {requireUser} from "../../lib/auth";
import {prisma} from "../../lib/db";
import {Copy,LocalizedValue} from "../components/Locale";
import EventsClient from "./EventsClient";

export const dynamic="force-dynamic";
const rank:Record<string,number>={FREE:0,PRO:1,ELITE:2};

export default async function EventsPage(){
  const user=await requireUser();
  const events=await prisma.event.findMany({where:{active:true,startsAt:{gte:new Date(Date.now()-6*3600000)}},include:{registrations:{where:{userId:user.id}}},orderBy:{startsAt:"asc"},take:50});
  const items=events.filter(event=>(rank[user.subscriptionTier]??0)>=(rank[event.minTier]??0)).map(event=>({id:event.id,title:event.title,description:event.description,type:event.type,startsAt:event.startsAt.toISOString(),endsAt:event.endsAt?.toISOString()??null,location:event.location,minTier:event.minTier,registered:Boolean(event.registrations.length),meetingUrl:event.type==="VIDEO_CALL"&&event.registrations.length?event.meetingUrl:null}));
  return <main className="bd-field bd-events"><header className="bd-events-head"><Link className="bd-text-link" href="/coach">← <Copy text="Coach"/></Link><span className="bd-kicker"><Copy text="COACH"/></span><h1><Copy text="Termine und Videoanrufe"/></h1><p><Copy text="Deine geplanten Termine und persönlichen Video-Calls an einem Ort."/></p></header><EventsClient initial={items}/></main>;
}
