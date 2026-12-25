import { FieldState } from "../components/FieldKit";
import { Fold,Row } from "../components/Flow";
import { useEffect,useState } from "react";
import { Pressable,StyleSheet,Text,View } from "react-native";
import { router } from "expo-router";
import Screen from "../components/Screen";
import { Copy } from "../components/Locale";
import { themedStyles,useAppearance } from "../theme";
import { api } from "../lib/api";

const actions=[
 {number:"01",title:"BE FOCUSED",detail:"Zwei Minuten Atmung für deinen Start",route:"/focus"},
 {number:"02",title:"BE RESTED",detail:"Schlaf und Erholung ansehen",route:"/lifestyle"},
 {number:"03",title:"WOCHENCHECK",detail:"Deinen Wochenzustand reflektieren",route:"/checkin"},
 {number:"04",title:"GADGETS",detail:"Aktuelle Gesundheitsdaten synchronisieren",route:"/wearables"}
] as const;
export default function Awake(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [energy,setEnergy]=useState<number|null>(null);
 const [status,setStatus]=useState("");
 const [saving,setSaving]=useState(false);
 const [loadState,setLoadState]=useState<"loading"|"ready"|"error">("loading");
 function load(){
  setLoadState("loading");
  void api<any>("/api/daily-check").then(x=>setEnergy(x.item?.energy??null)).then(()=>setLoadState("ready")).catch(()=>setLoadState("error"));
 }
 useEffect(load,[]);
 async function saveEnergy(){
  if(energy==null||saving)return;
  setSaving(true);setStatus("");
  try{await api("/api/daily-check",{method:"POST",body:JSON.stringify({energy})});setStatus("TAGESCHECK GESPEICHERT");}
  catch(e:any){setStatus(e.message||"Speichern fehlgeschlagen")}finally{setSaving(false)}
 }
 return <Screen>
  {loadState!=="ready"?<FieldState loading={loadState==="loading"} error="Daten konnten nicht geladen werden." retry={load}/>:<View style={s.checkPanel}>
    <Text style={s.checkTitle}><Copy text="WIE IST DEINE ENERGIE HEUTE?"/></Text>
    <Text style={s.checkHint}><Copy text="Ein Wert für deinen Tagescheck. Du kannst ihn später ändern."/></Text>
    <View style={s.energyRow}>{[1,2,3,4,5,6,7,8,9,10].map(value=><Pressable accessibilityRole="button" accessibilityLabel={String(value)} key={value} onPress={()=>setEnergy(value)} style={[s.energyChoice,energy===value&&s.energyActive]}><Text style={[s.energyText,energy===value&&s.energyTextActive]}>{value}</Text></Pressable>)}</View>
    <Pressable accessibilityRole="button" style={[s.saveButton,energy==null&&{opacity:.4}]} disabled={energy==null||saving} onPress={saveEnergy}><Text style={s.saveLabel}><Copy text={saving?"SPEICHERT…":"TAGESCHECK SPEICHERN"}/></Text></Pressable>
    {status?<Text style={s.checkStatus}><Copy text={status}/></Text>:null}
   </View>}
  <Fold title="Weitere Routinen">{actions.map(a=><Row key={a.route} title={a.detail} onPress={()=>router.push(a.route)}/>)}</Fold>
 </Screen>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({

 checkPanel:{backgroundColor:women ? C.panel : "#1A231B",borderColor:women ? C.line : "#52652D",borderWidth:1,padding:16,borderRadius:16,gap:12},
 checkTitle:{color:C.ink,fontFamily:"Archivo",fontSize:19},
 checkHint:{color:C.dim,fontFamily:"Manrope",fontSize: 13},
 energyRow:{flexDirection:"row",flexWrap:"wrap",gap:4},
 energyChoice:{width:"18%",height:46,borderRadius:8,borderWidth:1,borderColor:women ? C.line : "#465146",alignItems:"center",justifyContent:"center"},
 energyActive:{backgroundColor:C.volt,borderColor:C.volt},energyText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:13},energyTextActive:{color:C.bg},
 saveButton:{paddingVertical:13,borderRadius:10,backgroundColor:C.volt,alignItems:"center"},saveLabel:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize:12},
 checkStatus:{color:C.ink,fontFamily:"Manrope",fontSize: 13},

}));
