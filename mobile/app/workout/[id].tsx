import { countSets } from "../../lib/review-state";
import { Meter,reveal,useMotionOff } from "../../components/Flow";
import { Check,CloudUpload,Save,ChevronDown,ChevronRight,X } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { translate } from "../../lib/i18n/locale";
import { FieldState } from "../../components/FieldKit";
import CoachAudioControls from "../../components/CoachAudioControls";
import { FieldAction } from "../../components/FieldKit";

import { Copy,ExerciseName,LocalizedTextInput } from "../../components/Locale";

import { useEffect,useState } from "react";
import { ActivityIndicator,AppState,Image,Modal,Pressable,TextInput,ScrollView,StyleSheet,Text,View,Vibration } from "react-native";

import { router,useLocalSearchParams } from "expo-router";
import { API,api,ApiError } from "../../lib/api";
import { enqueue,flushOutbox } from "../../lib/offline";
import { exerciseVideoSource,localMediaUri,preloadCurrentPlanMedia } from "../../lib/media-cache";
import Animated from "react-native-reanimated";
import { useVideoPlayer,VideoView } from "expo-video";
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
 const [sets,setSets]=useState<Record<string,{weightKg?:string;reps?:string;rpe?:string;done?:boolean;queued?:boolean}>>({});
 const [finishing,setFinishing]=useState(false);
 const [rest,setRest]=useState(0);
 const [media,setMedia]=useState<Record<string,string>>({});
 const [mediaToken,setMediaToken]=useState<string|null>(null);

 const [finishOpen,setFinishOpen]=useState(false);
 const [finishRpe,setFinishRpe]=useState(8);
 const [finishNote,setFinishNote]=useState("");
 const [achievement,setAchievement]=useState("");
 const [technique,setTechnique]=useState<any>(null);

 useEffect(()=>{void getSession().then(setMediaToken).catch(()=>undefined);api<any>(`/api/workouts/${id}`).then(async x=>{setW(x.workout);
   if(!x.workout.completedAt)void api(`/api/workouts/${id}`,{method:"PATCH",body:JSON.stringify({action:"start"})}).catch(()=>{});
   const init:any={};for(const we of x.workout.exercises){for(let i=1;i<=we.targetSets;i++){const key=`${we.exerciseId}:${i}`,old=x.previousSets?.[key];init[key]={weightKg:old?.weightKg==null?"":String(old.weightKg),reps:old?.reps==null?"":String(old.reps),rpe:"",done:false};}}for(const s of x.workout.sets)init[`${s.exerciseId}:${s.setNumber}`]={weightKg:String(s.weightKg??""),reps:String(s.reps??""),rpe:String(s.rpe??""),done:true};setSets(init);const urls=x.workout.exercises.flatMap((we:any)=>[we.exercise.imageStart,we.exercise.imageMiddle,we.exercise.imageEnd,we.exercise.videoUrl]).filter(Boolean);const pairs=await Promise.all(urls.map(async (u:string)=>[u,await localMediaUri(u)] as const));setMedia(Object.fromEntries(pairs));}).catch(e=>setLoadError(e.message||"Training konnte nicht geladen werden."));flushOutbox();preloadCurrentPlanMedia().catch(()=>undefined);const sub=AppState.addEventListener("change",state=>{if(state==="active"){flushOutbox();preloadCurrentPlanMedia().catch(()=>undefined)}});return()=>sub.remove()},[id,attempt]);
 useEffect(()=>{if(rest<=0)return;const t=setInterval(()=>setRest(x=>Math.max(0,x-1)),1000);return()=>clearInterval(t)},[rest]);

 async function save(exId:string,n:number,restSeconds:number){
   const key=`${exId}:${n}`,x=sets[key]||{};
   if(saving||finishing||w.completedAt)return;
   setSaving(key);setAchievement("");
   try{
   const body={exerciseId:exId,setNumber:n,weightKg:x.weightKg?.trim()?Number(x.weightKg.replace(",",".")):undefined,reps:x.reps?.trim()?Number(x.reps):undefined,rpe:x.rpe?.trim()?Number(x.rpe):undefined};
   try{const result:any=await api(`/api/workouts/${id}/sets`,{method:"POST",body:JSON.stringify(body)});setSets(current=>({...current,[key]:{...x,done:true,queued:false}}));if(result.personalRecord){setAchievement("Neuer persönlicher Rekord");Vibration.vibrate([100,60,170,60,230]);setTimeout(()=>setAchievement(""),2800)}else Vibration.vibrate(35)}
   catch(error){if(error instanceof ApiError&&error.status!==408&&error.status<500){setAchievement(error.message);return}await enqueue(`/api/workouts/${id}/sets`,body);setSets(current=>({...current,[key]:{...x,done:true,queued:true}}));Vibration.vibrate(35)}
   setRest(restSeconds);
   }catch{setAchievement("Satz konnte nicht gespeichert werden.")}
   finally{setSaving("")}
 }

 async function finish(){
   if(finishing||saving||w.completedAt)return;
   setFinishing(true);const flushed=await flushOutbox().catch(()=>({remaining:1}));
   if(flushed.remaining){setFinishing(false);setAchievement("OFFLINE DATEN WERDEN NOCH GESPEICHERT");return}
   await api(`/api/workouts/${id}`,{method:"PATCH",body:JSON.stringify({action:"complete",rpe:finishRpe,notes:finishNote||undefined})}).then(()=>{Vibration.vibrate([80,50,130]);if(!voice.ready||voice.enabled||voice.libraryError){setCooldown(true);if(voice.item?.locale===voice.locale)void voice.play()}else router.replace("/(tabs)")}).catch(error=>{setFinishing(false);setAchievement(error.message||"Training konnte nicht abgeschlossen werden.")});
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
    <Text accessibilityLiveRegion="polite" style={s.cue}>{completed} / {total} <Copy text="Sätze"/>{history?" · "+translate("Abgeschlossen"):""}</Text>
    {total>0 && <Meter label={translate("Sätze")} value={completed} total={total}/>}
  </View>
  {achievement?<Animated.View entering={reveal} style={s.achievement}><Text accessibilityLiveRegion="polite" style={s.achievementText}><Copy text={achievement}/></Text></Animated.View>:null}
  {rest>0&&<Animated.View entering={reveal} style={s.restTimer}><Text style={s.restLabel}><Copy text={"PAUSE"}/></Text><Text style={s.restValue}>{Math.floor(rest/60)}:{String(rest%60).padStart(2,"0")}</Text><Pressable onPress={()=>setRest(0)}><Text style={s.skip}><Copy text={"ÜBERSPRINGEN"}/></Text></Pressable></Animated.View>}
  <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
   {w.exercises.map((we:any,index:number)=>{
    const expanded=index===active;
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
    <View style={s.set}>
      <Text style={s.setNr}>#</Text>
      <Text style={{flex:1,color:C.dim,textAlign:"center"}}>kg</Text>
      <Text style={{flex:1,color:C.dim,textAlign:"center"}}><Copy text="Wdh."/></Text>
      <Text style={{width:48,color:C.dim,textAlign:"center"}}>RPE</Text>
      {!history&&<View style={{width:46}}/>}
    </View>
    {Array.from({length:we.targetSets},(_,i)=>{const n=i+1,key=`${we.exerciseId}:${n}`,x=sets[key]||{};if(history&&!x.done)return null;const Icon=x.queued?CloudUpload:x.done?Check:Save;
      const readOnly=history||saving===key||finishing;
      return <View style={s.set} key={key}><Text style={s.setNr}>{n}</Text><TextInput accessibilityLabel="kg" style={s.input} editable={!readOnly} value={x.weightKg||""} onChangeText={v=>setSets(old=>({...old,[key]:{...old[key],done:false,queued:false,weightKg:v}}))} keyboardType="decimal-pad"  placeholderTextColor={C.dim}/><TextInput accessibilityLabel={translate("Wiederholungen")} style={s.input} editable={!readOnly} value={x.reps||""} onChangeText={v=>setSets(old=>({...old,[key]:{...old[key],done:false,queued:false,reps:v}}))} keyboardType="number-pad"  placeholderTextColor={C.dim}/><TextInput accessibilityLabel="RPE" style={s.rpe} editable={!readOnly} value={x.rpe||""} onChangeText={v=>setSets(old=>({...old,[key]:{...old[key],done:false,queued:false,rpe:v}}))} keyboardType="number-pad"  placeholderTextColor={C.dim}/>
      {!history && <Pressable accessibilityRole="button"
       accessibilityLabel={translate(x.queued?"Offline gespeichert":x.done?"Gespeichert":"Satz speichern")+" "+n}
       disabled={!!saving||finishing||x.done} style={[s.done,x.done&&s.doneOn]} onPress={()=>void save(we.exerciseId,n,we.restSeconds)}>
       {saving===key?<ActivityIndicator color={C.volt}/>:<Animated.View key={String(x.done)} entering={reveal}><Icon color={x.done?C.bg:C.volt} size={21}/></Animated.View>}
      </Pressable>}
      </View>})}
      <Text style={s.rest}><Copy text={"Pause"}/> {we.restSeconds} s</Text>
     </Animated.View>}
    </View>})}
   {!history && (finishOpen?<Animated.View entering={reveal} style={s.finishPanel}><Text style={s.finishQuestion}><Copy text={"WIE HART WAR DIE EINHEIT?"}/></Text><Text style={s.finishHint}><Copy text={"RPE VON 1 BIS 10"}/></Text><View style={s.rpeChoices}>{[1,2,3,4,5,6,7,8,9,10].map(n=><Pressable key={n} onPress={()=>setFinishRpe(n)} style={[s.rpeChoice,n===finishRpe&&s.rpeChoiceOn]}><Text style={[s.rpeChoiceText,n===finishRpe&&s.rpeChoiceTextOn]}>{n}</Text></Pressable>)}</View><LocalizedTextInput style={s.finishNote} value={finishNote} onChangeText={setFinishNote} placeholder="Notiz zur Einheit optional" placeholderTextColor="#666" multiline/><View style={s.finishActions}><Pressable style={s.cancelFinish} onPress={()=>setFinishOpen(false)}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.cancelFinishText}><Copy text={"ZURÜCK"}/></Text></Pressable><Pressable style={s.finishConfirm} onPress={finish} disabled={finishing||!!saving}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.finishText}><Copy text={finishing?"WIRD GESPEICHERT":"ABSCHLIESSEN"}/></Text></Pressable></View></Animated.View>:<Animated.View entering={reveal}><Pressable style={s.finish} disabled={!!saving} onPress={()=>setFinishOpen(true)}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.finishText}><Copy text={"Training abschließen"}/></Text></Pressable></Animated.View>)}
  </ScrollView>
 </View>
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},center:{flex:1,backgroundColor:C.bg,alignItems:"center",justifyContent:"center"},top:{height:62,paddingHorizontal:16,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderBottomColor:C.line},topText:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.5},ready:{color:C.green,fontFamily:"ManropeSemiBold",fontSize: 13,},content:{padding:16,paddingBottom:28},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginTop:10},meta:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1,marginTop:9,marginBottom:18},exercise:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:radius.lg,padding:18,marginBottom:12},nr:{color:women ? C.dim : "#343936",fontFamily:"Archivo",fontSize:30,},name:{color:C.ink,fontFamily:"Archivo",fontSize:25,letterSpacing:-1,marginTop:3},cue:{color:C.dim,fontFamily:"Manrope",fontSize:12,lineHeight:18,marginVertical:14},set:{flexDirection:"row",alignItems:"flex-end",gap:6,marginBottom:7},setNr:{width:20,color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},input:{flex:1,height:44,borderRadius:12,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,color:C.ink,paddingHorizontal:7,textAlign:"center"},rpe:{width:48,height:44,borderRadius:12,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,color:C.ink,paddingHorizontal:5,textAlign:"center"},done:{width:46,height:46,borderRadius:12,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},doneOn:{backgroundColor:C.volt,borderColor:C.volt},doneText:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 12,},doneTextOn:{color:C.bg},mediaRow:{flexDirection:"row",gap:6,marginBottom:9},media:{flex:1,aspectRatio:1.1,borderRadius:10,backgroundColor:C.panel2},mediaEmpty:{flex:1,aspectRatio:1.1,borderRadius:10,backgroundColor:C.panel2,alignItems:"center",justifyContent:"center"},mediaEmptyText:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},technique:{height:38,borderRadius:10,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center",marginBottom:12},techniqueText:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},rest:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.2,marginTop:10},finish:{height:58,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:8},finishPanel:{borderRadius:radius.lg,borderWidth:1,borderColor:C.line,backgroundColor:C.panel,padding:16,marginTop:8},finishQuestion:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:18,},finishHint:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.1,marginTop:3},rpeChoices:{flexDirection:"row",flexWrap:"wrap",gap:6,marginTop:14},rpeChoice:{width:44,height:44,borderRadius:10,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},rpeChoiceOn:{backgroundColor:C.volt,borderColor:C.volt},rpeChoiceText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},rpeChoiceTextOn:{color:C.bg},finishNote:{minHeight:76,borderRadius:12,borderWidth:1,borderColor:C.line,backgroundColor:C.panel2,color:C.ink,padding:10,textAlignVertical:"top",marginTop:12},finishActions:{flexDirection:"row",gap:8,marginTop:10},cancelFinish:{flex:1,height:48,borderRadius:radius.md,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},cancelFinishText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},finishConfirm:{flex:2,height:48,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},finishText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.4},achievement:{marginHorizontal:18,minHeight:54,borderRadius:18,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",paddingHorizontal:14},achievementText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.2,textAlign:"center"},modalSafe:{flex:1,backgroundColor:C.bg},modalHead:{minHeight:62,paddingLeft:18,paddingRight:6,paddingVertical:6,flexDirection:"row",alignItems:"center",gap:12,borderBottomWidth:1,borderBottomColor:C.line},
 modalTitle:{flex:1,color:C.ink,fontFamily:"Archivo",fontSize:20},
 modalClose:{width:48,height:48,alignItems:"center",justifyContent:"center"},
 modalContent:{padding:16,paddingBottom:60,gap:12},modalImages:{flexDirection:"row",gap:6},modalImage:{flex:1,aspectRatio:.78,borderRadius:12,backgroundColor:C.panel2},modalVideo:{width:"100%",aspectRatio:9/16,maxHeight:560,borderRadius:16,backgroundColor:C.panel2},modalHint:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18},restTimer:{alignSelf:"center",flexDirection:"row",alignItems:"center",gap:12,paddingHorizontal:16,height:48,borderRadius:24,backgroundColor:women ? C.panel : "#111711",borderWidth:1,borderColor:women ? C.volt : "#D7FF0055"},restLabel:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},restValue:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:20,},skip:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,}
}));
