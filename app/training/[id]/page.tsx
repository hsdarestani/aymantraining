
import {Copy} from "../../components/Locale";
import Link from "next/link";
import {notFound} from "next/navigation";
import {requireUser} from "../../../lib/auth";
import {contextualWorkout} from "../../../lib/contextual-workout";
import {prisma} from "../../../lib/db";
import WorkoutSession from "./WorkoutSession";
export const dynamic="force-dynamic";

export default async function WorkoutPage({params}:{params:Promise<{id:string}>}){
  const user=await requireUser();const {id}=await params;
  const workout=await prisma.workout.findFirst({where:{id,userId:user.id},include:{exercises:{include:{exercise:true},orderBy:{orderIndex:"asc"}},sets:true}});
  if(!workout)notFound();
  const context=await prisma.athleteContext.findUnique({where:{userId:user.id}});
  const effective=workout.completedAt?workout:contextualWorkout(workout,context);
  const exerciseIds=workout.exercises.map(x=>x.exerciseId);
  const prior=await prisma.setLog.findMany({where:{exerciseId:{in:exerciseIds},workout:{userId:user.id,id:{not:id},completedAt:{not:null}}},orderBy:{completedAt:"desc"},take:500});
  const seen=new Set<string>();const previous=prior.filter(s=>{const key=`${s.exerciseId}:${s.setNumber}`;if(seen.has(key))return false;seen.add(key);return true;});
  return <main className="sub-shell workout-page"><header className="sub-top"><Link href="/dashboard" className="brand">BE <span>DIFFERENT</span></Link><nav><Link href="/training"><Copy text={"← TRAINING"}/></Link></nav></header><section className="page-hero compact-hero"><div><span className="eyebrow"><Copy text={"TRAININGSMODUS"}/></span><h1><Copy text={workout.title}/></h1><p><Copy text={"Deine letzten Werte sind vorausgefüllt. Sätze werden automatisch gespeichert und bei Verbindungsabbruch synchronisiert."}/></p></div><div className="hero-stat"><span><Copy text={"ÜBUNGEN"}/></span><strong>{workout.exercises.length}</strong><small><Copy text={workout.completedAt?"ABGESCHLOSSEN":workout.startedAt?"LÄUFT":"BEREIT"}/></small></div></section>{!workout.completedAt&&"contextAdjustment" in effective&&typeof effective.contextAdjustment==="string"&&effective.contextAdjustment&&<p className="muted"><Copy text={effective.contextAdjustment}/></p>}<WorkoutSession ownerId={user.id} workoutId={workout.id} startedAt={workout.startedAt} completedAt={workout.completedAt} completed={Boolean(workout.completedAt)} exercises={effective.exercises} existing={workout.sets} previous={previous}/></main>;
}
