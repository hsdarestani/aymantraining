"""Instrument only a disposable copy. Use real login, SecureStore, tabs and signOut."""
from pathlib import Path
import shutil, subprocess, sys
dest=Path("auth-copy")
dest.mkdir()
subprocess.run(["tar","-x","-C",str(dest)],input=subprocess.check_output(["git","archive","HEAD:mobile"]),check=True)
shutil.copytree("mobile/node_modules",dest/"node_modules",symlinks=True)
def replace(name,old,new):
    p=dest/name
    source=p.read_text()
    assert old in source,name
    p.write_text(source.replace(old,new,1))
host="localhost" if sys.argv[1]=="ios" else "127.0.0.1"
replace("lib/api.ts",'https://bedifferent.smarbiz.sbs','http://'+host+':3391')
# No notifications or external registrations during an isolated login.
(dest/"lib/push.ts").write_text('export const installPushHandlers=()=>()=>{},clearPushRegistration=()=>null,setPushNavigationReady=()=>{},registerPush=async()=>({ok:false});')
replace("app/index.tsx",'const [email, setEmail] = useState("");','const [email, setEmail] = useState(require("../auth.json").email);')
replace("app/index.tsx",'const [password, setPassword] = useState("");','const [password, setPassword] = useState(require("../auth.json").password);')
replace("app/index.tsx",'  async function submit()', '''  useEffectForQA();
  function useEffectForQA(){
    require("react").useEffect(()=>{
      if(!checking && !globalThis.qaSubmitted){
        globalThis.qaSubmitted=true;
        const timer=setTimeout(()=>void submit(),1000);
        return ()=>clearTimeout(timer);
      }
    },[checking]);
  }
  async function submit()''')
replace("app/_layout.tsx","export default function Layout()", 'require("react-native").LogBox.ignoreAllLogs();\nexport default function Layout()')
replace("app/_layout.tsx","  const segments=useSegments();",'''  const segments=useSegments();
  globalThis.qaPath=segments.join("/");
  useEffect(()=>{
    if(!ready||globalThis.qaStarted)return;
    globalThis.qaStarted=true;
    const endpoint="http://HOST:8089/";
    const sleep=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
    const notify=async name=>{
      const response=await fetch(endpoint+name);
      if(!response.ok)throw Error("signal");
    };
    async function check(){
      const session=require("../lib/session");
      const checkRoute=async (path)=>{
        for(let i=0;i<30;i++){
          if(globalThis.qaPath===path||globalThis.qaPath===path+"/index"||(path===""&&globalThis.qaPath==="index"))return;
          await sleep(500);
        }
        throw Error("route");
      };
      let phase="session";
      try{
        for(let i=0;i<60&&!await getSession();i++)await sleep(500);
        const token=await getSession(), owner=await session.getSessionUser();
        if(!token||!owner)throw Error("missing");
        phase="owner";
        if((await api("/api/auth/me")).user.id!==owner)throw Error("owner");
        phase="score-data";
        const twin=await api("/api/digital-twin");
        phase="score";
        if(twin.quality.projectionAllowed||twin.target.projected!==null||twin.current.total!==73)throw Error("score");
        await notify("auth");
        for(const [name,path] of [["today","(tabs)"],["training","(tabs)/training"],["performance","(tabs)/progress"],["recovery","(tabs)/recovery"],["coach","(tabs)/coach"],["profile","(tabs)/athlete"]]){
          phase=name;
          if(name!=="today")router.replace("/"+path);
          await checkRoute(name==="profile"?"profile":path);
          await sleep(3500);
          await notify("shot/"+name);
        }
        phase="logout";
        const signOut=require("../lib/logout").signOut;
        await Promise.all([signOut(),signOut()]);
        if(await getSession()||await session.getSessionUser())throw Error("retained");
        await checkRoute("");
        phase="revocation";
        const response=await fetch(require("../lib/api").API+"/api/auth/me",{headers:{Authorization:"Bearer "+token,"x-bd-client":"mobile"}});
        if(response.status!==401)throw Error("revocation");
        await sleep(2000);
        await notify("shot/logout");
        await notify("done");
      }catch(error){await notify("failed/"+phase)}
    }
    const timer=setTimeout(check,2000);
    return ()=>clearTimeout(timer);
  },[ready]);'''.replace("HOST",host))
