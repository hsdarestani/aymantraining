
import {Copy} from "../components/Locale";


import {useCallback,useState} from "react";
import {Linking,Platform,Pressable,SafeAreaView,ScrollView,StyleSheet,Text,View} from "react-native";
import {router,useFocusEffect} from "expo-router";
import Brand from "../components/Brand";
import {Card,Eyebrow,SectionTitle} from "../components/Card";
import {api} from "../lib/api";
import {syncHealth} from "../lib/health";
import {radius, themedStyles, useAppearance} from "../theme";
const names:Record<string,string>={garmin:"Garmin",polar:"Polar",suunto:"Suunto",coros:"COROS",whoop:"WHOOP",oura:"Oura",fitbit:"Fitbit"};
const phoneBrands=[
 ["APPLE WATCH","Apple Health"],["SAMSUNG GALAXY WATCH","Android Health Connect"],["XIAOMI / MI FITNESS","Android Health Connect"],["GOOGLE PIXEL WATCH","Android Health Connect"]
] as const;
export default function Wearables(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [d,setD]=useState<any>({items:[],providers:[]}),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[lastReading,setLastReading]=useState<any>(null);
 async function load(){
  const [connections,dashboard]=await Promise.all([api<any>("/api/wearables/connections"),api<any>("/api/mobile/dashboard").catch(()=>null)]);
  setD(connections);
  const measurement=dashboard?.wearable;
  if(dashboard)setLastReading(measurement&&[measurement.steps,measurement.sleepMinutes,measurement.restingHr,measurement.hrv,measurement.activeCalories].some(x=>x!=null)?measurement:null);
 }
 useFocusEffect(useCallback(()=>{load().catch(e=>setStatus(e.message))},[]));
 async function device(){if(busy)return;setBusy(true);setStatus("SYNCHRONISIERE");try{
   const result:any=await syncHealth();
   const item=result.item;
   setLastReading(item||null);
   const fields=[item?.steps,item?.sleepMinutes,item?.restingHr,item?.hrv,item?.activeCalories];
   setStatus(fields.some(x=>x!=null)?"GERÄTEDATEN ERFOLGREICH GESPEICHERT":"KEINE MESSWERTE VERFÜGBAR. BITTE GERÄTEFREIGABEN PRÜFEN.");
  }catch(e:any){setStatus(e.message||"Synchronisierung fehlgeschlagen")}finally{setBusy(false)}}
 async function connect(x:any,action="connect"){if(busy)return;setBusy(true);try{const r:any=await api("/api/wearables/connections",{method:"POST",body:JSON.stringify({provider:x.provider,action})});if(r.connectUrl){await Linking.openURL(r.connectUrl)}else{setStatus(r.pending?"Synchronisierung angefordert.":r.revokePending?"Lokal getrennt. Bitte erneut trennen.":action==="disconnect"?"VERBINDUNG GETRENNT":"DATEN SYNCHRONISIERT");await load()}}catch(e:any){setStatus(e.message||"Verbindung fehlgeschlagen.")}finally{setBusy(false)}}

 const connected=new Map((d.items||[]).map((x:any)=>[x.provider,x]));
 return <SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.content}><View style={s.top}><Brand compact/><Pressable onPress={()=>router.back()}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.back}><Copy text={"ZURÜCK"}/></Text></Pressable></View><Eyebrow><Copy text={"GESUNDHEITSDATEN"}/></Eyebrow><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.title}><Copy text={"EINE SICHT"}/>{"\n"}<Copy text={"AUF DEINE DATEN."}/></Text><Card><Eyebrow><Copy text={Platform.OS==="ios"?"APPLE HEALTH":"HEALTH CONNECT"}/></Eyebrow><SectionTitle><Copy text={Platform.OS==="ios"?"Apple Health und Apple Watch":"Android Health Connect und Wearables"}/></SectionTitle><Text style={s.copy}><Copy text={Platform.OS==="ios"?"BE DIFFERENT verwendet Apple HealthKit, um nach deiner Freigabe Schritte, Schlaf, Ruhepuls, HRV, Aktivitätskalorien, VO2max und Gewicht zu lesen. Diese Messwerte fließen in deine Trainings- und Regenerationsübersicht ein. Es werden keine Daten in Apple Health geschrieben. Der Import erfolgt mit dem Synchronisieren Button; den Zugriff kannst du jederzeit in Apple Health unter Datenzugriff & Geräte ändern.":"BE DIFFERENT importiert nur die Werte, die du über Health Connect erlaubst. Bei Samsung und Xiaomi hängt die Verfügbarkeit davon ab, welche Messwerte ihre Apps an Health Connect weitergeben."}/></Text><View style={s.brandGrid}>{phoneBrands.filter(([brand])=>Platform.OS!=="ios"||brand==="APPLE WATCH").map(([brand,via])=><View style={s.brandChip} key={brand}><Text style={s.brandName}>{brand}</Text><Text style={s.brandVia}>{via}</Text></View>)}</View><Pressable style={s.primary} disabled={busy} onPress={device}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text={busy?"SYNCHRONISIERE…":"JETZT SYNCHRONISIEREN"}/></Text></Pressable>
   {lastReading?<View style={s.readings}>
    <Text style={s.readingTitle}><Copy text="LETZTER GERÄTEIMPORT"/></Text>
    <Text style={s.readingValue}>{lastReading.steps!=null?lastReading.steps+" Schritte · ":""}{lastReading.sleepMinutes!=null?(lastReading.sleepMinutes/60).toFixed(1)+" h Schlaf · ":""}{lastReading.restingHr!=null?lastReading.restingHr+" bpm":""}</Text>
    <Text style={s.readingHint}><Copy text="Nur tatsächlich importierte, freigegebene Werte werden angezeigt."/></Text>
   </View>:null}</Card>
 <Card style={s.testCard}><Eyebrow><Copy text="LIVE GERÄTETEST"/></Eyebrow><Text style={s.testTitle}><Copy text="DEINE UHR. DEINE DATEN."/></Text><Text style={s.copy}><Copy text={Platform.OS==="ios"?"1. Apple Watch mit dem iPhone verbinden. 2. In Apple Health prüfen, ob aktuelle Schritte und Schlaf sichtbar sind. 3. Oben auf Synchronisieren tippen und die Freigabe bestätigen.":"1. Uhr mit der Hersteller App synchronisieren. 2. Prüfen, ob die App an Health Connect schreibt. 3. Oben synchronisieren und die gewünschten Werte freigeben."}/></Text>
  <Text style={s.testNote}><Copy text="Ohne echte Uhr und Freigabe kann der Import nicht vollständig getestet werden. Fehlende Werte werden niemals simuliert."/></Text>
  <Pressable accessibilityRole="button" style={s.testLink} onPress={()=>router.push("/watch")}><Text style={s.testLinkText}><Copy text="OPTIONALE UHREN APP KOPPLUNG →"/></Text></Pressable>
 </Card><Card><Eyebrow><Copy text={"WEITERE ANBIETER"}/></Eyebrow><SectionTitle><Copy text={"Eine Verbindung pro Anbieter"}/></SectionTitle>{(d.providers||[]).map((x:any)=>{const item:any=connected.get(x.provider);return <View style={s.row} key={x.provider}><View style={{flex:1}}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.name}>{names[x.provider]||x.provider}</Text><Text style={s.note}><Copy text={item?.status==="CONNECTED"?"VERBUNDEN":x.configured?"BEREIT":"NOCH NICHT AKTIVIERT"}/></Text></View><Pressable style={s.small} disabled={busy||!x.configured} onPress={()=>connect(x,item?.status==="CONNECTED"?"sync":"connect")}><Text style={s.smallText}><Copy text={item?.status==="CONNECTED"?"SYNC":"VERBINDEN"}/></Text></Pressable>{item&&<Pressable style={s.small} disabled={busy} onPress={()=>connect(x,"disconnect")}><Text style={s.smallText}><Copy text={"TRENNEN"}/></Text></Pressable>}</View>})}</Card><Card><Eyebrow><Copy text={"DATENLOGIK"}/></Eyebrow><Text style={s.copy}><Copy text={"Werte verschiedener Hersteller werden gegen deinen persönlichen Verlauf bewertet. Fehlende Daten bleiben als unvollständig sichtbar und werden nicht erfunden."}/></Text></Card>{status?<Text style={s.status}><Copy text={status}/></Text>:null}</ScrollView></SafeAreaView>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({testCard:{borderWidth:1,borderColor:women ? C.line : "#4B612B",backgroundColor:women ? C.panel : "#152018"},testTitle:{fontFamily:"Archivo",fontSize:21,color:C.ink,marginTop:10},testNote:{color:C.dim,fontFamily:"Manrope",fontSize: 12,lineHeight:17,marginTop:14},testLink:{borderTopWidth:1,borderTopColor:women ? C.line : "#39502D",paddingVertical:13,marginTop:12},testLinkText:{fontFamily:"ManropeSemiBold",fontSize: 12,color:C.volt,letterSpacing:.6},readings:{padding:12,marginTop:12,backgroundColor:women ? C.panel : "#18231D",borderRadius:12},readingTitle:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 12,letterSpacing:1},readingValue:{color:C.ink,fontFamily:"Archivo",fontSize:15,marginTop:8},readingHint:{color:C.dim,fontFamily:"Manrope",fontSize: 12,marginTop:5},safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:70,gap:12},top:{height:54,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},back:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginVertical:12},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18,marginTop:10},primary:{height:50,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:14},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},row:{minHeight:62,flexDirection:"row",alignItems:"center",gap:10,borderBottomWidth:1,borderBottomColor:C.line},name:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:12,},note:{color:C.dim,fontFamily:"Manrope",fontSize: 13,marginTop:3},small:{minWidth:86,height:38,borderRadius:12,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},smallText:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,},brandGrid:{flexDirection:"row",flexWrap:"wrap",gap:7,marginTop:14},brandChip:{width:"48.5%",padding:10,backgroundColor:women ? C.panel : "#101416",borderTopWidth:1,borderTopColor:C.line},brandName:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 12},brandVia:{color:C.dim,fontFamily:"Manrope",fontSize: 12,marginTop:3},status:{color:C.green,fontFamily:"Manrope",fontSize: 13,textAlign:"center"}}));
