import {useEffect,useState} from "react";
import {ActivityIndicator,Pressable,StyleSheet,Switch,Text,View} from "react-native";
import {useFocusEffect} from "expo-router";
import {useCallback} from "react";
import {translate,useLocale} from "../lib/i18n/locale";
import {api} from "../lib/api";
import {applyDashboardAppearance, themedStyles, useAppearance} from "../theme";
import {Copy} from "./Locale";
type Mode="GENERAL"|"WOMEN";
type Presenter="ANY"|"TRAINERIN";
type Preference={enabled:boolean;mode:Mode;presenterPreference:Presenter};
export default function DashboardPreference(){
 useLocale();
  const appearance = useAppearance();
  const {C} = appearance;
  const s = getStyles(appearance);
 const [value,setValue]=useState<Preference|null>(null),[busy,setBusy]=useState(false);
 const [status,setStatus]=useState(""),[loading,setLoading]=useState(true);
 const load=useCallback(async()=>{
  setLoading(true);
  try{const response=await api<{preference:Preference}>("/api/dashboard-preference");setValue(response.preference);applyDashboardAppearance(response.preference);setStatus("");}
  catch(e){setStatus(e instanceof Error?e.message:"Ansicht derzeit nicht verfügbar.");}
  finally{setLoading(false)}
 },[]);
 useFocusEffect(useCallback(()=>{void load()},[load]));
 async function save(mode:Mode,presenterPreference:Presenter){
  if(!value||busy)return;const before=value;setBusy(true);setStatus("");
  setValue({...value,mode,presenterPreference});
  try{
   const result=await api<{preference:Preference}>("/api/dashboard-preference",{method:"POST",body:JSON.stringify({mode,presenterPreference})});
   setValue(result.preference);applyDashboardAppearance(result.preference);setStatus("ANSICHT GESPEICHERT");
  }catch(e){setValue(before);setStatus(e instanceof Error?e.message:"Speichern fehlgeschlagen");}
  finally{setBusy(false)}
 }
 if(loading)return <ActivityIndicator color={C.volt}/>;
 if(!value)return <View style={s.card}>
  <Text style={s.kicker}><Copy text="DEINE TRAININGSANSICHT"/></Text>
  <Text style={s.copy}><Copy text="Die Trainingsansicht konnte nicht geladen werden. Bitte erneut versuchen."/></Text>
  {!!status&&<Text style={s.status}><Copy text={status}/></Text>}
  <Pressable accessibilityRole="button" onPress={()=>void load()} style={s.choice}>
   <Text style={s.choiceText}><Copy text="ERNEUT VERSUCHEN"/></Text>
  </Pressable>
 </View>;
 if(!value.enabled)return <View style={s.card}>
  <Text style={s.kicker}><Copy text="DEINE TRAININGSANSICHT"/></Text>
  <Text style={s.copy}><Copy text="Die Auswahl ist derzeit serverseitig nicht freigeschaltet."/></Text>
 </View>;
 return <View style={s.card}>
  <Text style={s.kicker}><Copy text="DEINE TRAININGSANSICHT"/></Text>
  <Text style={s.title}><Copy text="DU ENTSCHEIDEST."/></Text>
  <Text style={s.copy}><Copy text="Freiwillig und jederzeit wechselbar. Alle Sportarten bleiben zugänglich."/></Text>
  <View style={s.row}>
   <Pressable accessibilityRole="button" accessibilityState={{selected:value.mode==="GENERAL",disabled:busy}} disabled={busy}
    onPress={()=>save("GENERAL",value.presenterPreference)} style={[s.choice,value.mode==="GENERAL"&&s.selected]}>
    <Text style={s.choiceText}><Copy text="ALLGEMEIN"/></Text>
   </Pressable>
   <Pressable accessibilityRole="button" accessibilityState={{selected:value.mode==="WOMEN",disabled:busy}} disabled={busy}
    onPress={()=>save("WOMEN",value.presenterPreference)} style={[s.choice,value.mode==="WOMEN"&&s.selected]}>
    <Text style={s.choiceText}><Copy text="FRAUENANSICHT"/></Text>
   </Pressable>
  </View>
  {value.mode==="WOMEN"&&<View style={s.toggle}>
   <Text style={s.copy}><Copy text="TRAINERINNEN BEVORZUGEN"/></Text>
   <Switch accessibilityLabel={translate("Aufnahmen mit Trainerinnen bevorzugen")} value={value.presenterPreference==="TRAINERIN"}
    disabled={busy} onValueChange={next=>save("WOMEN",next?"TRAINERIN":"ANY")} trackColor={{true:C.volt}}/>
  </View>}
  <Text style={s.copy}><Copy text="Nur verfügbare freigegebene Aufnahmen. Keine Zyklusdaten erforderlich."/></Text>
  {status?<Text accessibilityRole="text" style={s.status}><Copy text={status}/></Text>:null}
 </View>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({
 card:{backgroundColor:women ? C.panel : "#18251D",padding:18,borderTopWidth:2,borderTopColor:C.volt,gap:11,borderRadius:9},
 kicker:{fontFamily:"ManropeSemiBold",color:C.volt,letterSpacing:1.1,fontSize:12},
 title:{fontFamily:"Archivo",fontSize:27,color:C.ink},copy:{fontFamily:"Manrope",color:C.dim,fontSize:14,lineHeight:21,flexShrink:1},
 row:{flexDirection:"row",gap:8},choice:{flex:1,minHeight:49,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center",borderRadius:7,padding:6},
 selected:{backgroundColor:women ? C.panel2 : "#34482C",borderColor:C.volt},choiceText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:14,textAlign:"center"},
 toggle:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:10},status:{fontSize:14,color:C.volt}
}));
