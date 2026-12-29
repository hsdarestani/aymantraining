import {NextResponse} from "next/server";
import {prisma} from "../../../lib/db";
import {errorJson,requireApiUser} from "../../../lib/http";
import {hasFeature} from "../../../lib/entitlements";
import {getDailyProfile} from "../../../lib/daily-profile-service";
import {pillarGuidance} from "../../../lib/score-pillars";
import {scoreQuality} from "../../../lib/score-view";

export async function GET(){
 const user=await requireApiUser();if(!user)return errorJson("Nicht angemeldet.",401);
 if(!await hasFeature(user.subscriptionTier,"digital_twin"))return errorJson("Der digitale Athlet ist PRO.",403);
 const since=new Date(Date.now()-365*86400000);
 const [history,context,body,tests,recommendations]=await Promise.all([
  prisma.scoreSnapshot.findMany({where:{userId:user.id,date:{gte:since},completeness:{gt:0}},orderBy:{date:"desc"},take:120}),
  prisma.athleteContext.findUnique({where:{userId:user.id}}),
  prisma.bodyMetric.findFirst({where:{userId:user.id},orderBy:{date:"desc"}}),
  prisma.performanceTest.findMany({where:{userId:user.id,completedAt:{not:null}},include:{results:true},orderBy:{completedAt:"desc"},take:8}),
  prisma.recommendation.findMany({where:{userId:user.id,coachStatus:"APPROVED",sourceRule:{not:"cycle_context"}},orderBy:{createdAt:"desc"},take:5,
    select:{id:true, title:true, explanation:true, action:true, severity:true, date:true}})
 ]);
 history.reverse();
 const current=history.at(-1)??await prisma.scoreSnapshot.findFirst({where:{userId:user.id,completeness:{gt:0}},orderBy:{date:"desc"}});
 if(!current){
  const quality=scoreQuality(null,history);
  return NextResponse.json({ok:true,current:null,quality,target:null,history:[],body,tests:tests.map(t=>({id:t.id,name:t.name,completedAt:t.completedAt,results:t.results})),recommendations,disclaimer:quality.reason});
 }
 const profile=await getDailyProfile(user.id);
 const quality=scoreQuality(current,history);
 const first=history[0]??current;
 const days=Math.max(1,(current.date.getTime()-first.date.getTime())/86400000);
 const daily=(current.total-first.total)/days;
 const targetDate=context?.targetDate??null;
 const futureDays=targetDate?Math.max(1,(targetDate.getTime()-Date.now())/86400000):null;
 const projected=quality.projectionAllowed&&futureDays!=null
   ? Math.max(0,Math.min(100,Math.round(current.total+daily*futureDays))) : null;
 const targetScore=context?.targetScore??null;
 const pillars={
  strength:current.strength??null,endurance:current.endurance??null,athleticism:current.athleticism??null,
  mobility:current.mobility??null,recovery:current.recovery??null,fuel:current.fuel??null,consistency:current.consistency??null
 };
 const targetPillars=!quality.projectionAllowed||targetScore==null?null:Object.fromEntries(Object.entries(pillars).map(([k,v])=>[k,v==null?null:Math.min(100,Math.max(Number(v),Math.round(Number(v)+(targetScore-current.total)*0.8)))]));
 return NextResponse.json({
  ok:true,
  pillarGuidance,
  current:{total:current.total,level:profile.journey.confirmedLevel,pillars,completeness:current.completeness,recordedDate:current.date},
  quality,
  target:targetScore==null&&targetDate==null&&projected==null?null:{score:targetScore,date:targetDate,projected,pillars:targetPillars},
  history:history.map(x=>({date:x.date,total:x.total})),
  body,
  tests:tests.map(t=>({id:t.id,name:t.name,completedAt:t.completedAt,results:t.results})),
  recommendations,
  disclaimer:quality.projectionAllowed
    ? "Die Prognose ist eine Trenddarstellung und keine medizinische Vorhersage."
    : quality.projectionPolicy === "UNAPPROVED"
      ? "Eine Prognoseregel ist für dieses Produkt noch nicht freigegeben."
      : "Für eine Trendprojektion fehlen noch vergleichbare Messpunkte an unterschiedlichen Tagen."
 });
}
