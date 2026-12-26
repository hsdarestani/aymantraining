import { FieldState } from "../components/FieldKit";

import { Copy } from "../components/Locale";
import { useRef,useState } from "react";
import { Pressable,StyleSheet,Text,View } from "react-native";
import { CameraView,useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";
export default function ProgressPhoto(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const camera=useRef<any>(null);const [permission,requestPermission]=useCameraPermissions();const [status,setStatus]=useState("");
 async function take(){if(!camera.current)return;setStatus("FOTO WIRD GESPEICHERT");try{const shot=await camera.current.takePictureAsync({quality:.9});await api("/api/consent",{method:"POST",body:JSON.stringify({type:"media_processing",version:"1.0",granted:true})});const form=new FormData();form.append("kind","PROGRESS_PHOTO");form.append("file",{uri:shot.uri,name:"fortschritt.jpg",type:"image/jpeg"} as any);await api("/api/media",{method:"POST",body:form});setStatus("FOTO PRIVAT GESPEICHERT");setTimeout(()=>router.back(),700)}catch(e:any){setStatus(e.message||"Foto konnte nicht gespeichert werden.")}}
 if(!permission)return <FieldState loading/>;
 if(!permission.granted)return <View style={s.safe}><View style={s.permission}><Text style={s.copy}><Copy text={"Das Bild bleibt privat und ist nur für dich und deinen Trainer sichtbar."}/></Text><Pressable style={s.primary} onPress={requestPermission}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={"Kamera erlauben"}/></Text></Pressable></View></View>;
 return <View style={s.safe}><CameraView ref={camera} style={s.camera} facing="back"/><View style={s.controls}><Text style={s.copy}><Copy text={status||"Nutze möglichst gleiche Position und Beleuchtung."}/></Text><Pressable style={s.primary} onPress={take}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={"FOTO AUFNEHMEN"}/></Text></Pressable></View></View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},camera:{flex:1},controls:{padding:18},copy:{color:C.dim,fontFamily:"Manrope",fontSize:12,lineHeight:18,textAlign:"center"},primary:{height:52,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:12},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},permission:{flex:1,padding:24,justifyContent:"center"},}));
