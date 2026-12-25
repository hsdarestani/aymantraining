import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import ts from "typescript";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const {outputText} = ts.transpileModule(read("lib/review-state.ts"), {
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}
});
const {countSets, journalFields, shiftDay} = await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));
assert.deepEqual(countSets([],{}),{total:0,completed:0,counts:[]});
assert.deepEqual(countSets([{exerciseId:"a",targetSets:2},{exerciseId:"b",targetSets:1}],{
  "a:1":{done:true},"a:2":{done:false},"b:1":{done:true,queued:true},"b:2":{done:true}
}),{total:3,completed:2,counts:[1,1]});
assert.equal(shiftDay("2024-03-01",-1),"2024-02-29");
assert.equal(shiftDay("2026-03-29",1),"2026-03-30");
assert.equal(shiftDay("2026-12-31",1),"2027-01-01");
const entry={date:"2026-10-04",flow:null,symptoms:[],mood:null,energy:5,discomfort:0,planChoice:"REST"};
assert.deepEqual(journalFields({...entry,id:"private",updatedAt:"timestamp"}),entry);

const chrome=read("components/NativeChrome.tsx");
const routes=readdirSync(new URL("../app/",import.meta.url),{recursive:true})
  .filter(name=>name.endsWith(".tsx")&&!name.endsWith("_layout.tsx"));
for(const name of routes){
  const source=read("app/"+name);
  assert(!/[→←↗]/u.test(source),name+" contains a decorative arrow");
  if(name==="index.tsx"||name==="onboarding.tsx"||name.startsWith("(tabs)")) continue;
  const route=name.split("/")[0].replace(".tsx","");
  assert(chrome.includes(route+': "')||chrome.includes('"'+route+'": "'),"Missing header for "+route);
  assert(!source.includes("<Brand compact"),"Duplicated header in "+name);
}
assert(!/journalEnergy|cycle\.day/.test(read("app/(tabs)/index.tsx")));
const settings=read("app/settings.tsx");
assert(settings.includes('router.push("/cycle")') && !settings.includes("cycleJournalEnabled"),
  "Consent must remain reachable before a journal exists");
assert(settings.includes("{appearance.women && calendar}") && settings.includes("{!appearance.women && calendar}"));
assert(read("app/(tabs)/training.tsx").includes("!needsPlacement && nextChapter"));
assert(!read("app/technique-video.tsx").includes("upload(result.uri)"));
console.log("Journal, calendar, set counters and "+routes.length+" native route checks passed");
