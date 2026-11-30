import {test,expect} from "@playwright/test";
import {PrismaClient} from "@prisma/client";
import {createHash} from "node:crypto";
test.skip(process.env.WOMEN_DASHBOARD_ENABLED!=="true","Step11 preview disabled");
const db=new PrismaClient(),host="http://127.0.0.1:3000",stamp=Date.now().toString(36);
let athleteA,athleteB,coach,admin,tokens={};
async function session(user,label){
 const token="step11_"+label+"_"+stamp;tokens[label]=token;
 await db.authSession.create({data:{userId:user.id,tokenHash:createHash("sha256").update(token).digest("hex"),expiresAt:new Date(Date.now()+3600000)}});
}
async function login(browser,label){
 const ctx=await browser.newContext();
 await ctx.addCookies([{name:"bd_session",value:tokens[label],url:host,httpOnly:true,sameSite:"Lax"}]);
 return {ctx,page:await ctx.newPage()};
}
test.beforeAll(async()=>{
 if(!process.env.DATABASE_URL?.includes("bedifferent_test"))throw Error("Isolated test database only");
 athleteA=await db.user.create({data:{email:"step11a_"+stamp+"@example.invalid",role:"ATHLETE",sex:"female",passwordHash:"test",onboardingCompleted:true,subscriptionTier:"PRO"}});
 athleteB=await db.user.create({data:{email:"step11b_"+stamp+"@example.invalid",role:"ATHLETE",sex:"male",passwordHash:"test",onboardingCompleted:true,subscriptionTier:"FREE"}});
 coach=await db.user.create({data:{email:"step11coach_"+stamp+"@example.invalid",role:"COACH",passwordHash:"test"}});
 admin=await db.user.create({data:{email:"step11admin_"+stamp+"@example.invalid",role:"ADMIN",passwordHash:"test"}});
 await db.journeyIntake.create({data:{userId:athleteA.id,selectedGoalSlugs:["athleticism","health"],selfLevel:"READY",dashboard:"WOMEN",status:"PENDING_PATHWAY"}});
 await Promise.all([[athleteA,"a"],[athleteB,"b"],[coach,"coach"],[admin,"admin"]].map(([u,label])=>session(u,label)));
});
test.afterAll(async()=>{await db.$disconnect()});
test("onboarding-selected women layout remains voluntary and no cycle tracking is autoenabled",async({browser})=>{
 const {ctx,page}=await login(browser,"a");
 await page.goto(host+"/settings");
 await expect(page.getByRole("button",{name:"FRAUENANSICHT"})).toHaveAttribute("aria-pressed","true");
 const response=await page.evaluate(async()=> (await (await fetch("/api/dashboard-preference")).json()).preference);
 expect(response.mode).toBe("WOMEN");expect(response.source).toBe("onboarding");
 expect(response.cycleModuleEnabled).toBe(false);
 await expect(page.getByText(/Beide Ansichten enthalten dieselben Sportarten, Trainingswege und Zugriffsrechte/)).toBeVisible();
 await page.goto(host+"/dashboard");
 await expect(page.getByRole("heading",{name:"Dein Rhythmus",level:1,exact:true})).toBeVisible();
 await expect(page.locator("html")).toHaveAttribute("data-training-view","women");
 await expect(page.locator(".bd-women-home").getByRole("heading",{name:"Deine Tagesform",exact:true})).toBeVisible();
 await expect(page.locator(".bd-women-home").getByRole("heading",{name:"Dein Training",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Privater Zykluskalender"})).toHaveCount(0);
 await expect(page.getByRole("link",{name:"Zykluskalender öffnen"})).toHaveCount(0);
 const localDay=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',day:'2-digit'}).format(new Date());
 const today=page.getByRole('group',{name:'Trainingstag auswählen'}).getByRole('button',{name:/^HEUTE/});
 await expect(today).toHaveAttribute('aria-pressed','true');
 await expect(today).toContainText(localDay);
 await expect(page.getByText('ERHOLUNG IM PLAN',{exact:true})).toHaveCount(0);
 await expect(page.locator('#bd-rhythm-schedule')).toContainText('Keine Einheit eingetragen.');
 await ctx.close();
});
test("preferences persist for one athlete without changing other users or earned progress",async({browser})=>{
 const a=await login(browser,"a"),b=await login(browser,"b");
 await a.page.goto(host+"/settings");
 await a.page.getByRole("button",{name:"ALLGEMEINE ANSICHT"}).click();
 await expect(a.page.getByRole("status")).toContainText("Ansicht gespeichert.");
 await a.page.goto(host+"/dashboard");
 await expect(a.page.getByRole("heading",{name:"Dein Rhythmus",level:1,exact:true})).toHaveCount(0);
 await expect(a.page.locator("html")).not.toHaveAttribute("data-training-view","women");
 await a.page.goto(host+"/settings");
 await a.page.getByRole("button",{name:"FRAUENANSICHT"}).click();
 await expect(a.page.getByRole("status")).toContainText("Ansicht gespeichert.");
 await a.page.getByRole("checkbox",{name:/Trainerinnen bevorzugen/i}).check();
 await expect(a.page.getByRole("status")).toContainText("Ansicht gespeichert.");
 const pref=await a.page.evaluate(async()=> (await (await fetch("/api/dashboard-preference")).json()).preference);
 expect(pref.mode).toBe("WOMEN");expect(pref.presenterPreference).toBe("TRAINERIN");
 await b.page.goto(host+"/settings");
 await expect(b.page.getByRole("button",{name:"ALLGEMEINE ANSICHT"})).toHaveAttribute("aria-pressed","true");
 const other=await b.page.evaluate(async()=>(await (await fetch("/api/dashboard-preference")).json()).preference);
 expect(other.mode).toBe("GENERAL");expect(other.presenterPreference).toBe("ANY");
 expect(await db.journeyIntake.count({where:{userId:athleteA.id,dashboard:"WOMEN"}})).toBe(1);
 await a.ctx.close();await b.ctx.close();
});
test("coach and admin manage only their own view; unauthenticated and cross-account writes are rejected",async({browser})=>{
 const a=await login(browser,"a"),c=await login(browser,"coach"),d=await login(browser,"admin");
 const endpoint=host+"/api/dashboard-preference";
 const original=await db.athleteDashboardPreference.findUnique({where:{userId:athleteA.id}});
 const invalid=await a.ctx.request.post(endpoint,{data:{mode:"WOMEN",presenterPreference:"ANY",userId:athleteB.id}});
 expect(invalid.status()).toBe(422);
 for(const [staff,user] of [[c,coach],[d,admin]]){
  const read=await staff.ctx.request.get(endpoint);
  expect(read.status()).toBe(200);
  expect(read.headers()["cache-control"]).toContain("private");
  expect(read.headers()["cache-control"]).toContain("no-store");
  expect((await read.json()).preference.mode).toBe("GENERAL");
  const foreign=await staff.ctx.request.post(endpoint,{data:{mode:"GENERAL",presenterPreference:"ANY",userId:athleteA.id}});
  expect(foreign.status()).toBe(422);
  const saved=await staff.ctx.request.post(endpoint,{data:{mode:"WOMEN",presenterPreference:"TRAINERIN"}});
  expect(saved.status()).toBe(200);
  const pref=(await (await staff.ctx.request.get(endpoint)).json()).preference;
  expect(pref.mode).toBe("WOMEN");expect(pref.presenterPreference).toBe("TRAINERIN");
  expect(pref.cycleModuleEnabled).toBe(false);
  expect((await db.athleteDashboardPreference.findUnique({where:{userId:user.id}})).mode).toBe("WOMEN");
  const reset=await staff.ctx.request.post(endpoint,{data:{mode:"GENERAL",presenterPreference:"ANY"}});
  expect(reset.status()).toBe(200);
  expect((await (await staff.ctx.request.get(endpoint)).json()).preference.mode).toBe("GENERAL");
 }
 expect(await db.athleteDashboardPreference.findUnique({where:{userId:athleteA.id}})).toEqual(original);
 const anonymous=await browser.newContext();
 expect((await anonymous.request.get(endpoint)).status()).toBe(401);
 expect((await anonymous.request.post(endpoint,{data:{mode:"WOMEN",presenterPreference:"ANY"}})).status()).toBe(401);
 await anonymous.close();await a.ctx.close();await c.ctx.close();await d.ctx.close();
});

test("FREE dashboard cannot reveal PRO component scores",async({browser})=>{
 const date=new Date();date.setUTCHours(0,0,0,0);
 await db.scoreSnapshot.upsert({where:{userId_date:{userId:athleteB.id,date}},create:{userId:athleteB.id,date,total:73,strength:91,completeness:80},update:{total:73,strength:91,completeness:80}});
 const {ctx,page}=await login(browser,"b");
 await page.goto(host+"/dashboard");
 await expect(page.locator('.bd-cockpit-rail').getByRole('link',{name:'73',exact:true})).toBeVisible();
 await expect(page.locator('main').getByText('91',{exact:true})).toHaveCount(0);
 await page.goto(host+"/athlete");
 await expect(page.getByRole('link',{name:'Leistungsdetails mit PRO',exact:true})).toBeVisible();
 await expect(page.locator('main').getByText('91',{exact:true})).toHaveCount(0);
 await ctx.close();
});
