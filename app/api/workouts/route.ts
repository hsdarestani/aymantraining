import {contextualWorkout} from "../../../lib/contextual-workout";
import {NextResponse} from "next/server";
import {prisma} from "../../../lib/db";
import {errorJson,requireApiUser} from "../../../lib/http";

export async function GET(request:Request){
  const user=await requireApiUser();
  if(!user)return errorJson("Nicht angemeldet.",401);
  const history=new URL(request.url).searchParams.get("history")==="1";
  const since=user.subscriptionTier==="FREE"&&history?new Date(Date.now()-30*86400000):undefined;
  const [workouts,context,assignment]=await Promise.all([
    prisma.workout.findMany({
      where:{userId:user.id,...(since?{scheduledAt:{gte:since}}:{})},
      include:{trainingPlan:{select:{id:true,name:true}},exercises:{include:{exercise:true},orderBy:{orderIndex:"asc"}},sets:true},
      orderBy:{scheduledAt:"desc"},take:history?100:14,
    }),
    prisma.athleteContext.findUnique({where:{userId:user.id}}),
    prisma.planAssignment.findFirst({where:{userId:user.id,active:true},orderBy:{startsAt:"desc"},include:{plan:{select:{id:true,name:true}}}}),
  ]);
  const program=assignment?{
    id:assignment.plan.id,
    name:assignment.plan.name,
    weekNumber:Math.max(1,Math.floor((Date.now()-assignment.startsAt.getTime())/(7*86400000))+1),
  }:null;
  return NextResponse.json({ok:true,program,workouts:workouts.map(w=>w.completedAt?w:contextualWorkout(w,context))});
}
