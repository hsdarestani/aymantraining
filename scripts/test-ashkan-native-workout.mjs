import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';
async function load(path,prepend=''){
 const source=(await fs.readFile(path,'utf8')).replace(/^import .*;\n/gm,'');
 const js=ts.transpileModule(prepend+'\n'+source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
}
const entry=await load('mobile/lib/workout-entry.ts');
assert.equal(entry.setPayload('a',1,{rpe:'8'}),null);
assert.equal(entry.setPayload('a',1,{reps:'8',rpe:'11'}),null);
assert.deepEqual(entry.setPayload('a',1,{reps:'8',weightKg:'12,5'}),{exerciseId:'a',setNumber:1,reps:8,weightKg:12.5,rpe:null});
assert.deepEqual(entry.setPayload('a',2,{durationS:'45'},true),{exerciseId:'a',setNumber:2,durationS:45,weightKg:null,rpe:null});
assert.equal(entry.draftFromSaved({durationS:45},true).done,true);
assert.equal(entry.draftFromSaved({rpe:8}).done,false);
assert.equal(entry.isBodyweight('Eigengewicht'),true);assert.equal(entry.isBodyweight('Kurzhantel'),false);
assert.equal(entry.formatElapsed(1000,62000),'1:01');
assert.equal(entry.sameDraft({reps:'8',rpe:'4'},{reps:'8',rpe:'5'}),false);
const storage=new Map();let user='a',token='a-token',mode='online';
class ApiError extends Error{constructor(status){super('API');this.status=status;}}
const workout={id:'w',sets:[],exercises:[{exerciseId:'a'}]};
globalThis.cacheMocks={AsyncStorage:{getItem:async k=>storage.get(k)||null,setItem:async(k,v)=>storage.set(k,v)},getSession:async()=>token,getSessionUser:async()=>user,ApiError,api:async path=>{if(mode==='offline')throw Error('Network');if(mode==='denied')throw new ApiError(403);return path.includes('?')?{workouts:[workout]}:{workout,previousSets:{}}}};
const cache=await load('mobile/lib/workout-cache.ts','const {AsyncStorage,getSession,getSessionUser,ApiError,api}=globalThis.cacheMocks;');
assert.equal((await cache.cachedTraining()).offline,false);
mode='offline';assert.equal((await cache.cachedWorkout('w')).data.workout.id,'w');
await cache.cacheSavedSet('w',token,workout,{}, {exerciseId:'a',setNumber:1,reps:8});
assert.equal((await cache.cachedWorkout('w')).data.workout.sets[0].reps,8);
await cache.cacheSavedSet('w',token,workout,{}, {exerciseId:'a',setNumber:1,reps:9});
assert.equal((await cache.cachedWorkout('w')).data.workout.sets.length,1);
assert.equal((await cache.cachedWorkout('w')).data.workout.sets[0].reps,9);
mode='denied';await assert.rejects(cache.cachedWorkout('w'),ApiError);
mode='offline';user='b';token='b-token';await assert.rejects(cache.cachedWorkout('w'));
await cache.cacheSavedSet('w','a-token',workout,{}, {exerciseId:'a',setNumber:1,reps:10});
await assert.rejects(cache.cachedWorkout('w'));
user='a';token='a-token';assert.equal((await cache.cachedWorkout('w')).data.workout.sets[0].reps,9);
console.log('PASS: optional RPE, timed sets, elapsed time, bodyweight, cached plan/set recovery, permission denial and account isolation');
delete globalThis.cacheMocks;
