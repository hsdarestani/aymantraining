type Entry={id:string;path:string;method:"POST"|"PATCH";body:any};
const key=(owner:string)=>"bd_workout_outbox_v3:"+encodeURIComponent(owner);
export function webWorkoutOutbox(owner:string):Entry[]{
 const raw=localStorage.getItem(key(owner));if(!raw)return [];
 const parsed=JSON.parse(raw);if(!Array.isArray(parsed))throw new Error("Offline-Speicher konnte nicht gelesen werden.");
 return parsed;
}
let pending:Promise<unknown>=Promise.resolve();
function locked<T>(owner:string,work:()=>Promise<T>):Promise<T>{
 const run=()=>typeof navigator!=="undefined"&&navigator.locks?navigator.locks.request(key(owner),work):work();
 const next=pending.then(run,run);pending=next.catch(()=>undefined);return next;
}
export function queueWebWorkout(owner:string,path:string,method:Entry["method"],body:any){
 return locked(owner,async()=>{
  const entries=webWorkoutOutbox(owner);
  const old=entries.findIndex(e=>e.path===path&&e.method===method&&(method==="PATCH"?e.body.action===body.action:e.body.exerciseId===body.exerciseId&&e.body.setNumber===body.setNumber));
  const entry={id:crypto.randomUUID(),path,method,body};
  if(old>=0)entries[old]=entry;else entries.push(entry);
  localStorage.setItem(key(owner),JSON.stringify(entries));
 });
}
export function cancelWebCompletion(owner:string,path:string){
 return locked(owner,async()=>{const entries=webWorkoutOutbox(owner),keep=entries.filter(e=>!(e.path===path&&e.method==="PATCH"&&e.body.action==="complete"));localStorage.setItem(key(owner),JSON.stringify(keep));return keep.length!==entries.length;});
}
export function flushWebWorkout(owner:string){
 return locked(owner,async()=>{
  const entries=webWorkoutOutbox(owner);let sent=0,error:string|undefined,blocked=false;
  for(const entry of entries){
   try{
    const response=await fetch(entry.path,{method:entry.method,headers:{"content-type":"application/json","x-bd-offline-owner":owner},body:JSON.stringify(entry.body)});
    if(!response.ok){blocked=response.status>=400&&response.status<500&&response.status!==408;error=(await response.json().catch(()=>({}))).error;break;}
    sent++;localStorage.setItem(key(owner),JSON.stringify(entries.slice(sent)));
   }catch{break;}
  }
  return {remaining:entries.length-sent,error,blocked};
 });
}
