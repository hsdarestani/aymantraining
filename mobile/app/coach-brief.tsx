import { FieldState } from "../components/FieldKit";

import { Copy,LocalizedValue } from "../components/Locale";

import { useEffect,useState } from "react";
import { ScrollView,StyleSheet,Text,View } from "react-native";
import VoiceMessage from "../components/VoiceMessage";
import { Card,Eyebrow,SectionTitle } from "../components/Card";
import { api } from "../lib/api";
import { themedStyles,useAppearance } from "../theme";

export default function CoachBrief(){
  const [loading,setLoading]=useState(true),[attempt,retry]=useState(0),[failed,setFailed]=useState(false);
  function fail(){setLoading(false);setFailed(true)}
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [item,setItem]=useState<any>(null);
 useEffect(()=>{api<any>("/api/coach-brief").then(x=>setItem(x.item)).then(()=>setLoading(false)).catch(fail)},[attempt]);
if(loading||failed)return <FieldState loading={loading} error={failed?"Daten konnten nicht geladen werden.":null} retry={()=>{setFailed(false);setLoading(true);retry(x=>x+1)}}/>;
  return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>{item?<Card><Eyebrow>{item.audienceTier}</Eyebrow><SectionTitle>{item.title}</SectionTitle>{item.body?<Text style={s.copy}>{item.body}</Text>:null}{item.mediaId?<VoiceMessage mediaId={item.mediaId} label="TRAINERSTIMME ABSPIELEN"/>:null}<Text style={s.date}><LocalizedValue value={new Date(item.publishAt)} format="toLocaleString"/></Text></Card>:<Card><SectionTitle><Copy text={"Noch keine Morgenübersicht."}/></SectionTitle><Text style={s.copy}><Copy text={"Sobald dein Trainer eine neue Nachricht veröffentlicht, erscheint sie hier."}/></Text></Card>}</ScrollView></View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},copy:{color:C.dim,fontFamily:"Manrope",fontSize:14,lineHeight:21,marginTop:12},date:{color:C.dim,fontFamily:"Manrope",fontSize: 13,marginTop:12}}));
