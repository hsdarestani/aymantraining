import { Fold,Row } from "../components/Flow";
import { LanguagePicker } from "../components/Locale";
import { FieldState } from "../components/FieldKit";
import { translate } from "../lib/i18n/locale";

import { Copy } from "../components/Locale";
import { useEffect,useState } from "react";
import { Alert,Linking,Platform,Pressable,ScrollView,Share,StyleSheet,Switch,Text,View } from "react-native";
import { router } from "expo-router";
import VoicePreference from "../components/VoicePreference";
import CelebrationSettings from "../components/CelebrationSettings";
import DashboardPreference from "../components/DashboardPreference";
import { api,API } from "../lib/api";
import { clearSession } from "../lib/session";
import { signOut } from "../lib/logout";
import { radius,themedStyles,useAppearance } from "../theme";
const categories=[["morning_brief","Morgenübersicht"],["training_reminder","Trainingserinnerung"],["recovery_warning","Regenerationshinweis"],["sleep","Schlaf"],["nutrition","Wasser & Ernährung"],["weekly_report","Wochenreport"],["achievement","Erfolge"],["coach_message","Trainer Nachrichten"]] as const;
export default function Settings(){
  const appearance = useAppearance();
  const {C} = appearance;
  const s = getStyles(appearance);
  const [pending,setPending]=useState(false);
  const [failed,setFailed]=useState(false);
  // The dashboard flag indicates existing consent. Setup must also be
  // reachable before consent, without fetching journal data in settings.
  const calendar=<Row title="Privater Zykluskalender" onPress={()=>router.push("/cycle")}/>;
  const [prefs,setPrefs]=useState<any[]>([]),[status,setStatus]=useState("");async function load(){const x:any=await api("/api/push-preferences");const m=new Map((x.items||[]).map((p:any)=>[p.category,p]));setPrefs(categories.map(([category])=>m.get(category)||{category,enabled:true,quietFrom:"22:00",quietTo:"07:00"}))}async function refresh(){
    setFailed(false);
    try{await load()}catch{setFailed(true)}
  }
  useEffect(()=>{
    void refresh();
  },[]);
  async function toggle(i:number){
    if(pending)return;
    setPending(true);setStatus("");
    const next={...prefs[i],enabled:!prefs[i].enabled};
    try{
      await api("/api/push-preferences",{method:"POST",body:JSON.stringify(next)});
      setPrefs(old=>old.map((x,j)=>j===i?next:x));
    }catch(e){setStatus(e instanceof Error?e.message:"Speichern fehlgeschlagen")}
    finally{setPending(false)}
  }
  async function exportData(){try{const x:any=await api("/api/privacy/export");await Share.share({title:"BE DIFFERENT Datenexport",message:JSON.stringify(x,null,2)})}catch(e:any){setStatus(e.message||"Export fehlgeschlagen")}}function remove(){Alert.alert(translate("Konto löschen"),translate("Konto und personenbezogene Daten endgültig löschen?"),[{text:translate("Abbrechen"),style:"cancel"},{text:translate("Löschen"),style:"destructive",onPress:async()=>{try{await api("/api/privacy/delete",{method:"DELETE"});await clearSession();router.replace("/")}catch(e:any){setStatus(e.message||"Löschen fehlgeschlagen")}}}])}async function logout(){await signOut()}return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
    <View style={[s.row,{justifyContent:"space-between"}]}><Text style={s.label}><Copy text="Sprache"/></Text><LanguagePicker inline/></View>
    <Fold title="Darstellung und Ton"><DashboardPreference/><CelebrationSettings/><VoicePreference/></Fold>
    {appearance.women && calendar}
    <Fold title="Mitteilungen">
      <FieldState loading={!prefs.length&&!failed} error={failed?"Daten konnten nicht geladen werden.":null} retry={refresh}/>
      <Text style={s.copy}><Copy text={"Maximal drei nicht dringende Pushes in 24 Stunden. Ruhezeit standardmäßig 22:00 bis 07:00."}/></Text>{prefs.map((p,i)=>{const label=categories.find(x=>x[0]===p.category)?.[1]||p.category;return <View style={s.row} key={p.category}><View style={s.flex}><Text style={s.label}><Copy text={label}/></Text><Text style={s.note}>{p.quietFrom||"22:00"} <Copy text={"bis"}/> {p.quietTo||"07:00"}</Text></View><Switch disabled={pending} accessibilityLabel={translate(label)} value={p.enabled} onValueChange={()=>toggle(i)} trackColor={{false:C.panel2,true:C.line}} thumbColor={p.enabled?C.volt:"#777"}/></View>})}</Fold>
    <Fold title="Gesundheitsdaten">
      {!appearance.women && calendar}
      <Text style={s.copy}><Copy text={Platform.OS==="ios"?"Mit Apple Health kannst du freiwillig Schritte, Schlaf, Ruhepuls, HRV, Aktivitätskalorien, VO2max und Gewicht in BE DIFFERENT importieren. Die Daten unterstützen deine Trainings- und Regenerationsansicht. Wir lesen nur von dir freigegebene Werte und schreiben nichts in Apple Health. Du kannst den Zugriff jederzeit in der Health App ändern.":"Verbinde unterstützte Fitnessgeräte freiwillig und synchronisiere nur freigegebene Gesundheitsdaten für deine Trainingsübersicht."}/></Text><Pressable accessibilityRole="button" style={s.action} onPress={()=>router.push("/wearables")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.actionText}><Copy text={Platform.OS==="ios"?"APPLE HEALTH VERBINDEN & VERWALTEN":"GESUNDHEITSDATEN VERWALTEN"}/></Text></Pressable></Fold>
    <Fold title="Datenschutz und Rechtliches"><Pressable style={s.action} onPress={exportData}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.actionText}><Copy text={"DATEN EXPORTIEREN"}/></Text></Pressable><Pressable style={s.action} onPress={()=>Linking.openURL(API+"/legal/privacy")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.actionText}><Copy text={"DATENSCHUTZ"}/></Text></Pressable><Pressable style={s.action} onPress={()=>Linking.openURL(API+"/legal/terms")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.actionText}><Copy text={"NUTZUNGSBEDINGUNGEN"}/></Text></Pressable><Pressable style={s.action} onPress={()=>Linking.openURL(API+"/legal/impressum")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.actionText}><Copy text={"IMPRESSUM"}/></Text></Pressable></Fold>
    <Fold title="Konto"><Pressable style={s.secondary} onPress={logout}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.secondaryText}><Copy text={"ABMELDEN"}/></Text></Pressable><Pressable style={s.danger} onPress={remove}><Text style={s.dangerText}><Copy text={"KONTO ENDGÜLTIG LÖSCHEN"}/></Text></Pressable></Fold>{status?<Text accessibilityRole="alert" style={s.status}><Copy text={status}/></Text>:null}</ScrollView></View>}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},top:{minHeight:56,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},back:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize:14,},title:{color:C.ink,fontFamily:"Archivo",fontSize:32,lineHeight:38,letterSpacing:-.8,marginVertical:12},copy:{color:C.dim,fontFamily:"Manrope",fontSize:14,lineHeight:21,marginVertical:10},row:{minHeight:58,flexDirection:"row",alignItems:"center",borderBottomWidth:1,borderBottomColor:C.line},flex:{flex:1},label:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:14,},note:{color:C.dim,fontFamily:"Manrope",fontSize:12,marginTop:3},action:{height:54,flexDirection:"row",justifyContent:"space-between",alignItems:"center",borderBottomWidth:1,borderBottomColor:C.line},actionText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:14,letterSpacing:.8},arrow:{color:C.volt,fontFamily:"Manrope",fontSize:20},secondary:{height:48,borderRadius:radius.md,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center",marginTop:12},secondaryText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:14,},danger:{height:48,borderRadius:radius.md,borderWidth:1,borderColor:women ? C.red : "#FF566A55",alignItems:"center",justifyContent:"center",marginTop:8},dangerText:{color:C.red,fontFamily:"ManropeSemiBold",fontSize:14,},status:{color:C.red,fontFamily:"Manrope",fontSize:14,textAlign:"center"}}));