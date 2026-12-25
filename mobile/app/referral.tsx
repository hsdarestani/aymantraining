import { Fold } from "../components/Flow";
import { FieldState } from "../components/FieldKit";
import { ScrollView } from "react-native";

import { Copy,LocalizedTextInput } from "../components/Locale";
import { useEffect,useState } from "react";
import { Pressable,Share,StyleSheet,Text,View } from "react-native";
import { Card,SectionTitle } from "../components/Card";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";

export default function Referral(){
  const [loading,setLoading]=useState(true),[attempt,retry]=useState(0),[failed,setFailed]=useState(false);
  function fail(){setLoading(false);setFailed(true)}
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [code,setCode]=useState(""),[own,setOwn]=useState(""),[successful,setSuccessful]=useState(0),[status,setStatus]=useState("");
 useEffect(()=>{api<any>("/api/referral").then(x=>{setOwn(x.code);setSuccessful(x.successful||0)}).then(()=>setLoading(false)).catch(fail)},[attempt]);
 async function share(){await Share.share({message:`Trainiere mit BE DIFFERENT. Mein Einladungscode ist ${own}. Nach erfolgreicher Einladung bekomme ich einen Monat PRO geschenkt.`})}
 async function redeem(){try{await api("/api/referral",{method:"POST",body:JSON.stringify({code})});setStatus("EINLADUNG AKZEPTIERT");setCode("")}catch(e:any){setStatus(e.message||"Code konnte nicht eingelöst werden.")}}
if(loading||failed)return <FieldState loading={loading} error={failed?"Daten konnten nicht geladen werden.":null} retry={()=>{setFailed(false);setLoading(true);retry(x=>x+1)}}/>;
  return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}><Card><SectionTitle><Copy text={"Dein Einladungscode"}/></SectionTitle><Text style={s.code}>{own||"…"}</Text><Text style={s.copy}><Copy text={"Für jede eingelöste Einladung bekommst du 30 Tage PRO zusätzlich."}/></Text><Pressable style={s.primary} onPress={share}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={"CODE TEILEN"}/></Text></Pressable><Text style={s.count}>{successful}<Copy text={"ERFOLGREICHE EINLADUNGEN"}/></Text></Card><Fold title="Code einlösen"><LocalizedTextInput style={s.input} value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="CODE EINGEBEN" placeholderTextColor="#666"/><Pressable style={s.secondary} onPress={redeem}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.secondaryText}><Copy text={"EINLÖSEN"}/></Text></Pressable></Fold>{status?<Text style={s.status}><Copy text={status}/></Text>:null}</ScrollView></View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,gap:12},code:{color:C.volt,fontFamily:"Archivo",fontSize:38,letterSpacing:4,marginVertical:16},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18},primary:{height:50,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:14},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},count:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,marginTop:12},input:{height:50,borderRadius:radius.md,borderWidth:1,borderColor:C.line,backgroundColor:C.panel2,color:C.ink,paddingHorizontal:13,marginTop:12},secondary:{height:48,borderRadius:radius.md,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center",marginTop:8},secondaryText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},status:{color:C.green,fontFamily:"Manrope",fontSize: 13,textAlign:"center"}}));
