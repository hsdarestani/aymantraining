import { ScrollView } from "react-native";

import { Copy,LocalizedValue } from "../components/Locale";

import { useState } from "react";
import { Pressable,StyleSheet,Text,View } from "react-native";
import { router } from "expo-router";
import { Card,Eyebrow,SectionTitle } from "../components/Card";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";

export default function WatchPair(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [code,setCode]=useState(""),[expires,setExpires]=useState(""),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
 async function generate(){setBusy(true);setStatus("");try{const x:any=await api("/api/companion/pair/start",{method:"POST"});setCode(x.code);setExpires(x.expiresAt)}catch(e:any){setStatus(e.message||"Code konnte nicht erstellt werden.")}finally{setBusy(false)}}
 return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}><Card><SectionTitle><Copy text={"Sportuhr koppeln"}/></SectionTitle><Text style={s.copy}><Copy text={"Diese optionale Kopplung ist nur für eine installierte BE DIFFERENT Uhren App gedacht. Öffne die Uhren App und gib den sechsstelligen Code ein. Der Code gilt zehn Minuten und kann nur einmal verwendet werden. Für den regulären Datenimport genügt Apple Health oder Health Connect."}/></Text>{code?<><Text style={s.code}>{code}</Text><Text style={s.exp}><Copy text={"GÜLTIG BIS"}/><LocalizedValue value={new Date(expires)} format="toLocaleTimeString" options={{hour:"2-digit",minute:"2-digit"}}/></Text></>:null}<Pressable style={s.primary} onPress={generate} disabled={busy}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={busy?"WIRD ERSTELLT":code?"NEUEN CODE ERSTELLEN":"KOPPLUNGSCODE ERSTELLEN"}/></Text></Pressable></Card><Pressable accessibilityRole="button" style={s.healthLink} onPress={()=>router.navigate("/wearables")}><Text style={s.healthLinkText}><Copy text="OHNE UHREN APP: DATENIMPORT ÜBER APPLE HEALTH / HEALTH CONNECT"/></Text></Pressable><Card><Eyebrow><Copy text={"AM HANDGELENK"}/></Eyebrow><Text style={s.copy}><Copy text={"Leistungswert und heutiges Training ansehen, Wiederholungen, Gewicht und RPE erfassen und die Einheit direkt auf der Uhr abschließen. Die Kachel auf dem Startbildschirm zeigt Leistungswert und heutiges Training."}/></Text></Card>{status?<Text style={s.status}><Copy text={status}/></Text>:null}</ScrollView></View>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({healthLink:{padding:14,backgroundColor:women ? C.panel : "#17221A",borderWidth:1,borderColor:women ? C.line : "#415B32",borderRadius:14},healthLinkText:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 12,lineHeight:16},safe:{flex:1,backgroundColor:C.bg},content:{padding:18,gap:12},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18,marginTop:10},code:{color:C.volt,fontFamily:"Archivo",fontSize:54,letterSpacing:8,textAlign:"center",marginTop:20},exp:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,textAlign:"center",marginTop:5},primary:{height:52,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:18},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},status:{color:C.red,fontFamily:"Manrope",fontSize: 13,textAlign:"center"}}));
