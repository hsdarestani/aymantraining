import {trainingWeek} from "../../../lib/training-calendar";
import {displayWorkoutTitle} from "../../../lib/workout-title";
import {contextualWorkout} from "../../../lib/contextual-workout";
import {NextResponse} from "next/server";
import {prisma} from "../../../lib/db";
import {errorJson,requireApiUser} from "../../../lib/http";

export async function GET(request:Request){
  const user=await requireApiUser();
  if(!user)return errorJson("Nicht angemeldet.",401);
  const history=new URL(request.url).searchParams.get("history")==="1";
  const since=user.subscriptionTier==="FREE"&&history?new Date(Date.now()-30*86400000):undefined;
  const include={trainingPlan:{select:{id:true,name:true}},exercises:{include:{exercise:true},orderBy:{orderIndex:"asc" as const}},sets:true} as const;
  const cutoff=new Date(Date.parse(trainingWeek(new Date(),user.timezone)+"T00:00:00Z")-14*3600000);
  const [upcoming,completed,context,assignment]=await Promise.all([
    prisma.workout.findMany({where:{userId:user.id,completedAt:null,OR:[{startedAt:{not:null}},{scheduledAt:null},{scheduledAt:{gte:cutoff}}]},include,orderBy:{scheduledAt:"asc"},take:history?120:14}),
    prisma.workout.findMany({where:{userId:user.id,completedAt:since?{gte:since}:{not:null}},include,orderBy:{completedAt:"desc"},take:history?100:14}),
    prisma.athleteContext.findUnique({where:{userId:user.id}}),
    prisma.planAssignment.findFirst({where:{userId:user.id,active:true},orderBy:{startsAt:"desc"},include:{plan:{select:{id:true,name:true}}}}),
  ]);
  const program=assignment?{
    id:assignment.plan.id,
    name:assignment.plan.name,
    weekNumber:Math.max(1,Math.floor((Date.now()-assignment.startsAt.getTime())/(7*86400000))+1),
  }:null;
  return NextResponse.json({ok:true,program,timeZone:user.timezone,workouts:[...upcoming,...completed].map(w=>({...w.completedAt?w:contextualWorkout(w,context),title:displayWorkoutTitle(w.title)}))});
}
