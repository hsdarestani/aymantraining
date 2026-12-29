import assert from 'node:assert/strict';
import ts from 'typescript';
import fs from 'node:fs/promises';
async function load(path){const source=await fs.readFile(path,'utf8');const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));}
const {radarPoints}=await load('mobile/lib/radar-data.ts');
const points=radarPoints(['a','b','c','d'],{a:0,b:null,c:50,d:Infinity});
assert.deepEqual(points[0],{x:150,y:150});assert.equal(points[1],null);assert.equal(points[2].y,206);assert.equal(points[3],null);
const {comparisonPair}=await load('mobile/lib/photo-comparison.ts');
const photo=(id,date,orientation)=>({id,createdAt:date,captureOrientation:orientation,coachVisible:false});
const photos=[photo('a','2026-01-01','FRONT'),photo('b','2026-01-15','FRONT'),photo('c','2026-02-01','SIDE'),photo('d','2026-03-01',null),photo('e','2026-01-20','FRONT')];
assert.equal(comparisonPair(photos,'SIDE','',''),null);
assert.equal(comparisonPair(photos,'FRONT','a','b').days,14);
assert.equal(comparisonPair(photos,'FRONT','a','e').days,19);
assert.notEqual(comparisonPair(photos,'FRONT','a','a').before.id,comparisonPair(photos,'FRONT','a','a').after.id);
assert.equal(comparisonPair(photos,'FRONT','c','d').before.id,'a');
const {pillarGuidance}=await load('lib/score-pillars.ts');assert.equal(Object.keys(pillarGuidance).length,7);
const catalog=JSON.parse(await fs.readFile('lib/i18n/en.json','utf8'));for(const {basis,action} of Object.values(pillarGuidance)){assert(catalog[basis]);assert(catalog[action]);}
console.log('PASS: missing vs zero radar geometry, same-perspective distinct date pairs, all 7 score explanations and translations');
