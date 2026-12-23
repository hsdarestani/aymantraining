from pathlib import Path
p=Path("lib/api.ts")
s=p.read_text()
p.write_text(s[:s.index('export async function api')]+'''
const now=Date.now();
const date=(n=0)=>new Date(now+n*86400000).toISOString().slice(0,10);
const today=date();
const unit={id:"test",title:"Kraft & Stabilität",scheduledAt:today+"T17:00:00Z",exercises:[{}, {}, {}, {}, {}, {}]};
const user={name:"Lina",id:"demo",tier:"PRO",role:"ATHLETE",onboardingCompleted:true};
const dashboardPreference={enabled:true,mode:"WOMEN"};
const fixture={user,dashboardPreference,cycleJournalEnabled:true,cycle:{day:7},goals:["athleticism"],
dailyProfile:{date:today,timeZone:"Europe/Berlin",profile:{value:82,completeness:90,recordedDate:today},today:{energy:8,sleepHours:7.5,hasCheckIn:true},journey:{confirmedLevel:"READY"},plan:{scheduled:1,completed:0}},
dayStrip:[-1,0,1].map(offset=>({date:date(offset),offset,workouts:offset?[]:[unit]})),nextWorkout:unit};
export async function api<T=any>(path:string,init:RequestInit={}):Promise<T>{
 if(path==="/api/mobile/dashboard"||path==="/api/auth/me")return fixture as T;
 if(path==="/api/cycle")return {available:true,enabled:true,shareWithCoach:false,remindersEnabled:false,cycleLengthDays:28,lastPeriodStart:date(-6),forecast:{day:7,estimatedNextStarts:[date(22)]},entries:[{date:date(-6),flow:"LIGHT",energy:7,symptoms:[],planChoice:"AS_PLANNED"}]} as T;
 if(path.startsWith("/api/workouts"))return {workouts:[unit]} as T;
 if(path.includes("journey/overview"))throw Error("disabled in fixture");
 return {item:null} as T;
}
''')
p=Path("lib/session.ts")
p.write_text(p.read_text().replace('export const getSession=()=>SecureStore.getItemAsync(KEY);','export const getSession=async()=>"local-demo";'))
p=Path('app/index.tsx')
p.write_text('import {Redirect} from "expo-router";export default function Entry(){return <Redirect href="/(tabs)"/>}')
p=Path('app/(tabs)/index.tsx')
s=p.read_text().replace("void registerPush().catch(() => undefined);","")
p.write_text('import {useEffect as reviewEffect} from "react";\n'+s.replace("export default function Home() {",'''export default function Home() {
 reviewEffect(()=>{
 const jobs=[setTimeout(()=>router.push("/cycle"),15000),setTimeout(()=>router.replace("/(tabs)/training"),26000)];
 return ()=>jobs.forEach(clearTimeout)
 },[]);'''))
