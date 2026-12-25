import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=(path)=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const session=read("mobile/lib/logout.ts");
const athlete=read("mobile/app/(tabs)/athlete.tsx");
const settings=read("mobile/app/settings.tsx");
const profile=read("mobile/app/profile.tsx");
const login=read("mobile/app/index.tsx");
const tabs=read("mobile/app/(tabs)/_layout.tsx");
const root=read("mobile/app/_layout.tsx");
const dock=read("mobile/components/NativeChrome.tsx");

assert(session.includes('/api/auth/logout'),"Logout must revoke the remote session");
assert(session.includes("await clearSession()"),"Logout must clear on-device credentials");
assert(session.includes('router.replace("/")'),"Logout must return to the login page");
for(const [name,source] of [["ATHLET",athlete],["Settings",settings],["Profile",profile]]){
  assert(source.includes("signOut()"),name+" must use central sign-out");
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
