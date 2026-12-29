import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
let user={id:"athlete-a",timezone:"Europe/Berlin"},sameOrigin=true;
const rows=new Map();
const key=({userId,date})=>userId+"|"+date.toISOString().slice(0,10);
const db={dailyRecoveryCompletion:{
 upsert:async ({where,create,update})=>{
   assert.deepEqual(update,{});
   assert.equal(key(where.userId_date),key(create));rows.set(key(create),create);
 },
 deleteMany:async ({where})=>{rows.delete(key(where));}
}};
const compile=file=>ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
const daily={exports:{}};
new Function("module","exports",compile("lib/daily-profile.ts"))(daily,daily.exports);
const http={requireApiUser:async()=>user,isSameOrigin:()=>sameOrigin,errorJson:(error,status)=>Response.json({ok:false,error},{status})};
const mod={exports:{}};
new Function("require","module","exports",compile("app/api/recovery/completion/route.ts"))(name=>{
 if(name.endsWith("/db"))return {prisma:db};
 if(name.endsWith("/http"))return http;
 if(name.endsWith("/daily-profile"))return daily.exports;
 if(name==="next/server")return {NextResponse:Response};
 return require(name);
},mod,mod.exports);
const day=daily.exports.localDateKey(new Date(),"Europe/Berlin");
const call=body=>mod.exports.POST(new Request("https://example.invalid/api/recovery/completion",{method:"POST",body:JSON.stringify(body)}));
assert.equal((await call({date:day,completed:true,userId:"victim"})).status,422);
assert.equal((await call({date:"2000-01-01",completed:true})).status,409);
sameOrigin=false;assert.equal((await call({date:day,completed:true})).status,403);sameOrigin=true;
assert.equal(rows.size,0);
user=null;assert.equal((await call({date:day,completed:true})).status,401);
user={id:"athlete-a",timezone:"Europe/Berlin"};
assert.equal((await call({date:day,completed:true})).status,200);
assert.equal((await call({date:day,completed:true})).status,200);assert.equal(rows.size,1);
user={id:"athlete-b",timezone:"Europe/Berlin"};
await call({date:day,completed:false});assert.equal(rows.size,1);
await call({date:day,completed:true});assert.equal(rows.size,2);
user={id:"athlete-a",timezone:"Europe/Berlin"};
await call({date:day,completed:false});assert.equal(rows.size,1);
assert(rows.has("athlete-b|"+day));
console.log("PASS: active recovery auth, origin, same local date, idempotency, undo, cross-account isolation with mocked DB");
