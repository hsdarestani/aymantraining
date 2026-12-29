import {currentTrainingWeek} from "../../../../lib/training-calendar";
import {displayWorkoutTitle} from "../../../../lib/workout-title";
import {NextResponse} from "next/server";
import {prisma} from "../../../../lib/db";
import {errorJson,requireApiUser} from "../../../../lib/http";
import {scoreView} from "../../../../lib/score-view";
import {getDailyProfile} from "../../../../lib/daily-profile-service";
import {localDateKey} from "../../../../lib/daily-profile";
import {getDashboardPreference} from "../../../../lib/women-dashboard";
import {womenTrainingContext} from "../../../../lib/women-training";
import {privateCycle} from "../../../../lib/cycle-service";
import {hasFeature} from "../../../../lib/entitlements";

const dayMs=86400000;


export async function GET(){
 const user=await requireApiUser();if(!user)return errorJson("Nicht angemeldet.",401);
 const dailyProfile=await getDailyProfile(user.id);
 const dashboardPreference=await getDashboardPreference(user.id);
 const cycleOverview=await privateCycle(user.id,{includeEntries:false});
 const womenTraining=dashboardPreference.mode==="WOMEN"
  ? await womenTrainingContext(user.id,dailyProfile.date,dailyProfile.today.energy,cycleOverview.enabled) : null;
 const goals=await prisma.goal.findMany({where:{userId:user.id,active:true},select:{type:true},orderBy:{createdAt:"asc"},take:12});
 const today=new Date(dailyProfile.date+"T00:00:00.000Z");
 const tomorrow=new Date(today.getTime()+dayMs);
 const opened=await prisma.analyticsEvent.findFirst({where:{userId:user.id,name:"app_open",createdAt:{gte:today,lt:tomorrow}},select:{id:true}});
 if(!opened)await prisma.analyticsEvent.create({data:{userId:user.id,name:"app_open",properties:{surface:"mobile_home"}}});
 const week=currentTrainingWeek(new Date(),dailyProfile.timeZone);
 const timelineStart=new Date(Math.min(Date.parse(week[0].date),+today-dayMs)-14*3600000);
 const timelineEnd=new Date(Math.max(Date.parse(week[6].date)+dayMs,+today+2*dayMs)+14*3600000);
 const [score,check,wearable,nextWorkout,recommendations,nutrition,radarFull,scoreDetails,advancedWearable,context,timelineWorkouts,lineSetting,heroPhoto,activeRecovery]=await Promise.all([
  prisma.scoreSnapshot.findFirst({where:{userId:user.id},orderBy:{date:"desc"}}),
  prisma.dailyCheck.findUnique({where:{userId_date:{userId:user.id,date:today}}}),
  prisma.wearableDaily.findFirst({where:{userId:user.id},orderBy:{date:"desc"}}),
  prisma.workout.findFirst({where:{userId:user.id,completedAt:null,scheduledAt:{gte:new Date()}},include:{exercises:{include:{exercise:true},orderBy:{orderIndex:"asc"}}},orderBy:{scheduledAt:"asc"}}),
  prisma.recommendation.findMany({where:{userId:user.id,date:today,sourceRule:{not:"cycle_context"}},orderBy:{createdAt:"desc"},take:3}),
  prisma.nutritionDaily.findUnique({where:{userId_date:{userId:user.id,date:today}}}),
  hasFeature(user.subscriptionTier,"coach_radar_full"),
  hasFeature(user.subscriptionTier,"score_details"),
  hasFeature(user.subscriptionTier,"wearable_advanced"),
  prisma.athleteContext.findUnique({where:{userId:user.id}}),
  prisma.workout.findMany({
   where:{userId:user.id,OR:[{scheduledAt:{gte:timelineStart,lt:timelineEnd}},{scheduledAt:null,startedAt:{gte:timelineStart,lt:timelineEnd}}]},
   select:{id:true,title:true,scheduledAt:true,startedAt:true,completedAt:true},
   orderBy:{scheduledAt:"asc"}
  }),
  prisma.systemSetting.findUnique({where:{key:"different_lines"}}),
  prisma.mediaAsset.findFirst({where:{relatedUserId:user.id,kind:"PROGRESS_PHOTO"},orderBy:{createdAt:"desc"},select:{id:true}}),
  prisma.dailyRecoveryCompletion.findUnique({where:{userId_date:{userId:user.id,date:today}}})
 ]);
 const radar=radarFull?recommendations:recommendations.length?[{severity:"locked",title:"Dein Tageszustand ist bereit",explanation:"",action:"PRO zeigt dir die Ursache und die klare Empfehlung für heute."}]:[];
 const lines=Array.isArray(lineSetting?.value)?lineSetting!.value as string[]:[];
 const line=String(lines[Math.floor(Date.now()/dayMs)%Math.max(1,lines.length)]||"Heute zählt die nächste saubere Entscheidung.");
 const mapDay=({date:key,offset}:{date:string;offset:number})=>{
  const workouts=timelineWorkouts.filter(w=>(w.scheduledAt??w.startedAt)&&localDateKey((w.scheduledAt??w.startedAt)!,dailyProfile.timeZone)===key).map(w=>({id:w.id,title:displayWorkoutTitle(w.title),scheduledAt:w.scheduledAt,startedAt:w.startedAt,completed:Boolean(w.completedAt)}));
  return {offset,date:key,workouts};
 };
 const weekStrip=week.map(mapDay);
 const dayStrip=[-1,0,1].map(offset=>mapDay({offset,date:new Date(+today+offset*dayMs).toISOString().slice(0,10)}));
 return NextResponse.json({
  ok:true,
  user:{id:user.id,name:user.name,tier:user.subscriptionTier,onboardingCompleted:user.onboardingCompleted,locale:user.locale},
  score:scoreView(score,scoreDetails,dailyProfile.journey.confirmedLevel),
  dailyProfile,
  dashboardPreference,
  womenTraining,
  goals:goals.map(g=>g.type),
  womenGoals:dashboardPreference.mode==="WOMEN"?goals.map(g=>g.type):[],
  pillarPreview:scoreDetails&&score?{
   strength:score.strength,endurance:score.endurance,athleticism:score.athleticism,mobility:score.mobility,
   recovery:score.recovery,fuel:score.fuel,consistency:score.consistency
  }:null,
  differentLine:line,
  heroPhotoId:heroPhoto?.id??null,
  dayStrip,weekStrip,
  cycle:cycleOverview.enabled&&cycleOverview.forecast?{day:cycleOverview.forecast.day,approximate:true}:null,
  cycleJournalEnabled:cycleOverview.enabled,
  check,wearable:advancedWearable?wearable:wearable?{date:wearable.date,steps:wearable.steps,activeCalories:wearable.activeCalories,totalCalories:wearable.totalCalories,sleepMinutes:wearable.sleepMinutes}:null,nextWorkout,recommendations:radar,radarLocked:!radarFull,scoreDetailsLocked:!scoreDetails,
  activity:{
   activeRecoveryCompleted:Boolean(activeRecovery),
   steps:wearable?.date?.toISOString().slice(0,10)===dailyProfile.date?wearable.steps??check?.steps??null:check?.steps??null,
   stepTarget:context?.stepTarget??10000,
   activeCalories:wearable?.date?.toISOString().slice(0,10)===dailyProfile.date?wearable.activeCalories??null:null,
   waterMl:nutrition?.waterMl??check?.waterMl??null,
   waterTargetMl:context?.waterTargetMl??2500,
   proteinG:nutrition?.proteinG??check?.proteinG??null,
   proteinTargetG:context?.proteinTargetG??130,
   sleepHours:dailyProfile.today.sleepHours
  },
  planning:{targetScore:context?.targetScore??null,targetDate:context?.targetDate??null,nextMatchAt:context?.nextMatchAt??null,nextMatchDate:context?.nextMatchAt?localDateKey(context.nextMatchAt,dailyProfile.timeZone):null,travelModeUntil:context?.travelModeUntil??null}
 },{headers:{"cache-control":"private, no-store"}});
}
