import { FieldState } from "../components/FieldKit";

import { Copy,LocalizedValue } from "../components/Locale";

import { useEffect,useState } from "react";
import { Linking,Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import { Card,Eyebrow,SectionTitle } from "../components/Card";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";

export default function Events(){
  const [loading,setLoading]=useState(true),[attempt,retry]=useState(0),[failed,setFailed]=useState(false);
  function fail(){setLoading(false);setFailed(true)}
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [items,setItems]=useState<any[]>([]),[status,setStatus]=useState("");
 async function load(){const x:any=await api("/api/events");setItems(x.items||[])}
 useEffect(()=>{load().then(()=>setLoading(false)).catch(fail)},[attempt]);
 async function join(id:string){try{const x:any=await api(`/api/events/${id}/join`,{method:"POST"});setStatus("ANGEMELDET");await load();if(x.meetingUrl)await Linking.openURL(x.meetingUrl)}catch(e:any){setStatus(e.message||"Anmeldung fehlgeschlagen")}}
if(loading||failed)return <FieldState loading={loading} error={failed?"Daten konnten nicht geladen werden.":null} retry={()=>{setFailed(false);setLoading(true);retry(x=>x+1)}}/>;
  return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>{items.map(x=><Card key={x.id}><View style={s.head}><View style={{flex:1}}><Eyebrow><Copy text={x.type==="VIDEO_CALL"?"VIDEO CALL":x.type==="TEST_DAY"?"TESTTAG":"MEETUP"}/></Eyebrow><SectionTitle>{x.title}</SectionTitle></View><Text style={s.tier}>{x.minTier}</Text></View><Text style={s.date}><LocalizedValue value={new Date(x.startsAt)} format="toLocaleString"/></Text>{x.location?<Text style={s.meta}>{x.location}</Text>:null}{x.description?<Text style={s.copy}>{x.description}</Text>:null}{x.registered&&x.meetingUrl?<Pressable style={s.primary} onPress={()=>Linking.openURL(x.meetingUrl)}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={"VIDEO CALL ÖFFNEN"}/></Text></Pressable>:<Pressable style={s.secondary} onPress={()=>join(x.id)}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.secondaryText}><Copy text={x.registered?"ANGEMELDET":"ANMELDEN"}/></Text></Pressable>}</Card>)}{!items.length?<Card><SectionTitle><Copy text={"Keine Termine geplant."}/></SectionTitle></Card>:null}{status?<Text style={s.status}><Copy text={status}/></Text>:null}</ScrollView></View>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},head:{flexDirection:"row",gap:10,justifyContent:"space-between"},tier:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,borderWidth:1,borderColor:women ? C.volt : "#D7FF0055",borderRadius:20,paddingVertical:6,paddingHorizontal:9},date:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:12,marginTop:12},meta:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,marginTop:4},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18,marginTop:10},primary:{height:48,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:14},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},secondary:{height:48,borderRadius:radius.md,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center",marginTop:14},secondaryText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},status:{color:C.green,fontFamily:"Manrope",fontSize: 13,textAlign:"center"}}));
