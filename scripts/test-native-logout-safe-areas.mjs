import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";

const read=(path)=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const settings=read("mobile/app/settings.tsx");
const profile=read("mobile/app/profile.tsx");
const login=read("mobile/app/index.tsx");
const tabs=read("mobile/app/(tabs)/_layout.tsx");
const root=read("mobile/app/_layout.tsx");
const dock=read("mobile/components/NativeChrome.tsx");

// Execute the real route, sign-out and SecureStore adapter with platform boundaries stubbed.
function load(path, imports) {
  const {outputText}=ts.transpileModule(read(path),{fileName:path,compilerOptions:{
    module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,
  }});
  const exports={};
  new Function("require","exports",outputText)(name=>{
    assert(Object.hasOwn(imports,name),"Unexpected dependency: "+name);
    return imports[name];
  },exports);
  return exports;
}

const Redirect=Symbol("Redirect");
const legacy=load("mobile/app/(tabs)/athlete.tsx",{
  "expo-router":{Redirect},"react/jsx-runtime":{jsx:(type,props)=>({type,props})},
});
assert.deepEqual(legacy.default(),{type:Redirect,props:{href:"/profile"}},"ATHLET deep links open Profile");
assert.match(tabs,/name="athlete"\s+options=\{\{\s*href:\s*null\s*\}\}/,"ATHLET must stay out of the tab bar");
for(const [name,source] of [["Settings",settings],["Profile",profile]]){
  assert.match(source,/import\s*\{\s*signOut\s*\}\s*from\s*["']\.\.\/lib\/logout["']/,name+" imports shared logout");
  assert.match(source,/async function logout\(\)\s*\{[^]*?await signOut\(\)/,name+" calls shared logout");
  assert(source.includes("onPress={logout}"),name+" exposes the logout action");
}

const storage=new Map();
const session=load("mobile/lib/session.ts",{"expo-secure-store":{
  setItemAsync:async(k,v)=>storage.set(k,v),getItemAsync:async k=>storage.get(k)??null,
  deleteItemAsync:async k=>storage.delete(k),
}});
const requests=[],events=[];
let offline=false;
const {signOut}=load("mobile/lib/logout.ts",{
  "./session":session,
  "./push":{clearPushRegistration:()=>"test-device"},
  "./api":{api:async(path,init)=>{
    requests.push([path,init.method,JSON.parse(init.body),await session.getSession()]);
    if(offline)throw new Error("offline");
  }},
  "./recorded-audio":{stopRecordedAudio:()=>events.push("stop")},
  "../theme":{applyDashboardAppearance:()=>events.push("reset")},
  "expo-router":{router:{canDismiss:()=>!offline,dismissAll:()=>events.push("dismiss"),
    replace:path=>events.push([path,storage.size])}},
});
for(offline of [false,true]){
  await session.setSession("test-session","test-owner");
  const pending=signOut();
  assert.equal(signOut(),pending,"Repeated taps must share one request");
  await pending;
  assert.deepEqual(requests.splice(0),[["/api/auth/logout","POST",{deviceToken:"test-device"},"test-session"]]);
  assert.equal(await session.getSession(),null);
  assert.equal(await session.getSessionUser(),null);
  assert.deepEqual(events.splice(0),["stop","reset",...(offline?[]:["dismiss"]),["/",0]]);
}
assert(login.includes("useFocusEffect"),"Login must recheck credentials on focus");
assert.match(login,/\(await getSession\(\)\)\s*!==\s*token/,"Late auth calls must not resurrect signed-out sessions");
assert.match(tabs,/authorized\s*===\s*false.*<Redirect href="\/"\/>/,"Tabs require a valid session");
assert(root.includes("useSafeAreaInsets")&&root.includes("topInset"),"Root must respect Android top inset");
assert(settings.includes("<LanguagePicker inline/>"),"Language remains available in settings");
assert(root.includes("header: () => <NativeChrome") && root.includes("headerShown: Boolean(title)"),
  "The stack reserves space for the native screen header");
assert(root.includes("paddingBottom:keyboardVisible ? 0 : insets.bottom"),"Nested screens avoid the home indicator and adjust to the keyboard");
assert(dock.includes("router.canGoBack()") && dock.includes('router.replace("/(tabs)")'),"Direct links must have a way home");
assert(!dock.includes("<Modal"),"No duplicate navigation menu on details");
console.log("Native session, safe areas and stack navigation contracts passed");
