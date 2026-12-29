import {NextResponse} from "next/server";
import {prisma} from "../../../lib/db";
import {errorJson,requireApiUser} from "../../../lib/http";
import {displayWorkoutTitle} from "../../../lib/workout-title";
import {hasFeature} from "../../../lib/entitlements";

export async function GET(){
 const user=await requireApiUser();if(!user)return errorJson("Nicht angemeldet.",401);
 if(!await hasFeature(user.subscriptionTier,"performance_timeline"))return errorJson("Die Performance Timeline ist PRO.",403);
 const since=new Date(Date.now()-365*86400000);
 const [scores,tests,body,workouts]=await Promise.all([
  prisma.scoreSnapshot.findMany({where:{userId:user.id,date:{gte:since},completeness:{gt:0}},orderBy:{date:"asc"}}),
  prisma.performanceTest.findMany({where:{userId:user.id,completedAt:{not:null,gte:since}},include:{results:true},orderBy:{completedAt:"asc"}}),
  prisma.bodyMetric.findMany({where:{userId:user.id,date:{gte:since}},orderBy:{date:"asc"}}),
  prisma.workout.findMany({where:{userId:user.id,completedAt:{not:null,gte:since}},select:{id:true,title:true,completedAt:true},orderBy:{completedAt:"desc"},take:100})
 ]);
 return NextResponse.json({ok:true,scores,tests,body,workouts:workouts.map(w=>({...w,title:displayWorkoutTitle(w.title)}))},{headers:{"cache-control":"private, no-store"}});
}
