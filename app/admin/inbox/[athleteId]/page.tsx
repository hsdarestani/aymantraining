
import {Copy} from "../../../components/Locale";
import Link from "next/link";
import {notFound} from "next/navigation";
import {prisma} from "../../../../lib/db";
import {requireRole} from "../../../../lib/auth";
import {canCoachAccess} from "../../../../lib/coach-access";
import ThreadClient from "./ThreadClient";
import {getCoachCycleSignals} from "../../../../lib/cycle-service";
export const dynamic="force-dynamic";

export default async function Thread({params}:{params:Promise<{athleteId:string}>}){
 const {athleteId}=await params;const actor=await requireRole(["COACH","ADMIN"]);if(!await canCoachAccess(actor,athleteId))notFound();
 const athlete=await prisma.user.findFirst({where:{id:athleteId,role:"ATHLETE"},select:{id:true,name:true,email:true}});
 if(!athlete)notFound();
 const messages=await prisma.message.findMany({where:{athleteId},orderBy:{createdAt:"asc"},take:300});
 const sharedCycle=await getCoachCycleSignals(actor,athleteId);
 await prisma.message.updateMany({where:{athleteId,senderId:athleteId,readAt:null},data:{readAt:new Date()}});
 const mediaIds=[...new Set(messages.map(m=>m.mediaId).filter((x):x is string=>Boolean(x)))];
 const [media,feedback,workouts]=await Promise.all([
  prisma.mediaAsset.findMany({where:{id:{in:mediaIds}},select:{id:true,kind:true,originalName:true,mimeType:true}}),
  prisma.videoFeedback.findMany({where:{athleteId},orderBy:{createdAt:"desc"},take:100}),
  prisma.workout.findMany({where:{userId:athleteId,completedAt:{not:null}},orderBy:{completedAt:"desc"},take:100,select:{id:true,title:true,completedAt:true}})
 ]);
 return <main className="admin-content" style={{margin:"0 auto"}}>
  <header className="admin-header"><div><span className="eyebrow"><Copy text={"TRAINER POSTFACH"}/></span><h1>{athlete.name||athlete.email}</h1></div><div className="row-actions"><Link href={`/admin/customers/${athleteId}`} className="ghost"><Copy text={"ATHLETENPROFIL"}/></Link><Link href="/admin/inbox" className="ghost"><Copy text={"← NACHRICHTEN"}/></Link></div></header>
  {sharedCycle?.entries.length?<section className="panel" style={{marginBottom:18,padding:20}}>
   <span className="eyebrow"><Copy text={"FREIWILLIG GETEILTE ANGABEN"}/></span><h2><Copy text={"TRAININGSWÜNSCHE UND BELASTUNGSEMPFINDEN"}/></h2>
   <p><Copy text={"Nur ausdrücklich von diesem Athleten für den Trainer freigegebene Angaben der letzten 14 Tage. Keine Blutung, Symptome oder Vorhersagen."}/></p>
   <div style={{display:"grid",gap:10}}>{sharedCycle.entries.map(e=><div key={e.date} style={{borderTop:"1px solid #445",paddingTop:10}}>
    <strong>{e.date}</strong><p><Copy text={"Trainingswunsch: "}/><Copy text={e.planChoice==="REST"?"Ruhe gewünscht":e.planChoice==="EASIER"?"Leichtere Einheit gewünscht":"Wie geplant"}/><Copy text={". Energie: "}/><Copy text={e.energy??"Keine Angabe"}/><Copy text={". Belastungsempfinden: "}/><Copy text={e.discomfort??"Keine Angabe"}/>.</p>
   </div>)}</div>
  </section>:null}
  <ThreadClient athleteId={athleteId} messages={messages.map(m=>({id:m.id,senderId:m.senderId,athleteId:m.athleteId,kind:m.kind,text:m.text,mediaId:m.mediaId,durationSec:m.durationSec,createdAt:m.createdAt.toISOString()}))} media={media} workouts={workouts.map(w=>({id:w.id,title:w.title,completedAt:w.completedAt!.toISOString()}))} feedback={feedback.map(f=>({id:f.id,mediaId:f.mediaId,workoutId:f.workoutId,annotations:f.annotations,createdAt:f.createdAt.toISOString()}))}/>
 </main>;
}
