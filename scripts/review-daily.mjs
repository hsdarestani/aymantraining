// Synthetic accounts for a local, disposable review database only.
import { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";

const url = new URL(process.env.DATABASE_URL);
if (!["localhost", "127.0.0.1"].includes(url.hostname) ||
    !["/bedifferent_review", "/bedifferent_test"].includes(url.pathname) || url.search) {
  throw Error("Use a local bedifferent_review or bedifferent_test database without URL parameters.");
}
const db = new PrismaClient();
try {
  for (const female of [true, false]) {
    const password = randomUUID();
    const prefix = female ? "lina" : "max";
    const email = prefix + "-" + randomUUID().slice(0,8) + "@example.invalid";
    const passwordHash = await bcrypt.hash(password,12);
    await db.$transaction(async tx => {
      const {id:userId} = await tx.user.create({data:{
        name:female?"Lina":"Max", email, passwordHash, role:"ATHLETE",
        sex:female?"female":"male", onboardingCompleted:true, subscriptionTier:female?"PRO":"FREE"
      }});
      if (female) {
        await tx.athleteDashboardPreference.create({data:{userId,mode:"WOMEN",presenterPreference:"TRAINERIN"}});
        await tx.cyclePrivacy.create({data:{
          userId,enabled:true,shareWithCoach:false,consentedAt:new Date(),consentVersion:"cycle-v1-2026-10",
          lastPeriodStart:new Date(Date.now()-6*86400000),cycleLengthDays:28
        }});
      }
      const exerciseId = "review-"+randomUUID();
      await tx.exercise.create({data:{id:exerciseId,nameDe:"Kniebeuge",category:"Kraft",freeAccess:true}});
      await tx.workout.create({data:{
        userId,title:"Kraft & Stabilität",scheduledAt:new Date(Date.now()+1800000),
        exercises:{create:{exerciseId,orderIndex:1,targetSets:1,targetReps:"8"}}
      }});
    });
    console.log(email,password);
  }
} finally {
  await db.$disconnect();
}
