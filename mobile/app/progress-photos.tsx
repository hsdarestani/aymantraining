import { Fold } from "../components/Flow";
import { FieldState } from "../components/FieldKit";

import { translate } from "../lib/i18n/locale";
import { Copy,LocalizedValue } from "../components/Locale";

import { useMemo,useState } from "react";
import { Image,Modal,PanResponder,Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCallback } from "react";
import { router,useFocusEffect } from "expo-router";
import { Card,SectionTitle } from "../components/Card";
import {comparisonPair,comparablePhotos,perspectives,type Perspective,type ProgressPhoto} from "../lib/photo-comparison";
import { api,API } from "../lib/api";
import { getSession } from "../lib/session";
import { radius,themedStyles,useAppearance } from "../theme";

export default function ProgressPhotos(){
  const [loading,setLoading]=useState(true),[attempt,retry]=useState(0),[failed,setFailed]=useState(false);
  function fail(){setLoading(false);setFailed(true)}
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [items,setItems]=useState<ProgressPhoto[]>([]),[token,setToken]=useState(""),[ratio,setRatio]=useState(.5),[width,setWidth]=useState(1);
 const [orientation,setOrientation]=useState<Perspective>("FRONT"),[beforeId,setBeforeId]=useState(""),[afterId,setAfterId]=useState("");
 const [picker,setPicker]=useState<"before"|"after"|null>(null),[busy,setBusy]=useState(""),[status,setStatus]=useState("");
 useFocusEffect(useCallback(()=>{let active=true;Promise.all([api<{items:ProgressPhoto[]}>("/api/media?kind=PROGRESS_PHOTO"),getSession()]).then(([x,t])=>{if(!active)return;setItems(x.items||[]);setOrientation(old=>comparablePhotos(x.items,old).length>=2?old:perspectives.find(p=>comparablePhotos(x.items,p).length>=2)??old);setToken(t||"");setLoading(false);setFailed(false);}).catch(()=>{if(active)fail();});return()=>{active=false;};},[attempt]));
 const group=comparablePhotos(items,orientation),pair=comparisonPair(items,orientation,beforeId,afterId);
 const first=pair?.before,latest=pair?.after;
 const orientationText=(p:string|null)=>p==="FRONT"?"Vorne":p==="SIDE"?"Seite":p==="BACK"?"Hinten":"Perspektive unbekannt";
 async function visibility(photo:ProgressPhoto){
   if(busy)return;setBusy(photo.id);setStatus("");
   try{const response=await api<{coachVisible:boolean}>(`/api/media/${photo.id}`,{method:"PATCH",body:JSON.stringify({coachVisible:!photo.coachVisible})});setItems(old=>old.map(p=>p.id===photo.id?{...p,coachVisible:response.coachVisible}:p));}
   catch(e){setStatus(e instanceof Error?e.message:"Änderung konnte nicht gespeichert werden.");}finally{setBusy("");}
 }
 const source=(x:any)=>({uri:API+"/api/media/"+x.id,headers:{Authorization:"Bearer "+token}});
 const pan=useMemo(()=>PanResponder.create({onStartShouldSetPanResponder:()=>true,onMoveShouldSetPanResponder:()=>true,onPanResponderGrant:e=>setRatio(Math.max(.05,Math.min(.95,e.nativeEvent.locationX/width))),onPanResponderMove:e=>setRatio(Math.max(.05,Math.min(.95,e.nativeEvent.locationX/width)))}),[width]);
if(loading||failed)return <FieldState loading={loading} error={failed?"Daten konnten nicht geladen werden.":null} retry={()=>{setFailed(false);setLoading(true);retry(x=>x+1)}}/>;
  return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>

  <Card><SectionTitle><Copy text="Perspektive"/></SectionTitle><View style={s.options}>{perspectives.map(p=><Pressable key={p} accessibilityRole="button" accessibilityState={{selected:orientation===p}} style={[s.option,orientation===p&&s.selected]} onPress={()=>{setOrientation(p);setBeforeId("");setAfterId("");setRatio(.5);}}><Text style={s.date}><Copy text={orientationText(p)}/></Text></Pressable>)}</View></Card>
  {pair&&first&&latest&&token?<Card><SectionTitle><Copy text={"Direkter Vergleich"}/></SectionTitle><View style={s.options}>{(["before","after"] as const).map(which=><Pressable key={which} style={s.option} accessibilityRole="button" onPress={()=>setPicker(which)}><Text style={s.date}><Copy text={which==="before"?"Vorher":"Nachher"}/></Text><Text style={s.date}><LocalizedValue value={new Date(which==="before"?first.createdAt:latest.createdAt)} format="toLocaleDateString"/></Text></Pressable>)}</View><Text style={s.hint}>{pair.days} <Copy text={pair.days===1?"Tag Abstand":"Tage Abstand"}/></Text><View style={s.compare} accessible accessibilityRole="adjustable" accessibilityLabel={translate("Vorher Nachher Vergleich")} accessibilityValue={{min:0,max:100,now:Math.round(ratio*100)}} accessibilityActions={[{name:"increment"},{name:"decrement"}]} onAccessibilityAction={e=>setRatio(old=>Math.max(.05,Math.min(.95,old+(e.nativeEvent.actionName==="increment"?.1:-.1))))} onLayout={e=>setWidth(e.nativeEvent.layout.width)} {...pan.panHandlers}>
    <Image source={source(latest)} style={StyleSheet.absoluteFillObject} resizeMode="cover"/>
    <View style={[s.reveal,{width:width*ratio}]}><Image source={source(first)} style={{width,height:"100%"}} resizeMode="cover"/></View>
    <View style={[s.handle,{left:width*ratio-1}]}><View style={s.knob}><Text style={s.knobText}>↔</Text></View></View>
    <View style={s.labels}><Text style={s.label}><LocalizedValue value={new Date(first.createdAt)} format="toLocaleDateString"/></Text><Text style={s.label}><LocalizedValue value={new Date(latest.createdAt)} format="toLocaleDateString"/></Text></View>
  </View><Text style={s.hint}><Copy text={"Mit dem Finger verschieben, um beide Bilder direkt zu vergleichen."}/></Text></Card>:<Card><SectionTitle><Copy text={"Noch nicht genug Bilder."}/></SectionTitle><Text style={s.hint}><Copy text={"Für einen Vergleich brauchst du zwei Bilder aus derselben bekannten Perspektive."}/></Text></Card>}
  <Pressable style={s.primary} onPress={()=>router.push("/progress-photo")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={"NEUES BILD AUFNEHMEN"}/></Text></Pressable>
  <Fold title="Verlauf"><View style={s.grid}>{items.map(x=><View style={s.item} key={x.id}><Image source={token?source(x):undefined} style={s.thumb}/><Text style={s.date}><LocalizedValue value={new Date(x.createdAt)} format="toLocaleDateString"/> · <Copy text={orientationText(x.captureOrientation)}/></Text><Text style={s.date}><Copy text={x.coachVisible?"Coach freigegeben":"Privat"}/></Text><Pressable accessibilityRole="button" disabled={!!busy} style={s.option} onPress={()=>void visibility(x)}><Text style={s.date}><Copy text={x.coachVisible?"Coach-Zugriff widerrufen":"Für meinen Coach freigeben"}/></Text></Pressable></View>)}</View>{status?<Text accessibilityLiveRegion="polite" style={s.hint}><Copy text={status}/></Text>:null}</Fold>
  <Modal visible={picker!==null} animationType="slide" onRequestClose={()=>setPicker(null)}><SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.content}><SectionTitle><Copy text={picker==="before"?"Vorher":"Nachher"}/></SectionTitle>{group.filter(p=>p.id!==(picker==="before"?latest?.id:first?.id)).map(p=><Pressable style={s.option} key={p.id} accessibilityRole="button" onPress={()=>{if(picker==="before"){setBeforeId(p.id);setAfterId(latest?.id??"");}else{setAfterId(p.id);setBeforeId(first?.id??"");}setPicker(null);}}><Text style={s.date}><LocalizedValue value={new Date(p.createdAt)} format="toLocaleDateString" options={{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}}/></Text></Pressable>)}<Pressable style={s.option} accessibilityRole="button" onPress={()=>setPicker(null)}><Text style={s.date}><Copy text="Schließen"/></Text></Pressable></ScrollView></SafeAreaView></Modal>
 </ScrollView></View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},top:{height:54,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},back:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginVertical:12},compare:{height:460,borderRadius:radius.lg,overflow:"hidden",backgroundColor:C.panel2,marginTop:12},reveal:{position:"absolute",left:0,top:0,bottom:0,overflow:"hidden"},handle:{position:"absolute",top:0,bottom:0,width:2,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},knob:{width:38,height:38,borderRadius:19,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},knobText:{color:C.bg,fontWeight:"900"},labels:{position:"absolute",left:10,right:10,bottom:10,flexDirection:"row",justifyContent:"space-between"},label:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,backgroundColor:"#050606CC",paddingVertical:5,paddingHorizontal:8,borderRadius:16},hint:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:17,marginTop:10},primary:{height:52,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},grid:{flexDirection:"row",flexWrap:"wrap",gap:8,marginTop:12},options:{flexDirection:"row",flexWrap:"wrap",gap:8,marginTop:8},option:{minHeight:44,borderWidth:1,borderColor:C.line,borderRadius:12,padding:8,justifyContent:"center",flexGrow:1},selected:{borderColor:C.volt},item:{width:"48%"},thumb:{width:"100%",aspectRatio:4/5,borderRadius:12,backgroundColor:C.panel2},date:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,marginTop:4,textAlign:"center"}}));
