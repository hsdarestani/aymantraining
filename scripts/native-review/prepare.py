"""Instrument a disposable source copy for screenshots. Never modify the app checkout."""
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
phase = sys.argv[1]
assert phase in ('before','after')
dest = Path.cwd() / ('capture-' + phase)
dest.mkdir()
ref = 'd9819a9ac4089018ff33ee7536c625d884a74f97' if phase == 'before' else 'HEAD'
archive = subprocess.check_output(['git','-C',root,'archive',ref+':mobile'])
subprocess.run(['tar','-x','-C',dest],input=archive,check=True)
shutil.copytree(root/'mobile/node_modules',dest/'node_modules',symlinks=True)
shutil.copy(Path(__file__).with_name('fixtures.ts.txt'),dest/'fixtures.ts')

def replace(name, old, new):
    p=dest/name
    source=p.read_text()
    assert old in source,name
    p.write_text(source.replace(old,new,1))

# No account, external requests or push handlers in this test bundle.
p=dest/'lib/api.ts'
s=p.read_text()
p.write_text('import {fixture} from "../fixtures";\n'+s[:s.index('  const token =')]+
             '  return fixture(path) as T;\n}\n')
replace('lib/session.ts','()=>SecureStore.getItemAsync(KEY)',
        'async()=>globalThis.qaCase==="register"?null:"local-review"')
(dest/'lib/push.ts').write_text('export const installPushHandlers=()=>()=>{},clearPushRegistration=async()=>{},setPushNavigationReady=()=>{},registerPush=async()=>{};')
replace('app/index.tsx','setRegister] = useState(false)','setRegister] = useState(globalThis.qaCase==="register")')
replace('app/onboarding.tsx','setStep]=useState(1)','setStep]=useState(globalThis.qaStep||1)')
replace('app/(tabs)/coach.tsx','>("feedback")','>(globalThis.qaCase==="messages"?"messages":"feedback")')
replace('app/workout/[id].tsx','setTechnique]=useState<any>(null)',
        'setTechnique]=useState<any>(globalThis.qaCase==="technique"?require("../../fixtures").exercise:null)')
replace('app/_layout.tsx','export default function Layout()', 'require("react-native").LogBox.ignoreLogs(["Require cycle:","[Reanimated]","This method is deprecated","SafeAreaView has been deprecated"]);\nexport default function Layout()')
replace('app/_layout.tsx','  const segments=useSegments();','''  const segments=useSegments();
  useEffect(()=>{
    if(!ready)return;
    const base="http://127.0.0.1:8089/";
    async function run(){
      let next="next";
      while(true){
        const {name,path,women,step}=await (await fetch(base+next)).json();
        if(!name)return;
        globalThis.qaWomen=women;
        globalThis.qaCase=name;
        globalThis.qaStep=step;
        applyDashboardAppearance({enabled:true,mode:women?"WOMEN":"GENERAL"});
        router.replace(path);
        await new Promise(resolve=>setTimeout(resolve,2000));
        next="capture/"+name;
      }
    }
    const timer=setTimeout(run,3500);
    return()=>clearTimeout(timer);
  },[ready]);''')
