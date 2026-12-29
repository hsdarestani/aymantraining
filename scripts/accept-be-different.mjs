// Disposable PostgreSQL and local Next server only. Never run this against a deployed host.
import {PrismaClient} from "@prisma/client";
import {chromium,expect} from "@playwright/test";
import {randomUUID} from "node:crypto";
import {mkdir,readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";

const origin=new URL(process.env.APP_URL).origin;
const database=new URL(process.env.DATABASE_URL);
assert.equal(database.hostname,"127.0.0.1");
assert.equal(database.pathname,"/bedifferent_test");
assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
const output=process.env.BD_SCREENSHOTS||"test-results/bedifferent";
await mkdir(output,{recursive:true});
const db=new PrismaClient();
const password=randomUUID();
const passwordHash=await bcrypt.hash(password,10);
const stamp=randomUUID().slice(0,8);
const offset=days=>new Date(Date.now()+days*86400000);
const account=(name,role="ATHLETE",subscriptionTier="PRO")=>db.user.create({data:{
  email:name.toLowerCase()+"-"+stamp+"@example.invalid",name,role,subscriptionTier,passwordHash,onboardingCompleted:true,
}});
const athlete=await account("Alex"),coach=await account("Kim","COACH"),other=await account("Sam","ATHLETE","FREE");
const userId=athlete.id;
// Mobile refreshes membership on launch. Persist the grant in the disposable fixture.
await db.subscription.create({data:{userId,tier:"PRO",provider:"qa",status:"active"}});
await db.celebrationPreference.create({data:{userId,enabled:false}});
await db.coachAssignment.create({data:{athleteId:userId,coachId:coach.id}});
const planId="starter-bodyweight";
await db.planAssignment.create({data:{planId,userId,startsAt:offset(-9)}});
const exerciseId="BD-STR-002";
const workout=(title,days,complete=false)=>db.workout.create({data:{
  userId,title,scheduledAt:offset(days),trainingPlanId:planId,
  ...(complete?{startedAt:offset(days-0.03),completedAt:offset(days)}:{}),
  exercises:{create:{exerciseId,orderIndex:0,targetSets:2,targetReps:"10",targetRpe:7,restSeconds:60}},
}});
const dayOfWeek=(new Date().getDay()+6)%7;
const prior=await workout("Stabilität und Kraft",dayOfWeek?-1:0,true);
const active=await workout("Kraft und Körperspannung",0);
await workout("Mobilität und Balance",Math.min(2,6-dayOfWeek));
await workout("Rumpftraining",7);
await db.athleteContext.create({data:{userId,targetScore:85,targetDate:offset(42)}});
await db.scoreSnapshot.createMany({data:[-14,-7,0].map((days,i)=>({
  userId,date:offset(days),total:[58,66,73][i],strength:65+4*i,endurance:58+i*3,recovery:80,consistency:74,completeness:57,
}))});

await db.bodyMetric.create({data:{userId,date:offset(-2),weightKg:72,waistCm:83,bodyFat:19}});
await db.performanceTest.create({data:{userId,name:"QA Leistungsdiagnostik",completedAt:offset(-3),results:{create:[{metric:"Liegestütze",value:20,unit:"Wdh"},{metric:"Plank",value:35,unit:"s"}]}}});

async function request(token,path,body,status=200,method=body?"POST":"GET"){
  const form=body instanceof FormData;
  const response=await fetch(origin+path,{method,headers:{"x-bd-client":"mobile",
    ...(token?{authorization:"Bearer "+token}:{}),...(!form&&body?{"content-type":"application/json"}:{})},
    body:form?body:JSON.stringify(body),redirect:"error"});
  assert.equal(response.status,status,method+" "+path+" expected "+status+" got "+response.status);
  if(response.headers.get("content-type")?.includes("application/json"))return response.json();
  return response;
}
async function mobile(user){
  const login=await request(null,"/api/auth/login",{email:user.email,password});
  assert.equal(login.user.id,user.id);
  return request.bind(null,login.sessionToken);
}

const pro=await mobile(athlete),trainer=await mobile(coach),free=await mobile(other);
const initialDashboard=await pro("/api/mobile/dashboard");
assert.equal(initialDashboard.user.id,userId);
assert.equal(initialDashboard.dayStrip.length,3);
assert.equal(initialDashboard.weekStrip.length,7);
assert.equal(initialDashboard.weekStrip.find(day=>day.offset===0).date,initialDashboard.dailyProfile.date);
assert.equal((await pro("/api/subscription/sync",{})).tier,"PRO");
await request(null,"/api/profile/photo",undefined,401);
const badAvatar=new FormData();badAvatar.set("file",new Blob(["not an image"],{type:"image/png"}),"invalid.png");
await pro("/api/profile/photo",badAvatar,422,"PUT");
const avatarForm=new FormData();avatarForm.set("file",new Blob([await readFile("public/green logo.png")],{type:"image/png"}),"synthetic.png");
await pro("/api/profile/photo",avatarForm,200,"PUT");
const avatar=(await pro("/api/profile/photo?data=1")).photo;
assert(avatar?.imageBase64);
assert.equal(Buffer.from(avatar.imageBase64,"base64")[0],255);
assert.equal(Buffer.from(avatar.imageBase64,"base64")[1],216);
assert.equal(Buffer.from((await db.profilePhoto.findUnique({where:{userId}})).encryptedBytes).subarray(0,6).toString(),"BDENC1");
assert.equal((await free("/api/profile/photo?data=1")).photo,null);
await free("/api/profile/photo?image=1",undefined,404);
const imageResponse=await pro("/api/profile/photo?image=1");
assert.equal(imageResponse.headers.get("cache-control"),"private, no-store");
assert.equal(imageResponse.headers.get("content-type"),"image/jpeg");
assert.equal((await pro("/api/privacy/export")).profilePhoto.imageBase64,avatar.imageBase64);
console.log("PASS private profile image upload, normalized encrypted JPEG, invalid bytes, owner isolation and privacy export");

const recovery=await pro("/api/recovery");
assert.equal(recovery.steps,null);
assert.equal(recovery.activeRecoveryCompleted,false);
await request(null,"/api/recovery/completion",{date:recovery.date,completed:true},401);
await pro("/api/recovery/completion",{date:"2000-01-01",completed:true},409);
await pro("/api/recovery/completion",{date:recovery.date,completed:true,userId:other.id},422);
await pro("/api/recovery/completion",{date:recovery.date,completed:true});
await pro("/api/recovery/completion",{date:recovery.date,completed:true});
assert.equal(await db.dailyRecoveryCompletion.count({where:{userId}}),1);
assert.equal((await pro("/api/mobile/dashboard")).activity.activeRecoveryCompleted,true);
assert.equal((await free("/api/recovery")).activeRecoveryCompleted,false);
const exported=await pro("/api/privacy/export");
assert.equal(exported.activeRecoveryCompletions.length,1);
await pro("/api/recovery/completion",{date:recovery.date,completed:false});
assert.equal((await pro("/api/recovery")).activeRecoveryCompleted,false);
assert.equal(await db.dailyRecoveryCompletion.count({where:{userId}}),0);
console.log("PASS authenticated recovery completion, undo, owner isolation, privacy export and invalid dates");
assert.equal((await free("/api/mobile/dashboard")).score,null);
await free("/api/digital-twin",undefined,403);
await free("/api/performance-timeline",undefined,403);
const performance=await pro("/api/performance-timeline");
assert.equal(performance.tests[0].results.length,2);
assert.equal(performance.body[0].waistCm,83);
assert(performance.workouts.every(w=>w.completedAt));
await pro("/api/body-metrics",{},422);
const twin=await pro("/api/digital-twin");
assert.equal(twin.quality.projectionAllowed,false);
assert.equal(twin.quality.comparableHistory,true);
assert.equal(twin.target.projected,null);
assert.equal(twin.target.pillars,null);
assert.equal(twin.current.total,73);
assert.equal(twin.current.pillars.fuel,null);
assert.equal(twin.quality.status,"PRELIMINARY");
await pro("/api/consent",{type:"media_processing",version:"1.0",granted:true});
async function upload(kind,days){
  const video=kind==="TECHNIQUE_VIDEO";
  const data=new FormData();
  data.set("kind",kind);
  if(!video)data.set("captureOrientation","FRONT");
  data.set("file",new Blob([video?"synthetic test":await readFile("public/green logo.png")],{type:video?"video/mp4":"image/png"}),video?"test.mp4":"test.png");
  const {asset}=await pro("/api/media",data);
  await db.mediaAsset.update({where:{id:asset.id},data:{createdAt:offset(days)}});
  return asset.id;
}
const photo=await upload("PROGRESS_PHOTO",-14);
await upload("PROGRESS_PHOTO",0);
const url="/api/media/"+photo;
await request(null,url,undefined,401);
await free(url,undefined,403);
await trainer(url,undefined,403);
await trainer(url,{coachVisible:true},403,"PATCH");
await pro(url,{coachVisible:true},200,"PATCH");
assert.match((await trainer(url)).headers.get("cache-control"),/private, no-store/);
await free(url,undefined,403);
await pro(url,{coachVisible:false},200,"PATCH");
await trainer(url,undefined,403);
console.log("PASS mobile authentication, score policy, missing data and revocable private media");
const msg={text:"Ist die Einheit für heute geplant?",clientId:randomUUID()};
await pro("/api/messages",msg);
await pro("/api/messages",msg);
const list=await trainer("/api/messages?recent=1&athleteId="+userId);
assert.equal(list.items.length,1);
await trainer("/api/messages",{athleteId:userId,text:"Ja, heute steht Krafttraining an."});
assert.equal((await pro("/api/messages?recent=1")).items.length,2);
const feedback={athleteId:userId,mediaId:await upload("TECHNIQUE_VIDEO",0),note:"Halte den Rücken gerade.",timestampSec:5};
await trainer("/api/admin/video-feedback",{...feedback,workoutId:active.id},409);
await trainer("/api/admin/video-feedback",{...feedback,workoutId:prior.id});
const review=(await pro("/api/journey/daily")).coach.feedback[0];
assert.equal(review.workoutId,prior.id);
console.log("Mobile feedback note delivered:",review.coachNote===feedback.note);
await pro("/api/workouts/"+active.id,{action:"complete",rpe:7},422,"PATCH");
const event=await db.event.create({data:{title:"Technikbesprechung",type:"VIDEO_CALL",startsAt:offset(2),minTier:"PRO",meetingUrl:"https://example.invalid/meeting"}});
assert.equal((await pro("/api/events")).items.find(e=>e.id===event.id).meetingUrl,null);
await free("/api/events/"+event.id+"/join",{},403);
assert.equal((await pro("/api/events/"+event.id+"/join",{})).meetingUrl,event.meetingUrl);
const deviceToken="test-"+randomUUID();
await pro("/api/device-token",{platform:"android",token:deviceToken});
await pro("/api/auth/logout",{deviceToken});
await pro("/api/auth/me",undefined,401);
assert.equal((await db.deviceToken.findUniqueOrThrow({where:{token:deviceToken}})).active,false);
console.log("PASS message replay, coach reply, workout ownership, logout, device deactivation and token rejection");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]});
try{
  const ctx=await browser.newContext({baseURL:origin,viewport:{width:390,height:844},hasTouch:true,locale:"de-DE",serviceWorkers:"block"});
  await ctx.grantPermissions(["camera"],{origin});
  const page=await ctx.newPage();
  const issues=[];
  page.on("pageerror",error=>issues.push(error.message.slice(0,130)));
  page.setDefaultTimeout(9000);
  async function visit(path){
    const res=await page.goto(path,{waitUntil:"domcontentloaded"});
    assert.equal(res?.status(),200,path);
    await page.locator("main h1").first().waitFor();
    await page.evaluate(()=>document.fonts.ready);
  }
  async function capture(name){
    await page.screenshot({path:output+"/"+name+".png",animations:"disabled"});
  }
  await page.goto("/login");
  await page.locator("input[name=email]").fill(athlete.email);
  await page.locator("input[name=password]").fill(password);
  await page.locator('form button[type="submit"]').first().click();
  await page.waitForURL(/\/dashboard$/);
  for(const [old,current] of Object.entries({"/athlete":"/performance","/progress":"/performance","/context":"/training/context","/events":"/coach/events","/athlete/photos":"/performance/body/photos"})){
    await visit(old);
    assert.equal(new URL(page.url()).pathname,current);
  }
  console.log("PASS authenticated browser login and all five legacy redirects");
  await visit("/recovery");
  await page.getByRole("button",{name:"Als erledigt markieren"}).click();
  await expect(page.getByRole("button",{name:"Eintrag rückgängig machen"})).toBeVisible();
  await visit("/dashboard");
  await expect(page.locator(".bd-daily-goals li").filter({hasText:"Aktive Regeneration"})).toHaveClass("done");
  await visit("/recovery");
  await page.getByRole("button",{name:"Eintrag rückgängig machen"}).click();
  await expect(page.getByRole("button",{name:"Als erledigt markieren"})).toBeVisible();
  await visit("/dashboard");
  await expect(page.locator(".bd-daily-goals li").filter({hasText:"Aktive Regeneration"})).not.toHaveClass("done");
  console.log("PASS Recovery browser mark/undo and Today state");

  for(const width of [390,320,360,375,430,1280]){
    await page.setViewportSize({width,height:width===1280?900:844});
    for(const route of ["dashboard","training","performance","recovery","coach","profile"]){
      await visit("/"+route);
      const nav=page.locator(width===1280?".app-desktop-top nav a":".app-bottom-nav a");
      assert.deepEqual(await nav.evaluateAll(links=>links.map(x=>x.getAttribute("href"))),["/dashboard","/training","/performance","/recovery","/coach"]);
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))issues.push(width+" overflow "+route);
      if(!await page.locator('a[href="/profile"]:visible').count())issues.push(width+" missing profile action "+route);
      if(route==="coach"&&width===390){
        await expect(page.getByText("Ja, heute steht Krafttraining an.",{exact:true}).first()).toBeVisible();
        if(!await page.locator(".bd-feedback-session").count())issues.push("No completed session on coach feedback");
      }
      if(route==="performance"&&width===390){
        await expect(page.locator(".before-after-panel")).toContainText("14 Tage");
        await expect(page.locator(".bd-pillar-list details")).toHaveCount(7);
        await expect(page.locator(".bd-trace-reading strong")).toHaveText("73");
        await expect(page.locator(".bd-trace-controls .bd-kicker")).toContainText("+15");
        await capture("score-"+width);
        await page.locator(".bd-pillar-list summary").first().click();
        await expect(page.locator(".bd-pillar-list details").first()).toHaveAttribute("open","");
        const ledger=page.locator(".bd-performance-ledger");
        await ledger.getByLabel("Kategorie").selectOption("test");
        await expect(ledger).toContainText("QA Leistungsdiagnostik");
        await expect(ledger).toContainText("35");
        await expect(ledger).not.toContainText("83");
        await ledger.getByLabel("Kategorie").selectOption("measurement");
        await expect(ledger).toContainText("83");
        await expect(ledger).not.toContainText("QA Leistungsdiagnostik");
        await ledger.getByLabel("Kategorie").selectOption("all");
        await capture("performance-ledger-"+width);
      }
      if(route==="training"&&width===390){
        await expect(page.locator(".bd-program-hero")).toContainText("1 / 3");
        assert.deepEqual((await page.locator(".bd-training-weeks summary strong").allTextContents()).map(s=>s.trim()),["Woche 2","Woche 3"]);
      }
      if([320,390,1280].includes(width))await capture(route+"-"+width);
    }
    console.log("Checked six authenticated screens at",width);
  }
  await page.setViewportSize({width:390,height:844});
  await visit("/training/"+active.id);
  await page.locator(".set-grid input[name=reps]").first().fill("10");
  await page.locator(".set-grid input[name=reps]").first().blur();
  await expect(page.locator(".set-done")).toHaveCount(1);
  await expect(page.locator(".rest-timer")).toBeVisible();
  const rpe=page.locator(".set-grid input[name=rpe]").first();
  for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    await expect(rpe).toBeVisible();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await rpe.fill("7");
  await rpe.blur();
  await expect.poll(async()=>(await db.setLog.findFirst({where:{workoutId:active.id,setNumber:1}}))?.rpe).toBe(7);
  console.log("PASS visible RPE at 320 and 390 px and first set saved with RPE 7");
  await ctx.setOffline(true);
  await page.locator(".set-grid input[name=reps]").last().fill("12");
  await page.locator(".set-grid input[name=reps]").last().blur();
  await expect(page.locator(".set-done")).toHaveCount(2);
  assert.equal(await db.setLog.count({where:{workoutId:active.id}}),1);
  const started=Date.now();
  await ctx.setOffline(false);
  await expect.poll(()=>db.setLog.count({where:{workoutId:active.id}})).toBe(2);
  console.log("PASS workout autosave, rest timer, offline replay in",Date.now()-started,"ms");
  await page.waitForTimeout(1200);
  if(await page.locator(".session-progress-bar strong").innerText()==="0:00")issues.push("Duration stayed zero on first start");
  await page.locator(".rest-timer button").click();
  await page.locator(".session-progress-bar").evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-80,behavior:"instant"}));
  await capture("session-390");
  await page.locator(".set-grid").evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-80,behavior:"instant"}));
  await capture("sets-390");
  await ctx.setOffline(true);
  page.once("dialog", dialog=>dialog.accept("7"));
  await page.locator(".finish-workout").click();
  await expect(page.getByText("Abschluss wartet auf Synchronisierung.",{exact:true})).toBeVisible();
  assert.equal((await db.workout.findUnique({where:{id:active.id}})).completedAt,null);
  await ctx.setOffline(false);
  await expect.poll(async()=>!!(await db.workout.findUnique({where:{id:active.id}})).completedAt).toBe(true);
  await expect(page.locator(".finish-workout")).toHaveText("ABGESCHLOSSEN");
  console.log("PASS offline finish remains pending until authenticated server confirmation");
  await visit("/coach/events");
  await expect(page.getByText("Technikbesprechung",{exact:true}).first()).toBeVisible();
  await capture("events-390");
  await visit("/profile");
  await expect(page.getByAltText("Profilbild")).toBeVisible();
  await expect.poll(()=>page.getByAltText("Profilbild").evaluate(e=>e.naturalWidth)).toBeGreaterThan(0);
  await page.getByText("Profilbild entfernen",{exact:true}).click();
  await expect(page.getByAltText("Profilbild")).toHaveCount(0);
  assert.equal(await db.profilePhoto.count({where:{userId}}),0);
  // Use the browser page context so the authenticated cookie is sent. The
  // standalone request context does not reliably inherit the page's cookie
  // jar on the hosted Playwright runner, which made this assertion report a
  // false 401 after the UI had already removed the avatar successfully.
  const avatarAfterRemoval=await page.evaluate(async()=>{
    const response=await fetch("/api/profile/photo",{credentials:"include"});
    return {status:response.status,body:await response.json()};
  });
  assert.equal(avatarAfterRemoval.status,200);
  assert.equal(avatarAfterRemoval.body.photo,null);
  console.log("PASS authenticated browser profile display and removal");
  await visit("/performance/body/photos");
  const existingPhotos=await db.mediaAsset.count({where:{ownerId:userId,kind:"PROGRESS_PHOTO"}});
  await page.getByText("Kamera öffnen",{exact:true}).click();
  await expect(page.locator("video")).toBeVisible();
  await page.locator(".bd-photo-options select").selectOption("SIDE");
  await expect(page.getByText("Seitlich zur Kamera stehen.",{exact:false})).toBeVisible();
  await expect(page.getByText("FOTO AUFNEHMEN",{exact:true})).toBeEnabled();
  await page.getByText("FOTO AUFNEHMEN",{exact:true}).click();
  await expect.poll(()=>db.mediaAsset.count({where:{ownerId:userId,kind:"PROGRESS_PHOTO"}})).toBe(existingPhotos+1);
  const captured=await db.mediaAsset.findFirst({where:{ownerId:userId,kind:"PROGRESS_PHOTO"},orderBy:{createdAt:"desc"}});
  assert.equal(captured.captureOrientation,"SIDE");assert.equal(captured.coachVisible,false);
  console.log("PASS guided synthetic-camera photo capture, orientation and private default");
  console.log("Review findings",issues);
  assert.deepEqual(issues,[]);
  assert.equal(review.coachNote,feedback.note);
}finally{
  await browser.close();
  await db.$disconnect();
}
