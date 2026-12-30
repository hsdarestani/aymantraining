type Session={scheduledAt:Date|string|null;startedAt?:Date|string|null;completedAt?:Date|string|null};
export function trainingDay(value:Date|string,timeZone:string):string{
 const date=new Date(value);if(!Number.isFinite(date.getTime()))return "";
 let parts:Intl.DateTimeFormatPart[];
 try{parts=new Intl.DateTimeFormat("en-GB",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date)}catch{parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date)}
 return ["year","month","day"].map(type=>parts.find(p=>p.type===type)?.value).join("-");
}
export function trainingWeek(value:Date|string,timeZone:string):string{
 const key=trainingDay(value,timeZone);if(!key)return "";
 const day=new Date(key+"T12:00:00Z");day.setUTCDate(day.getUTCDate()-((day.getUTCDay()+6)%7));return day.toISOString().slice(0,10);
}
export function selectNextTraining<T extends Session>(sessions:readonly T[],now:Date,timeZone:string):T|undefined{
 const today=trainingDay(now,timeZone);
 const rank=(w:T)=>{
  if(w.completedAt)return 99;
  if(w.startedAt&&trainingDay(w.startedAt,timeZone)===today)return 0;
  if(w.startedAt)return 99;
  if(!w.scheduledAt)return 3;
  const day=trainingDay(w.scheduledAt,timeZone);return day===today?1:day>today?2:99;
 };
 return [...sessions].filter(w=>rank(w)<99).sort((a,b)=>rank(a)-rank(b)||time(a)-time(b))[0];
}
function time(w:Session){return w.scheduledAt?+new Date(w.scheduledAt):w.startedAt?+new Date(w.startedAt):Number.MAX_SAFE_INTEGER}
export function trainingWeeks<T extends Session>(sessions:readonly T[],now:Date,timeZone:string){
 const current=trainingWeek(now,timeZone),groups=new Map<string,T[]>();
 for(const workout of [...sessions].sort((a,b)=>time(a)-time(b))){
  if(!workout.scheduledAt)continue;const key=trainingWeek(workout.scheduledAt,timeZone);if(key<current)continue;
  groups.set(key,[...(groups.get(key)??[]),workout]);
 }
 return [...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(0,8);
}
export function currentTrainingWeek(now:Date,timeZone:string){
 const today=trainingDay(now,timeZone),monday=trainingWeek(now,timeZone);
 return Array.from({length:7},(_,i)=>{
  const date=new Date(Date.parse(monday+"T00:00:00Z")+i*86400000).toISOString().slice(0,10);
  return {date,offset:Math.round((Date.parse(date)-Date.parse(today))/86400000)};
 });
}
