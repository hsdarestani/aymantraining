import fs from "node:fs/promises";
import assert from "node:assert/strict";
import ts from "typescript";
const read=path=>fs.readFile(path,"utf8");
const load=async path=>import("data:text/javascript;base64,"+Buffer.from(ts.transpileModule(await read(path),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText).toString("base64"));
assert.equal(await read("lib/performance-evidence.ts"),await read("mobile/lib/performance-evidence.ts"));
const {createEvidence,filterEvidence}=await load("lib/performance-evidence.ts");
const rows=createEvidence({scores:[{date:"2026-12-30",total:0,completeness:80},{date:"2026-12-30",total:95,completeness:0}],
 tests:[{id:"pending",name:"pending",completedAt:null,results:[]},{id:"test",name:"test",completedAt:"2026-12-29T23:15:00Z",results:[{metric:"reps",value:20,unit:"Wdh"},{metric:"duration",value:35,unit:"s"}]}],
 body:[{id:"empty",date:"2026-12-29"},{id:"m",date:"2026-12-30",weightKg:72,waistCm:82,bodyFat:19},{id:"old",date:"2025-01-01",weightKg:60}],
 workouts:[{id:"uncompleted",title:"pending workout",completedAt:null},{id:"done",title:"completed",completedAt:"2026-12-30T12:00:00Z"},{id:"future",title:"future",completedAt:"2026-12-31T12:00:00Z"}]});
const filter=(kind,days=30,today="2026-12-30")=>filterEvidence(rows,kind,days,today,"Europe/Berlin");
assert.equal(filter("test",1).length,1);assert.equal(filter("test")[0].values.length,2);
assert.equal(filter("score").length,1);assert.equal(filter("score")[0].values[0].value,0);
assert.equal(filter("measurement").length,1);assert.equal(filter("measurement")[0].values.length,3);
assert.deepEqual(filter("workout").map(w=>w.id),["done"]);
const {scoreQuality}=await load("lib/score-view.ts");
const point=date=>({date:new Date(date),completeness:50,strength:60,endurance:50,athleticism:null,mobility:null,recovery:null,fuel:null,consistency:null});
const same=[point("2026-12-30T01:00Z"),point("2026-12-30T18:00Z")];
assert.equal(scoreQuality(same[1],same).comparableHistory,false);
const distinct=[point("2026-12-29T00:00Z"),point("2026-12-30T00:00Z")];
assert.equal(scoreQuality(distinct[1],distinct).comparableHistory,true);
const previous=process.env.BD_SCORE_PROJECTION_POLICY;delete process.env.BD_SCORE_PROJECTION_POLICY;
assert.equal(scoreQuality(distinct[1],distinct).projectionAllowed,false);
if(previous!=null)process.env.BD_SCORE_PROJECTION_POLICY=previous;
console.log("PASS: combined history, all test results, body values, real zero vs missing, local-date and type filters, distinct-day trend and unapproved projection guard");
