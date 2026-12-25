import { Fold } from "../components/Flow";
import { FieldState } from "../components/FieldKit";

import { Copy,LocalizedValue } from "../components/Locale";

import { useMemo,useState } from "react";
import { Image,PanResponder,Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import { useCallback } from "react";
import { router,useFocusEffect } from "expo-router";
import { Card,SectionTitle } from "../components/Card";
import { api,API } from "../lib/api";
import { getSession } from "../lib/session";
import { radius,themedStyles,useAppearance } from "../theme";

export default function ProgressPhotos(){
  const [loading,setLoading]=useState(true),[attempt,retry]=useState(0),[failed,setFailed]=useState(false);
  function fail(){setLoading(false);setFailed(true)}
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [items,setItems]=useState<any[]>([]),[token,setToken]=useState(""),[ratio,setRatio]=useState(.5),[width,setWidth]=useState(1);
 useFocusEffect(useCallback(()=>{Promise.all([api<any>("/api/media?kind=PROGRESS_PHOTO"),getSession()]).then(([x,t])=>{setItems(x.items||[]);setToken(t||"")}).then(()=>setLoading(false)).catch(fail)},[attempt]));
 const first=items.at(-1),latest=items[0];
 const source=(x:any)=>({uri:API+"/api/media/"+x.id,headers:{Authorization:"Bearer "+token}});
 const pan=useMemo(()=>PanResponder.create({onStartShouldSetPanResponder:()=>true,onMoveShouldSetPanResponder:()=>true,onPanResponderGrant:e=>setRatio(Math.max(.05,Math.min(.95,e.nativeEvent.locationX/width))),onPanResponderMove:e=>setRatio(Math.max(.05,Math.min(.95,e.nativeEvent.locationX/width)))}),[width]);
if(loading||failed)return <FieldState loading={loading} error={failed?"Daten konnten nicht geladen werden.":null} retry={()=>{setFailed(false);setLoading(true);retry(x=>x+1)}}/>;
  return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>

  {items.length>1&&first&&latest&&token?<Card><SectionTitle><Copy text={"Direkter Vergleich"}/></SectionTitle><View style={s.compare} onLayout={e=>setWidth(e.nativeEvent.layout.width)} {...pan.panHandlers}>
    <Image source={source(first)} style={StyleSheet.absoluteFillObject} resizeMode="cover"/>
    <View style={[s.reveal,{width:width*ratio}]}><Image source={source(latest)} style={{width,height:"100%"}} resizeMode="cover"/></View>
    <View style={[s.handle,{left:width*ratio-1}]}><View style={s.knob}><Text style={s.knobText}>↔</Text></View></View>
    <View style={s.labels}><Text style={s.label}><LocalizedValue value={new Date(first.createdAt)} format="toLocaleDateString"/></Text><Text style={s.label}><LocalizedValue value={new Date(latest.createdAt)} format="toLocaleDateString"/></Text></View>
  </View><Text style={s.hint}><Copy text={"Mit dem Finger verschieben, um beide Bilder direkt zu vergleichen."}/></Text></Card>:<Card><SectionTitle><Copy text={"Noch nicht genug Bilder."}/></SectionTitle><Text style={s.hint}><Copy text={"Für einen Vergleich brauchst du mindestens zwei Fortschrittsbilder."}/></Text></Card>}
  <Pressable style={s.primary} onPress={()=>router.push("/progress-photo")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={"NEUES BILD AUFNEHMEN"}/></Text></Pressable>
  <Fold title="Verlauf"><View style={s.grid}>{items.map(x=><View style={s.item} key={x.id}><Image source={token?source(x):undefined} style={s.thumb}/><Text style={s.date}><LocalizedValue value={new Date(x.createdAt)} format="toLocaleDateString"/></Text></View>)}</View></Fold>
 </ScrollView></View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},top:{height:54,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},back:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginVertical:12},compare:{height:460,borderRadius:radius.lg,overflow:"hidden",backgroundColor:C.panel2,marginTop:12},reveal:{position:"absolute",left:0,top:0,bottom:0,overflow:"hidden"},handle:{position:"absolute",top:0,bottom:0,width:2,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},knob:{width:38,height:38,borderRadius:19,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},knobText:{color:C.bg,fontWeight:"900"},labels:{position:"absolute",left:10,right:10,bottom:10,flexDirection:"row",justifyContent:"space-between"},label:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,backgroundColor:"#050606CC",paddingVertical:5,paddingHorizontal:8,borderRadius:16},hint:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:17,marginTop:10},primary:{height:52,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},grid:{flexDirection:"row",flexWrap:"wrap",gap:8,marginTop:12},item:{width:"31%"},thumb:{width:"100%",aspectRatio:4/5,borderRadius:12,backgroundColor:C.panel2},date:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,marginTop:4,textAlign:"center"}}));
