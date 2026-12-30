import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import ts from 'typescript';
const load=async path=>ts.transpileModule(await fs.readFile(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const uri=js=>'data:text/javascript;base64,'+Buffer.from(js).toString('base64');
const daily=uri(await load('lib/daily-profile.ts'));
const {selectTodayWorkout}=await import(uri((await load('lib/today-workout.ts')).replace('./daily-profile',daily)));
const session=(id,scheduledAt,startedAt=null,completedAt=null)=>({id,scheduledAt:scheduledAt?new Date(scheduledAt):null,startedAt:startedAt?new Date(startedAt):null,completedAt:completedAt?new Date(completedAt):null});
const stale=session('stale','2026-12-29T10:00:00Z','2026-12-29T10:01:00Z');
const tomorrow=session('tomorrow','2026-12-30T23:30:00Z');
const earlier=session('earlier','2026-12-30T08:00:00Z');
const ongoing=session('ongoing',null,'2026-12-29T23:30:00Z');
const completed=session('completed','2026-12-30T10:00:00Z','2026-12-30T10:00:00Z','2026-12-30T11:00:00Z');
const today=rows=>selectTodayWorkout(rows,'2026-12-30','Europe/Berlin');
assert.equal(today([stale,tomorrow,completed]),null);
assert.equal(today([stale,earlier,tomorrow]).id,'earlier');
assert.equal(today([earlier,ongoing]).id,'ongoing');
for(const [path,field] of [['app/context/ContextClient.tsx','travelChanged'],['mobile/app/context.tsx','travelChanged']]){
 const s=await fs.readFile(path,'utf8');for(const section of ['training','performance','today'])assert(s.includes('section==="'+section+'"'));assert(s.includes(field+'?{travelModeUntil}').valueOf()||s.includes(field+'?{travelModeUntil:'));
}
console.log('PASS: stale/future/completed sessions excluded, local-day boundary and current session priority, independent context sections');
