import {NextResponse} from "next/server";
import {prisma} from "../../../lib/db";
import {errorJson,requireApiUser} from "../../../lib/http";
import {getDailyProfile} from "../../../lib/daily-profile-service";
import {privateCycle} from "../../../lib/cycle-service";

export async function GET() {
  const user = await requireApiUser();
  if (!user) return errorJson("Nicht angemeldet.", 401);
  const daily = await getDailyProfile(user.id);
  const date = new Date(daily.date + "T00:00:00.000Z");
  const [check, wearable, nutrition, recommendations, cycle, activeRecovery] = await Promise.all([
    prisma.dailyCheck.findUnique({where:{userId_date:{userId:user.id,date}}}),
    prisma.wearableDaily.findFirst({where:{userId:user.id,date},orderBy:{createdAt:"desc"}}),
    prisma.nutritionDaily.findUnique({where:{userId_date:{userId:user.id,date}}}),
    prisma.recommendation.findMany({where:{userId:user.id,date,coachStatus:"APPROVED"},orderBy:{createdAt:"desc"},take:5}),
    privateCycle(user.id,{includeEntries:false}),
    prisma.dailyRecoveryCompletion.findUnique({where:{userId_date:{userId:user.id,date}}}),
  ]);
  return NextResponse.json({ok:true,date:daily.date,hasCheckIn:daily.today.hasCheckIn,activeRecoveryCompleted:Boolean(activeRecovery),
    readiness:{energy:check?.energy??null,soreness:check?.soreness??null,mood:check?.mood??null,stress:check?.stress??null},
    sleepHours:daily.today.sleepHours,steps:wearable?.steps??check?.steps??null,
    restingHr:wearable?.restingHr??check?.restingHr??null,hrv:wearable?.hrv??check?.hrv??null,
    waterMl:nutrition?.waterMl??check?.waterMl??null,proteinG:nutrition?.proteinG??check?.proteinG??null,
    routines:[
      {key:"mobility",title:"Mobility",detail:"Beweglichkeit gezielt pflegen",href:"/focus"},
      {key:"regeneration",title:"Regeneration",detail:"Belastung bewusst reduzieren",href:"/lifestyle"},
      {key:"fuel",title:"Ernährung & Flüssigkeit",detail:"Tagesziele und Aufnahme",href:"/fuel"},
    ],
    recommendations,recoveryNote:daily.today.hasCheckIn?"Dein Check-in ist erfasst.":"Tagescheck ausstehend",
    cycle:cycle.enabled&&cycle.forecast?{day:cycle.forecast.day,approximate:true}:null
  },{headers:{"cache-control":"private, no-store"}});
}
