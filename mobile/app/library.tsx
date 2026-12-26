
import { Copy,ExerciseName,LocalizedTextInput } from "../components/Locale";

import { useEffect,useRef,useState } from "react";
import { Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import { router } from "expo-router";
import { api } from "../lib/api";
import { FieldState } from "../components/FieldKit";
import { radius,themedStyles,useAppearance } from "../theme";
export default function Library(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  const [items,setItems]=useState<any[]|null>(null),[q,setQ]=useState(""),[error,setError]=useState("");const request=useRef(0);
async function load(query=""){
 const id=++request.current;setItems(null);setError("");
 try{const x=await api<{items:any[]}>("/api/exercises"+(query?"?q="+encodeURIComponent(query):""));if(request.current===id)setItems(x.items)}
 catch{if(request.current===id){setItems([]);setError("Deine Übungen konnten nicht geladen werden.")}}
}useEffect(()=>{const t=setTimeout(()=>void load(q.trim()),q?250:0);return()=>clearTimeout(t)},[q]);return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"><View style={s.search}><LocalizedTextInput style={s.input} value={q} onChangeText={setQ} placeholder="Übung oder Gerät" placeholderTextColor="#89928A" returnKeyType="search" onSubmitEditing={()=>load(q)}/></View><FieldState loading={items===null} error={error} retry={()=>void load(q)}/>
{!error&&items?.length===0?<Text style={s.meta}><Copy text="Keine passende Übung gefunden."/></Text>:null}
{items?.map(x=><Pressable accessibilityRole="button" style={({pressed})=>({opacity:pressed?.6:1})} key={x.id} onPress={()=>router.push({pathname:"/exercise/[id]",params:{id:x.id}})}><View style={[s.row,{paddingVertical:16,borderBottomWidth:1,borderColor:appearance.C.line}]}><View style={s.flex}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.name}><ExerciseName exercise={x}/></Text><Text style={s.meta}>{x.category.toUpperCase()}<Copy text={"· STUFE"}/>{x.level} · {x.equipment||<Copy text="OHNE GERÄTE"/>}</Text></View></View></Pressable>)}</ScrollView></View>}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:10},search:{flexDirection:"row",gap:7,marginBottom:4},input:{flex:1,height:50,borderRadius:radius.md,borderWidth:1,borderColor:C.line,backgroundColor:C.panel2,color:C.ink,paddingHorizontal:13},row:{flexDirection:"row",alignItems:"center",gap:11},flex:{flex:1},name:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:16,},meta:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,marginTop:4},}));
