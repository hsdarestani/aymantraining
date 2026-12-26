import { FieldState } from "../components/FieldKit";

import { Copy } from "../components/Locale";
import { useRef,useState } from "react";
import { Pressable,StyleSheet,Text,View } from "react-native";
import { CameraView,useCameraPermissions,useMicrophonePermissions } from "expo-camera";
import { router } from "expo-router";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";
export default function TechniqueVideo(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const camera=useRef<any>(null);const [cam,askCam]=useCameraPermissions();const [mic,askMic]=useMicrophonePermissions();const [recording,setRecording]=useState(false),[status,setStatus]=useState("");
 const [clip,setClip]=useState<string|null>(null);
 const [sending,setSending]=useState(false);
 const pending=useRef(false);
 async function send(){
  if(!clip||pending.current)return;
  pending.current=true;
  setSending(true);
  try{await upload(clip)}
  catch(e:any){
   pending.current=false;
   setSending(false);
   setStatus(e.message||"Senden fehlgeschlagen.");
  }
 }
 async function start(){if(!camera.current||recording)return;setRecording(true);setStatus("AUFNAHME LÄUFT");try{const result=await camera.current.recordAsync({maxDuration:60});if(result?.uri)setClip(result.uri);setStatus("")}catch(e:any){setStatus(e.message||"Aufnahme fehlgeschlagen.")}finally{setRecording(false)}}
 function stop(){camera.current?.stopRecording()}
 async function upload(uri:string){setStatus("VIDEO WIRD HOCHGELADEN");await api("/api/consent",{method:"POST",body:JSON.stringify({type:"media_processing",version:"1.0",granted:true})});const form=new FormData();form.append("kind","TECHNIQUE_VIDEO");form.append("file",{uri,name:"technikvideo.mp4",type:"video/mp4"} as any);const up:any=await api("/api/media",{method:"POST",body:form});await api("/api/messages",{method:"POST",body:JSON.stringify({kind:"VIDEO",mediaId:up.asset.id,text:"Technikvideo zur Analyse"})});setStatus("VIDEO AN DEN TRAINER GESENDET");setTimeout(()=>router.back(),900)}
 if(!cam||!mic)return <FieldState loading/>;
 if(!cam.granted||!mic.granted)return <View style={s.safe}><View style={s.permission}><Text style={s.copy}><Copy text={"Für dein Technikvideo werden Kamera und Mikrofon nur während der Aufnahme verwendet."}/></Text><Pressable style={s.primary} onPress={async()=>{await askCam();await askMic()}}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={"Zugriff erlauben"}/></Text></Pressable></View></View>;
 if(clip)return <View style={s.safe}><View style={s.permission}>
  <Text accessibilityLiveRegion="polite" style={s.copy}><Copy text={status||"Aufnahme bereit. Möchtest du sie zur Analyse an deinen Coach senden?"}/></Text>
  <Pressable disabled={sending} accessibilityRole="button" style={s.primary} onPress={send}>
   <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text="An Coach senden"/></Text>
  </Pressable>
  {!sending&&<Pressable accessibilityRole="button" onPress={()=>{setClip(null);setStatus("")}} style={{padding:16}}>
   <Text style={s.copy}><Copy text="Aufnahme verwerfen"/></Text>
  </Pressable>}
 </View></View>;
 return <View style={s.safe}><CameraView ref={camera} style={s.camera} facing="back" mode="video"/><View style={s.controls}><Text style={s.copy}><Copy text={status||"Maximal 60 Sekunden. Zeige die Bewegung vollständig."}/></Text><Pressable style={[s.record,recording&&s.stop]} onPress={recording?stop:start}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.recordText}><Copy text={recording?"AUFNAHME BEENDEN":"AUFNAHME STARTEN"}/></Text></Pressable></View></View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},camera:{flex:1},controls:{padding:18},copy:{color:C.dim,fontFamily:"Manrope",fontSize:12,lineHeight:18,textAlign:"center"},record:{height:54,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:12},stop:{backgroundColor:C.red},recordText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},permission:{flex:1,padding:24,justifyContent:"center"},primary:{height:52,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:18},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,}}));
