import { FieldState } from "../components/FieldKit";
import { Fold } from "../components/Flow";

import { Copy } from "../components/Locale";

import { useEffect,useState } from "react";
import { Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import { BrandInput as TextInput } from "../components/BrandInput";
import { Card,Eyebrow,SectionTitle } from "../components/Card";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";

function dateText(value?:string|null){if(!value)return"";const d=new Date(value);return Number.isNaN(d.getTime())?"":d.toLocaleDateString("de-DE")}
function parseDate(value:string,hour=12){const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim());if(!m)return null;const d=new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),hour,0,0);return Number.isNaN(d.getTime())||d.getDate()!==Number(m[1])||d.getMonth()!==Number(m[2])-1||d.getFullYear()!==Number(m[3])?null:d.toISOString()}

export function ContextForm({section}:{section:"training"|"performance"|"today"}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [v,setV]=useState<any>({nextMatchAt:"",travelDays:0,targetScore:"",targetDate:"",bedtimeTarget:"22:30",stepTarget:"10000",waterTargetMl:"2500",proteinTargetG:"130",preferredMorningHour:"8"});
 const [status,setStatus]=useState("");const [saving,setSaving]=useState(false);const [travelChanged,setTravelChanged]=useState(false);
 const [loadState,setLoadState]=useState<"loading"|"ready"|"error">("loading");
 function load(){
  setLoadState("loading");
  void api<any>("/api/athlete-context").then(x=>{const a=x.item||{};const remaining=a.travelModeUntil?Math.max(0,Math.ceil((new Date(a.travelModeUntil).getTime()-Date.now())/86400000)):0;setV((old:any)=>({...old,nextMatchAt:dateText(a.nextMatchAt),travelDays:remaining,targetScore:a.targetScore==null?"":String(a.targetScore),targetDate:dateText(a.targetDate),bedtimeTarget:a.bedtimeTarget||"22:30",stepTarget:String(a.stepTarget??10000),waterTargetMl:String(a.waterTargetMl??2500),proteinTargetG:String(a.proteinTargetG??130),preferredMorningHour:String(a.preferredMorningHour??8)}))}).then(()=>setLoadState("ready")).catch(()=>setLoadState("error"));
 }
 useEffect(load,[]);
 async function save(){
  const nextMatchAt=v.nextMatchAt?parseDate(v.nextMatchAt,18):null,targetDate=v.targetDate?parseDate(v.targetDate):null;
  if((section==="training"&&v.nextMatchAt&&!nextMatchAt)||(section==="performance"&&v.targetDate&&!targetDate)){setStatus("Bitte Datum als TT.MM.JJJJ eingeben.");return}
  const travelModeUntil=Number(v.travelDays)>0?new Date(Date.now()+Number(v.travelDays)*86400000).toISOString():null;
  if(saving)return;setSaving(true);setStatus("SPEICHERE");
  try{await api("/api/athlete-context",{method:"POST",body:JSON.stringify(section==="training"?{nextMatchAt,...(travelChanged?{travelModeUntil}:{})}:section==="performance"?{targetScore:v.targetScore===""?null:Number(v.targetScore),targetDate}:{bedtimeTarget:v.bedtimeTarget,stepTarget:Number(v.stepTarget),waterTargetMl:Number(v.waterTargetMl),proteinTargetG:Number(v.proteinTargetG),preferredMorningHour:Number(v.preferredMorningHour)})});setTravelChanged(false);setStatus("GESPEICHERT")}catch(e:any){setStatus(e.message||"Fehler")}finally{setSaving(false)}
 }
 const field=(key:string,label:string,keyboardType:"default"|"number-pad"|"decimal-pad"="default")=><View style={s.field}><Text style={s.label}><Copy text={label}/></Text><TextInput style={s.input} value={String(v[key]??"")} onChangeText={x=>setV({...v,[key]:x})} keyboardType={keyboardType} placeholderTextColor="#666"/></View>;
 if(loadState!=="ready")return <View style={s.safe}><FieldState loading={loadState==="loading"} error="Daten konnten nicht geladen werden." retry={load}/></View>;
 return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>

  {section==="performance"&&<Card><Eyebrow><Copy text={"ZIEL"}/></Eyebrow><SectionTitle><Copy text={"Dein nächster Entwicklungspunkt"}/></SectionTitle>{field("targetScore","Zielwert · Punkte 0–100","number-pad")}{field("targetDate","Zieldatum · TT.MM.JJJJ")}</Card>}
  {section==="training"&&<><Fold title="Spieltag" initial><SectionTitle><Copy text={"Belastung rund um dein Spiel"}/></SectionTitle>{field("nextMatchAt","Nächster Spieltag · TT.MM.JJJJ")}<Text style={s.copy}><Copy text={"Vor einem eingetragenen Spiel wird Belastung reduziert. Danach wird Regeneration priorisiert."}/></Text></Fold>
  <Fold title="Reisemodus" initial><SectionTitle><Copy text={"Training ohne Geräte"}/></SectionTitle><View style={s.choices}>{Array.from(new Set([0,3,7,14,Number(v.travelDays)])).sort((a,b)=>a-b).map(n=><Pressable key={n} style={[s.choice,Number(v.travelDays)===n&&s.choiceOn]} onPress={()=>{setV({...v,travelDays:n});setTravelChanged(true)}}><Text style={[s.choiceText,Number(v.travelDays)===n&&s.choiceTextOn]}><Copy text={n===0?"AUS":n+" TAGE"}/></Text></Pressable>)}</View></Fold></>}
  {section==="today"&&<Fold title="Tagesziele" initial>{field("stepTarget","Schritte","number-pad")}{field("waterTargetMl","Wasser ml","number-pad")}{field("proteinTargetG","Protein g","decimal-pad")}{field("bedtimeTarget","Ziel Schlafenszeit · HH:MM")}{field("preferredMorningHour","Morgenübersicht ab Stunde","number-pad")}</Fold>}
  <Pressable style={s.primary} onPress={save} disabled={saving}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={section==="training"?"KONTEXT SPEICHERN":"Speichern"}/></Text></Pressable>{status?<Text style={s.status}><Copy text={status}/></Text>:null}
 </ScrollView></View>;
}
export default function Context(){return <ContextForm section="training"/>;}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},field:{marginTop:10},label:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},input:{height:50,borderRadius:radius.md,borderWidth:1,borderColor:C.line,backgroundColor:C.panel2,color:C.ink,paddingHorizontal:13,marginTop:5},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:16,marginTop:9},choices:{flexDirection:"row",gap:7,flexWrap:"wrap",marginTop:12},choice:{paddingVertical:10,paddingHorizontal:12,borderRadius:12,borderWidth:1,borderColor:C.line},choiceOn:{backgroundColor:C.volt,borderColor:C.volt},choiceText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},choiceTextOn:{color:C.bg},primary:{height:54,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center"},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},status:{color:C.green,fontFamily:"Manrope",fontSize: 13,textAlign:"center"}}));
