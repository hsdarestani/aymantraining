import { countSets } from "../../lib/review-state";
import { Meter,reveal,useMotionOff } from "../../components/Flow";
import { Check,CloudUpload,ChevronDown,ChevronRight,X } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { translate } from "../../lib/i18n/locale";
import { FieldLink,FieldState } from "../../components/FieldKit";
import CoachAudioControls from "../../components/CoachAudioControls";
import { FieldAction } from "../../components/FieldKit";

import { Copy,ExerciseName,LocalizedTextInput } from "../../components/Locale";

import { useEffect,useRef,useState } from "react";
import { ActivityIndicator,AppState,Image,Modal,Pressable,TextInput,ScrollView,StyleSheet,Text,View,Vibration } from "react-native";

import { router,useLocalSearchParams } from "expo-router";
import { API,api } from "../../lib/api";
import { enqueue,flushOutbox,getOutbox,cancelQueuedCompletion } from "../../lib/offline";
import { exerciseVideoSource,localMediaUri,preloadCurrentPlanMedia } from "../../lib/media-cache";
import Animated from "react-native-reanimated";
import { useVideoPlayer,VideoView } from "expo-video";
import * as Network from "expo-network";
import {cachedWorkout,cacheSavedSet,transient} from "../../lib/workout-cache";
import {type SetDraft,setPayload,draftFromSaved,sameDraft,isBodyweight,formatElapsed} from "../../lib/workout-entry";
import { getSession } from "../../lib/session";
import { useCoachVoice } from "../../lib/coach-voice";
import { radius,themedStyles,useAppearance } from "../../theme";

function TechniqueModal({item,media,token,onClose}:{item:any;media:Record<string,string>;token:string|null;onClose:()=>void}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const reduce=useMotionOff();
 const source=item?.videoUrl?exerciseVideoSource(item.videoUrl,media[item.videoUrl],token):null;
 const player=useVideoPlayer(source,p=>{if(source){p.loop=true;p.muted=true;p.play()}});
 const images=[item?.imageStart,item?.imageMiddle,item?.imageEnd].filter(Boolean);
 return <Modal visible={Boolean(item)} transparent animationType={reduce?"none":"slide"} onRequestClose={onClose}><SafeAreaView style={s.modalSafe}>
   <View style={s.modalHead}>
    <Text accessibilityRole="header" style={s.modalTitle}>
     {item?<ExerciseName exercise={item}/>:<Copy text="TECHNIK"/>}
    </Text>
    <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={translate("SCHLIESSEN")}
      style={({pressed})=>[s.modalClose,pressed&&{opacity:.5}]}>
      <X size={25} color={appearance.C.volt}/>
    </Pressable>
   </View>
   <ScrollView contentContainerStyle={s.modalContent}>
  <View style={s.modalImages}>{images.map((u:any,i:number)=><Image key={u} source={{uri:media[u]||(u.startsWith("http")?u:API+u)}} style={s.modalImage}/>)}</View>
  {source?<VideoView style={s.modalVideo} player={player} nativeControls contentFit="cover"/>:<Text style={s.modalHint}><Copy text={"Für diese Übung ist noch kein Trainervideo hinterlegt."}/></Text>}
  <Text style={s.modalHint}>{item?.coachCue1||""}</Text><Text style={s.modalHint}>{item?.coachCue2||""}</Text><Text style={s.modalHint}>{item?.coachCue3||""}</Text>
 </ScrollView></SafeAreaView></Modal>;
}

export default function Workout(){
  const appearance = useAppearance();
  const {C} = appearance;
  const s = getStyles(appearance);
 const {id}=useLocalSearchParams<{id:string}>();
 const voice=useCoachVoice("COOL_DOWN");
 const [open,setOpen]=useState<number|null>(null);
 const [saving,setSaving]=useState("");
 const [attempt,retry]=useState(0);
 const [cooldown,setCooldown]=useState(false);
 const [w,setW]=useState<any>(null);
 const [loadError,setLoadError]=useState("");
 const [sets,setSets]=useState<Record<string,SetDraft>>({});
 const setsRef=useRef<Record<string,SetDraft>>({});
 const pending=useRef<Promise<void>>(Promise.resolve());
 const completedKeys=useRef(new Set<string>());
 const ownerToken=useRef<string|null>(null);
 const [prior,setPrior]=useState<Record<string,any>>({});
 const [offline,setOffline]=useState(false);
 const [startTime,setStartTime]=useState(Date.now());
 const [now,setNow]=useState(Date.now());
 function updateSets(fn:(old:Record<string,SetDraft>)=>Record<string,SetDraft>){setsRef.current=fn(setsRef.current);setSets(setsRef.current);}
 function edit(key:string,field:"weightKg"|"reps"|"durationS"|"rpe",value:string){updateSets(old=>({...old,[key]:{...old[key],[field]:value,done:false,queued:false}}));}
 const [finishing,setFinishing]=useState(false);
 const finishLock=useRef(false);
 const [queuedFinish,setQueuedFinish]=useState(false);
 const queuedFinishRef=useRef(false);
 function markQueued(value:boolean){queuedFinishRef.current=value;setQueuedFinish(value);}
 const [restUntil,setRestUntil]=useState(0);
 const rest=Math.max(0,Math.ceil((restUntil-now)/1000));
 const setRest=(seconds:number)=>setRestUntil(seconds>0?Date.now()+seconds*1000:0);
 const [media,setMedia]=useState<Record<string,string>>({});
 const [mediaToken,setMediaToken]=useState<string|null>(null);

 const [finishOpen,setFinishOpen]=useState(false);
 const [finishRpe,setFinishRpe]=useState<number|null>(null);
 const [finishNote,setFinishNote]=useState("");
 const [achievement,setAchievement]=useState("");
 const [technique,setTechnique]=useState<any>(null);

 useEffect(()=>{
   let active=true;
   async function load(){
     ownerToken.current=await getSession();setMediaToken(ownerToken.current);
     const {data:x,offline:cached}=await cachedWorkout(id);
     if(!active)return;
     const workout:any=x.workout;setOffline(cached);setPrior(x.previousSets??{});
     setStartTime(workout.startedAt?Date.parse(workout.startedAt):Date.now());
     if(!workout.completedAt&&!cached&&!workout.startedAt)void api(`/api/workouts/${id}`,{method:"PATCH",body:JSON.stringify({action:"start"})}).then((result:any)=>{if(active&&result.workout?.startedAt)setStartTime(Date.parse(result.workout.startedAt));}).catch(()=>undefined);
     const init:Record<string,SetDraft>={};
     for(const item of workout.sets)init[`${item.exerciseId}:${item.setNumber}`]=draftFromSaved(item);
     const queuedItems=await getOutbox();markQueued(!workout.completedAt&&queuedItems.some(item=>item.path===`/api/workouts/${id}`&&item.method==="PATCH"&&(item.body as any)?.action==="complete"));
     if(!workout.completedAt)for(const item of queuedItems)if(item.path===`/api/workouts/${id}/sets`){const body=item.body as any;init[`${body.exerciseId}:${body.setNumber}`]=draftFromSaved(body,true);}
     if(!active)return;completedKeys.current=new Set(Object.keys(init).filter(key=>init[key].done));updateSets(()=>init);setW(workout);
     const urls:string[]=workout.exercises.flatMap((we:any)=>[we.exercise.imageStart,we.exercise.imageMiddle,we.exercise.imageEnd,we.exercise.videoUrl]).filter(Boolean);
     const pairs=await Promise.all(urls.map(async u=>[u,await localMediaUri(u)] as const));if(active)setMedia(Object.fromEntries(pairs));
   }
   void load().then(()=>{if(active)void sync();}).catch(e=>{if(active)setLoadError(e.message||"Training konnte nicht geladen werden.");});
   async function sync(){
    const work=async()=>{
     const token=ownerToken.current;if(!active||!token||await getSession()!==token)return;
     const result=await flushOutbox().catch(()=>({remaining:1,error:undefined}));
     if(!active||await getSession()!==token)return;
     if(result.remaining===0)updateSets(old=>Object.fromEntries(Object.entries(old).map(([key,value])=>[key,{...value,queued:false}])));
     if(queuedFinishRef.current){
      const still=(await getOutbox()).some(item=>item.path===`/api/workouts/${id}`&&item.method==="PATCH"&&(item.body as any)?.action==="complete");
      if(still){if(result.error)setAchievement(result.error);return;}
      try{const response=await cachedWorkout(id);if(active&&!response.offline&&await getSession()===token&&response.data.workout.completedAt){markQueued(false);setW(response.data.workout);setFinishOpen(false);setAchievement("Training abgeschlossen");}}catch{}
     }
    };pending.current=pending.current.then(work,work);await pending.current;
   }
   const network=Network.addNetworkStateListener(state=>{if(state.isConnected)void sync();});
   const sub=AppState.addEventListener("change",state=>{if(state==="active"){void sync();preloadCurrentPlanMedia().catch(()=>undefined);}});
   void preloadCurrentPlanMedia().catch(()=>undefined);
   return()=>{active=false;sub.remove();network.remove();};
 },[id,attempt]);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[]);


 function save(exId:string,n:number,restSeconds:number,explicit=false){
   const key=`${exId}:${n}`,x={...setsRef.current[key]};
   if(finishing||finishLock.current||queuedFinishRef.current||!w||w.completedAt||x.done)return;
   const token=ownerToken.current;const timed=/sek|sec|minute/i.test(w.exercises.find((e:any)=>e.exerciseId===exId)?.targetReps||"");
   const body=setPayload(exId,n,x,timed);
   if(!body){if(explicit)setAchievement("Bitte gültige Wiederholungen und optionale RPE-Werte eingeben.");return;}
   const work=async()=>{
     if(await getSession()!==token||!token||!sameDraft(setsRef.current[key],x)||setsRef.current[key]?.done)return;
     setSaving(key);setAchievement("");
     try{
       let queued=false,result:any=null;
       const connected=(await Network.getNetworkStateAsync().catch(()=>({isConnected:undefined}))).isConnected;
       const flushed=connected===false?{remaining:1}:await flushOutbox();
       if(flushed.remaining){await enqueue(`/api/workouts/${id}/sets`,body,token);queued=true;}
       else try{result=await api(`/api/workouts/${id}/sets`,{method:"POST",headers:{authorization:"Bearer "+token},body:JSON.stringify(body)});}
       catch(error){if(!transient(error))throw error;await enqueue(`/api/workouts/${id}/sets`,body,token);queued=true;}
       await cacheSavedSet(id,token,w,prior,result?.set??body).catch(()=>undefined);
       if(await getSession()!==token)return;
       updateSets(current=>sameDraft(current[key],x)?{...current,[key]:{...x,done:true,queued}}:current);
       if(!completedKeys.current.has(key)){completedKeys.current.add(key);setRest(restSeconds);}
       if(result?.personalRecord){setAchievement("Neuer persönlicher Rekord");Vibration.vibrate([100,60,170,60,230]);}else if(explicit)Vibration.vibrate(35);
     }catch(error){setAchievement(error instanceof Error?error.message:"Satz konnte nicht gespeichert werden.");}
     finally{setSaving("");}
   };
   pending.current=pending.current.then(work,work);
 }

 async function finish(){
   if(finishing||finishLock.current||queuedFinishRef.current||w.completedAt)return;
   finishLock.current=true;setFinishing(true);
   try{
    await pending.current;const progress=countSets(w.exercises,setsRef.current);
    if(progress.completed<progress.total||progress.total===0){setAchievement("Bitte dokumentiere zuerst alle geplanten Sätze mit Wiederholungen, Dauer oder Distanz.");return;}
    const token=ownerToken.current;if(!token||await getSession()!==token)throw new Error("Bitte melde dich erneut an.");
    const path=`/api/workouts/${id}`,body={action:"complete",rpe:finishRpe??undefined,notes:finishNote||undefined};
    const connected=(await Network.getNetworkStateAsync().catch(()=>({isConnected:undefined}))).isConnected;
    const flushed=connected===false?{remaining:1}:await flushOutbox();
    let queued=flushed.remaining>0;
    if(!queued)try{await api(path,{method:"PATCH",headers:{authorization:"Bearer "+token},body:JSON.stringify(body)});}catch(error){if(!transient(error))throw error;queued=true;}
    if(queued){
     await enqueue(path,body,token,"PATCH");markQueued(true);setFinishOpen(false);setAchievement("Abschluss wartet auf Synchronisierung.");
     return;
    }
    Vibration.vibrate([80,50,130]);if(!voice.ready||voice.enabled||voice.libraryError){setCooldown(true);if(voice.item?.locale===voice.locale)void voice.play()}else router.replace("/(tabs)");
   }catch(error){setAchievement(error instanceof Error?error.message:"Training konnte nicht abgeschlossen werden.");}
   finally{finishLock.current=false;setFinishing(false);}
 }
 async function cancelCompletion(){
   const token=ownerToken.current;if(!token)return;
   if(await cancelQueuedCompletion(`/api/workouts/${id}`,token)){markQueued(false);setAchievement("");return;}
   // Replay may have completed while cancel was waiting for the queue lock.
   retry(x=>x+1);
 }

 if(cooldown)return <View style={s.safe}>
  <ScrollView contentContainerStyle={[s.content,{gap:16}]}>
   <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.title}><Copy text="Abwärmen"/></Text>
   <CoachAudioControls voice={voice}/>
   <FieldAction label="Weiter" onPress={()=>{voice.stop();router.replace("/(tabs)")}}/>
  </ScrollView>
 </View>;
 if(loadError)return <FieldState error={loadError} retry={()=>{setLoadError("");retry(x=>x+1)}}/>;
 if(!w)return <View style={s.center}><ActivityIndicator color={C.volt}/></View>;
 const history=Boolean(w.completedAt);
 const {counts,total,completed}=countSets(w.exercises,sets);
 const firstOpen=w.exercises.findIndex((ex:any,i:number)=>counts[i]<ex.targetSets);
 const logged=counts.findIndex(count=>count>0);
 const active=open??(history?logged:firstOpen<0?0:firstOpen);
 return <View style={s.safe}><TechniqueModal item={technique} media={media} token={mediaToken} onClose={()=>setTechnique(null)}/>
  <View style={{paddingHorizontal:18,paddingVertical:10,gap:8}}>
    <Text style={{color:C.ink,fontFamily:"Archivo",fontSize:21}}>{w.title}</Text>
    <Text style={s.cue}><Copy text="Trainingsdauer"/> · {formatElapsed(startTime,history?Date.parse(w.completedAt):now)}</Text>
    {!history&&w.contextAdjustment&&<Text style={s.cue}><Copy text={w.contextAdjustment}/></Text>}
    {offline&&<Text style={s.cue}><Copy text="Offline · gespeicherter Trainingsplan"/></Text>}
    <Text accessibilityLiveRegion="polite" style={s.cue}>{completed} / {total} <Copy text="Sätze"/>{history?" · "+translate("Abgeschlossen"):""}</Text>
    {total>0 && <Meter label={translate("Sätze")} value={completed} total={total}/>}
  </View>
  {achievement?<Animated.View entering={reveal} style={s.achievement}><Text accessibilityLiveRegion="polite" style={s.achievementText}><Copy text={achievement}/></Text></Animated.View>:null}
  {rest>0&&<Animated.View entering={reveal} style={s.restTimer}><Text style={s.restLabel}><Copy text={"PAUSE"}/></Text><Text style={s.restValue}>{Math.floor(rest/60)}:{String(rest%60).padStart(2,"0")}</Text><Pressable onPress={()=>setRest(0)}><Text style={s.skip}><Copy text={"ÜBERSPRINGEN"}/></Text></Pressable></Animated.View>}
  <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
   {w.exercises.map((we:any,index:number)=>{
    const expanded=index===active;const timed=/sek|sec|minute/i.test(we.targetReps||"");const bodyweight=isBodyweight(we.exercise.equipment);
    if(history&&!counts[index])return <View key={we.id} style={{paddingVertical:12}}><Text style={s.cue}><ExerciseName exercise={we.exercise}/> · <Copy text="Keine Angabe"/></Text></View>;
    const Icon=expanded?ChevronDown:ChevronRight;
    return <View key={we.id} style={{borderTopWidth:1,borderColor:C.line}}>
     <Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setOpen(expanded?-1:index)}
       style={({pressed})=>({flexDirection:"row",alignItems:"center",gap:10,paddingVertical:16,opacity:pressed?.6:1})}>
      <Text style={s.nr}>{String(index+1).padStart(2,"0")}</Text>
      <Text style={{flex:1,color:C.ink,fontFamily:"ManropeSemiBold",fontSize:17}}><ExerciseName exercise={we.exercise}/></Text>
      <Text style={{color:counts[index]===we.targetSets?C.volt:C.dim}}>{counts[index]}/{we.targetSets}</Text>
      <Icon size={18} color={C.dim}/>
     </Pressable>
     {expanded && <Animated.View entering={reveal}>
      <Text style={s.cue}><Copy text={we.exercise.coachCue1||"Kontrolliert und sauber ausführen."}/></Text><Pressable style={s.technique} onPress={()=>setTechnique(we.exercise)}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.techniqueText}><Copy text={"Technik ansehen"}/></Text></Pressable>
    <Text style={s.cue}><Copy text="RPE ist optional: 1 sehr leicht, 10 maximal anstrengend."/></Text>
    <View style={s.set}>
      <Text style={s.setNr}>#</Text>
      <Text style={{flex:1,color:C.dim,textAlign:"center"}}><Copy text={bodyweight?"Eigengewicht":"kg"}/></Text>
      <Text style={{flex:1,color:C.dim,textAlign:"center"}}><Copy text={timed?"Sekunden":"Wdh."}/></Text>
      <Text style={{width:48,color:C.dim,textAlign:"center"}}>RPE</Text>
      {!history&&<View style={{width:46}}/>}
    </View>
    {Array.from({length:we.targetSets},(_,i)=>{const n=i+1,key=`${we.exerciseId}:${n}`,x=sets[key]||{};if(history&&!x.done)return null;const Icon=x.queued?CloudUpload:Check;const previous=prior[key];
      const readOnly=history||saving===key||finishing||queuedFinish;
      return <View key={key}>
      {previous&&<Text style={s.cue}><Copy text="Letzte Einheit"/> · {previous.weightKg==null?"—":previous.weightKg+" kg"} · {(timed?previous.durationS:previous.reps)??"—"} <Copy text={timed?"Sekunden":"Wdh."}/> · RPE {previous.rpe??"—"}</Text>}
      <View style={s.set}><Text style={s.setNr}>{n}</Text><TextInput accessibilityLabel={translate(bodyweight?"Zusatzgewicht":"kg")} style={s.input} editable={!readOnly} value={x.weightKg||""} onChangeText={v=>edit(key,"weightKg",v)} onBlur={()=>save(we.exerciseId,n,we.restSeconds)} keyboardType="decimal-pad" placeholder={bodyweight?"+ kg":"kg"} placeholderTextColor={C.dim}/><TextInput accessibilityLabel={translate(timed?"Sekunden":"Wiederholungen")} style={s.input} editable={!readOnly} value={(timed?x.durationS:x.reps)||""} onChangeText={v=>edit(key,timed?"durationS":"reps",v)} onBlur={()=>save(we.exerciseId,n,we.restSeconds)} keyboardType="number-pad" placeholderTextColor={C.dim}/><TextInput accessibilityLabel="RPE" style={s.rpe} editable={!readOnly} value={x.rpe||""} onChangeText={v=>edit(key,"rpe",v)} onBlur={()=>save(we.exerciseId,n,we.restSeconds)} keyboardType="number-pad" placeholderTextColor={C.dim}/>
      {!history && <Pressable accessibilityRole="button"
       accessibilityLabel={translate(x.queued?"Offline gespeichert":x.done?"Gespeichert":"Satz speichern")+" "+n}
       disabled={!!saving||finishing||queuedFinish||x.done} style={[s.done,x.done&&s.doneOn]} onPress={()=>save(we.exerciseId,n,we.restSeconds,true)}>
       {saving===key?<ActivityIndicator color={C.volt}/>:<Animated.View key={String(x.done)} entering={reveal}><Icon color={x.done?C.bg:C.volt} size={21}/></Animated.View>}
      </Pressable>}
      </View></View>})}
      <Text style={s.rest}><Copy text={"Pause"}/> {we.restSeconds} s</Text>
     </Animated.View>}
    </View>})}
   {!history && (queuedFinish?<View style={s.finishPanel}><Text style={s.finishQuestion}><Copy text="Abschluss wartet auf Synchronisierung."/></Text><FieldLink label="Erneut laden" onPress={()=>retry(x=>x+1)}/><FieldLink label="Abschluss zurücknehmen" onPress={()=>void cancelCompletion()}/></View>:finishOpen?<Animated.View entering={reveal} style={s.finishPanel}><Text style={s.finishQuestion}><Copy text={"WIE HART WAR DIE EINHEIT?"}/></Text><Text style={s.finishHint}><Copy text={"RPE VON 1 BIS 10"}/></Text><View style={s.rpeChoices}>{[1,2,3,4,5,6,7,8,9,10].map(n=><Pressable key={n} onPress={()=>setFinishRpe(value=>value===n?null:n)} style={[s.rpeChoice,n===finishRpe&&s.rpeChoiceOn]}><Text style={[s.rpeChoiceText,n===finishRpe&&s.rpeChoiceTextOn]}>{n}</Text></Pressable>)}</View><LocalizedTextInput style={s.finishNote} value={finishNote} onChangeText={setFinishNote} placeholder="Notiz zur Einheit optional" placeholderTextColor="#666" multiline/><View style={s.finishActions}><Pressable style={s.cancelFinish} onPress={()=>setFinishOpen(false)}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.cancelFinishText}><Copy text={"ZURÜCK"}/></Text></Pressable><Pressable style={s.finishConfirm} onPress={finish} disabled={finishing||!!saving}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.finishText}><Copy text={finishing?"WIRD GESPEICHERT":"ABSCHLIESSEN"}/></Text></Pressable></View></Animated.View>:<Animated.View entering={reveal}><Pressable style={s.finish} disabled={!!saving} onPress={async()=>{await pending.current;const current=countSets(w.exercises,setsRef.current);if(current.completed<current.total||current.total===0)setAchievement("Es sind noch Sätze offen. Bitte dokumentiere diese vor dem Abschluss.");else setFinishOpen(true);}}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.finishText}><Copy text={"Training abschließen"}/></Text></Pressable></Animated.View>)}
  </ScrollView>
 </View>
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},center:{flex:1,backgroundColor:C.bg,alignItems:"center",justifyContent:"center"},top:{height:62,paddingHorizontal:16,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderBottomColor:C.line},topText:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.5},ready:{color:C.green,fontFamily:"ManropeSemiBold",fontSize: 13,},content:{padding:16,paddingBottom:28},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginTop:10},meta:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1,marginTop:9,marginBottom:18},exercise:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:radius.lg,padding:18,marginBottom:12},nr:{color:women ? C.dim : "#343936",fontFamily:"Archivo",fontSize:30,},name:{color:C.ink,fontFamily:"Archivo",fontSize:25,letterSpacing:-1,marginTop:3},cue:{color:C.dim,fontFamily:"Manrope",fontSize:12,lineHeight:18,marginVertical:14},set:{flexDirection:"row",alignItems:"flex-end",gap:6,marginBottom:7},setNr:{width:20,color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},input:{flex:1,height:44,borderRadius:12,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,color:C.ink,paddingHorizontal:7,textAlign:"center"},rpe:{width:48,height:44,borderRadius:12,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,color:C.ink,paddingHorizontal:5,textAlign:"center"},done:{width:46,height:46,borderRadius:12,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},doneOn:{backgroundColor:C.volt,borderColor:C.volt},doneText:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 12,},doneTextOn:{color:C.bg},mediaRow:{flexDirection:"row",gap:6,marginBottom:9},media:{flex:1,aspectRatio:1.1,borderRadius:10,backgroundColor:C.panel2},mediaEmpty:{flex:1,aspectRatio:1.1,borderRadius:10,backgroundColor:C.panel2,alignItems:"center",justifyContent:"center"},mediaEmptyText:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},technique:{height:38,borderRadius:10,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center",marginBottom:12},techniqueText:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},rest:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.2,marginTop:10},finish:{height:58,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:8},finishPanel:{borderRadius:radius.lg,borderWidth:1,borderColor:C.line,backgroundColor:C.panel,padding:16,marginTop:8},finishQuestion:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:18,},finishHint:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.1,marginTop:3},rpeChoices:{flexDirection:"row",flexWrap:"wrap",gap:6,marginTop:14},rpeChoice:{width:44,height:44,borderRadius:10,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},rpeChoiceOn:{backgroundColor:C.volt,borderColor:C.volt},rpeChoiceText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},rpeChoiceTextOn:{color:C.bg},finishNote:{minHeight:76,borderRadius:12,borderWidth:1,borderColor:C.line,backgroundColor:C.panel2,color:C.ink,padding:10,textAlignVertical:"top",marginTop:12},finishActions:{flexDirection:"row",gap:8,marginTop:10},cancelFinish:{flex:1,height:48,borderRadius:radius.md,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},cancelFinishText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},finishConfirm:{flex:2,height:48,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},finishText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.4},achievement:{marginHorizontal:18,minHeight:54,borderRadius:18,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",paddingHorizontal:14},achievementText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.2,textAlign:"center"},modalSafe:{flex:1,backgroundColor:C.bg},modalHead:{minHeight:62,paddingLeft:18,paddingRight:6,paddingVertical:6,flexDirection:"row",alignItems:"center",gap:12,borderBottomWidth:1,borderBottomColor:C.line},
 modalTitle:{flex:1,color:C.ink,fontFamily:"Archivo",fontSize:20},
 modalClose:{width:48,height:48,alignItems:"center",justifyContent:"center"},
 modalContent:{padding:16,paddingBottom:60,gap:12},modalImages:{flexDirection:"row",gap:6},modalImage:{flex:1,aspectRatio:.78,borderRadius:12,backgroundColor:C.panel2},modalVideo:{width:"100%",aspectRatio:9/16,maxHeight:560,borderRadius:16,backgroundColor:C.panel2},modalHint:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18},restTimer:{alignSelf:"center",flexDirection:"row",alignItems:"center",gap:12,paddingHorizontal:16,height:48,borderRadius:24,backgroundColor:women ? C.panel : "#111711",borderWidth:1,borderColor:women ? C.volt : "#D7FF0055"},restLabel:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},restValue:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:20,},skip:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,}
}));
