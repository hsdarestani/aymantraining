import { FieldState } from "../components/FieldKit";

import { Copy } from "../components/Locale";
import { useEffect,useState } from "react";
import { Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Card,Eyebrow,SectionTitle } from "../components/Card";
import { api,API } from "../lib/api";
import { getSession } from "../lib/session";
import { radius,themedStyles,useAppearance } from "../theme";

export default function Report(){
  const [loading,setLoading]=useState(true),[attempt,retry]=useState(0),[failed,setFailed]=useState(false);
  function fail(){setLoading(false);setFailed(true)}
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [d,setD]=useState<any>(null),[shareStatus,setShareStatus]=useState("");
 useEffect(()=>{api("/api/weekly-report").then(setD).then(()=>setLoading(false)).catch(fail)},[attempt]);
 async function share(){try{setShareStatus("GRAFIK WIRD ERSTELLT");const token=await getSession();const r=await fetch(API+"/api/story",{headers:{authorization:"Bearer "+token}});if(!r.ok)throw new Error("Grafik konnte nicht erstellt werden.");const svg=await r.text();const uri=(FileSystem.cacheDirectory||"")+"be-different-story.svg";await FileSystem.writeAsStringAsync(uri,svg);if(await Sharing.isAvailableAsync())await Sharing.shareAsync(uri,{mimeType:"image/svg+xml",dialogTitle:"BE DIFFERENT Story"});setShareStatus("")}catch(e:any){setShareStatus(e.message||"Teilen fehlgeschlagen")}}
 if(loading||failed)return <FieldState loading={loading} error={failed?"Daten konnten nicht geladen werden.":null} retry={()=>{setFailed(false);setLoading(true);retry(x=>x+1)}}/>;
 if(!d)return <View style={s.safe}/>;
 return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>

  <Card style={s.score}><Text style={s.scoreValue}>{d.score}%</Text><Text style={s.delta}>{d.delta>=0?"+":""}{d.delta}<Copy text={"PROZENT ZUR VORWOCHE"}/></Text></Card>
  <Card><SectionTitle><Copy text={"Was gut lief"}/></SectionTitle>{d.positives.map((x:string,i:number)=><View style={s.row} key={x}><Text style={s.nr}>{String(i+1).padStart(2,"0")}</Text><Text style={s.rowText}><Copy text={x}/></Text></View>)}</Card>
  {d.full?<><Card><SectionTitle><Copy text={"Was gebremst hat"}/></SectionTitle>{d.focus.map((x:string,i:number)=><View style={s.row} key={x}><Text style={s.nr}>{String(i+1).padStart(2,"0")}</Text><Text style={s.rowText}><Copy text={x}/></Text></View>)}</Card><Card><SectionTitle><Copy text={"Deine Aufgaben"}/></SectionTitle>{d.actions.map((x:string,i:number)=><View style={s.row} key={x}><Text style={s.nr}>{String(i+1).padStart(2,"0")}</Text><Text style={s.rowText}><Copy text={x}/></Text></View>)}</Card></>:<Card><Eyebrow>PRO</Eyebrow><SectionTitle><Copy text={"Analyse und nächste Schritte"}/></SectionTitle><Text style={s.copy}><Copy text={"Die kostenlose Version zeigt den Kurzbericht. PRO erklärt Ursachen und konkrete nächste Schritte."}/></Text><Text style={s.copy}><Copy text="Erweiterte Auswertungen sind für dieses Konto momentan nicht verfügbar."/></Text></Card>}
 <Pressable style={s.share} onPress={share}><Text style={s.shareText}><Copy text={"ALS STORY TEILEN"}/></Text></Pressable>{shareStatus?<Text style={s.shareStatus}>{shareStatus}</Text>:null}</ScrollView></View>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},score:{alignItems:"center",paddingVertical:28},scoreValue:{color:C.ink,fontFamily:"Archivo",fontSize:78,letterSpacing:-.8},delta:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},row:{flexDirection:"row",gap:12,paddingVertical:12,borderBottomWidth:1,borderBottomColor:C.line},nr:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,},rowText:{flex:1,color:C.ink,fontFamily:"ManropeSemiBold",fontSize:12,},copy:{color:C.dim,fontFamily:"Manrope",fontSize:14,lineHeight:21,marginVertical:12},share:{height:50,borderRadius:radius.md,borderWidth:1,borderColor:women ? C.volt : "#D7FF0066",alignItems:"center",justifyContent:"center"},shareText:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},shareStatus:{color:C.dim,fontFamily:"Manrope",fontSize: 13,textAlign:"center"}}));
