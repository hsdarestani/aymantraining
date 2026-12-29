import { Fold } from "../components/Flow";
import { translate,useLocale } from "../lib/i18n/locale";

import { Copy,LocalizedValue } from "../components/Locale";

import { useEffect,useMemo,useState } from "react";
import { Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import Svg,{ Circle,Line,Polygon,Text as SvgText } from "react-native-svg";
import { router } from "expo-router";
import { Card,Eyebrow,SectionTitle } from "../components/Card";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";
import {radarPoints} from "../lib/radar-data";
import AthleteTwin,{type TwinFocus} from "../components/AthleteTwin";

const labels=[["strength","KRAFT"],["endurance","AUSDAUER"],["athleticism","ATHLETIK"],["mobility","BEWEGLICHKEIT"],["recovery","RECOVERY"],["fuel","FUEL"],["consistency","KONSTANZ"]] as const;
const signal=(v:number,C:ReturnType<typeof useAppearance>["C"])=>v<60?{color:C.red,label:"ROT"}:v<80?{color:C.amber,label:"GELB"}:{color:C.green,label:"GRÜN"};
function RadarSeries({values,color,forecast=false}:{values:Record<string,number|null>;color:string;forecast?:boolean}){
 const points=radarPoints(labels.map(([key])=>key),values);
 const complete=points.every(p=>p!==null);
 return <>{complete?<Polygon points={points.map(p=>`${p!.x},${p!.y}`).join(" ")} fill={color+(forecast?"10":"25")} stroke={color} strokeWidth="2" strokeDasharray={forecast?"5 5":undefined}/>:points.map((p,i)=>{const next=points[(i+1)%points.length];return p&&next?<Line key={i} x1={p.x} y1={p.y} x2={next.x} y2={next.y} stroke={color} strokeWidth="2" strokeDasharray={forecast?"5 5":undefined}/>:null;})}{points.map((p,i)=>p?<Circle key={"point-"+i} cx={p.x} cy={p.y} r={3.5} fill={color}/>:null)}</>;
}
function Radar({current,target}:{current:Record<string,number|null>;target?:Record<string,number|null>|null}){useLocale();const {C}=useAppearance();
 return <Svg width="100%" height={330} viewBox="0 0 300 330">
  {[25,50,75,100].map(p=><Circle key={p} cx="150" cy="150" r={1.12*p} fill="none" stroke={C.line} strokeWidth="1"/>)}
  {labels.map(([_,label],i)=>{const a=-Math.PI/2+i*2*Math.PI/labels.length;const x=150+Math.cos(a)*112,y=150+Math.sin(a)*112;const tx=150+Math.cos(a)*145,ty=150+Math.sin(a)*145;return <Line key={"l"+i} x1="150" y1="150" x2={x} y2={y} stroke={C.line} strokeWidth="1"/>})}
  {target&&<RadarSeries values={target} color={C.dim} forecast/>}
  <RadarSeries values={current} color={C.volt}/>
  {labels.map(([_,label],i)=>{const a=-Math.PI/2+i*2*Math.PI/labels.length;const tx=150+Math.cos(a)*142,ty=150+Math.sin(a)*142;return <SvgText key={label} x={tx} y={ty} fill={C.dim} fontSize="7" fontWeight="800" textAnchor="middle">{translate(label)}</SvgText>})}
 </Svg>;
}
export default function DigitalTwin(){
  const appearance = useAppearance();
  const {C} = appearance;
  const s = getStyles(appearance);
 const [expanded,setExpanded]=useState<string|null>(null);
 const [focus,setFocus]=useState<TwinFocus>("athleticism");
 const [d,setD]=useState<any>(null),[error,setError]=useState("");
 useEffect(()=>{api("/api/digital-twin").then(setD).catch(e=>setError(e.message||"Nicht verfügbar"))},[]);
 const trend=useMemo(()=>{if(!d?.quality?.comparableHistory||d?.history?.length<2)return null;return d.history.at(-1).total-d.history[0].total},[d]);
 if(error)return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>

  <View style={s.animatedTwin}><AthleteTwin/><Text style={s.twinInfo}><Copy text="ANIMIERTE ILLUSTRATION · KEIN KÖRPERSCAN"/></Text></View>
  <Card><SectionTitle><Copy text="DEIN ATHLET IST SICHTBAR"/></SectionTitle><Text style={s.copy}><Copy text="Die Animation funktioniert auch ohne Leistungsdaten. Persönliche Scores werden nur aus echten Messwerten erstellt."/></Text><Text style={s.copy}><Copy text={error}/></Text><Pressable style={s.primary} onPress={()=>router.push("/wearables")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text="WEARABLES VERBINDEN"/></Text></Pressable>
   <Pressable style={s.secondary} onPress={()=>{setError("");api("/api/digital-twin").then(setD).catch(e=>setError(e.message||"Nicht verfügbar"))}}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.secondaryText}><Copy text="DATEN ERNEUT LADEN"/></Text></Pressable></Card>
 </ScrollView></View>;
 if(!d?.current)return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>

  <View style={s.animatedTwin}><AthleteTwin/><Text style={s.twinInfo}><Copy text="SCHEMATISCHE DARSTELLUNG"/></Text></View>
  <Card><Eyebrow><Copy text="DIGITALER ATHLET"/></Eyebrow><SectionTitle><Copy text="DEIN PROFIL ENTSTEHT"/></SectionTitle><Text style={s.copy}><Copy text="Sobald erste Messwerte gespeichert sind, wird hier dein persönliches Leistungsprofil angezeigt."/></Text>
   <Pressable style={s.primary} onPress={()=>router.push("/wearables")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text="GESUNDHEITSDATEN VERBINDEN"/></Text></Pressable></Card>
 </ScrollView></View>;
 return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>

  <Card><View style={s.scoreRow}><View><Text style={s.score}>{d.current.total} <Text style={s.scale}>/ 100</Text></Text><Text style={[s.level,{color:signal(d.current.total,C).color}]}><Copy text={d.quality?.status === "PRELIMINARY" ? "VORLÄUFIG · " : ""}/><Copy text={d.current.level??"Noch nicht bestätigt"}/></Text><Text style={s.small}>{d.quality?.completeness ?? 0}% <Copy text="Daten erfasst"/></Text></View><View style={s.target}>{d.target?.score != null && <><Text style={s.targetLabel}><Copy text={"ZIEL"}/></Text><Text style={s.targetValue}>{d.target.score}</Text>{d.target.date&&<Text style={s.date}><LocalizedValue value={new Date(d.target.date)} format="toLocaleDateString"/></Text>}</>}</View></View><Radar current={d.current.pillars} target={d.target?.pillars}/><View style={s.signalList}>{labels.map(([key,label])=>{const raw=d.current.pillars[key],value=typeof raw==="number"?raw:null,state=value==null?{color:C.dim,label:"FEHLT"}:signal(value,C);return <View key={key}><Pressable accessibilityRole="button" accessibilityState={{expanded:expanded===key}} style={[s.signalRow,{minHeight:44}]} onPress={()=>setExpanded(expanded===key?null:key)}><View style={[s.signalDot,{backgroundColor:state.color}]}/><Text style={s.signalName}><Copy text={label}/></Text><Text style={s.signalValue}>{value==null?"—":value}</Text><Text style={[s.signalState,{color:state.color}]}><Copy text={state.label}/></Text></Pressable>{expanded===key&&<View style={{padding:10,gap:5,backgroundColor:C.panel2}}><Text style={s.copy}><Copy text={d.pillarGuidance?.[key]?.basis??"Berechnungsgrundlage derzeit nicht verfügbar."}/></Text><Text style={s.copy}><Copy text={d.pillarGuidance?.[key]?.action??""}/></Text>{value==null&&<Text style={s.copy}><Copy text="Noch nicht erfasst"/></Text>}</View>}</View>})}</View><Text style={s.signalGuide}><Copy text="Fehlende Messwerte werden nicht als schlechte Leistung gewertet. Tippe auf einen Bereich, um die Berechnungsgrundlage zu verstehen."/></Text></Card>
  <View style={s.grid}><Card style={s.half}><Eyebrow><Copy text={"ENTWICKLUNG"}/></Eyebrow><Text style={trend==null?s.noProjection:trend>=0?s.good:s.bad}>{trend==null?<Copy text="Keine Angabe"/>:(trend>=0?"+":"")+trend}</Text><Text style={s.small}><Copy text={"PUNKTE SEIT ERSTEM MESSPUNKT"}/></Text></Card><Card style={s.half}><Eyebrow><Copy text={"PROGNOSE"}/></Eyebrow>{d.target?.projected != null ? <><Text style={s.projected}>{d.target.projected}</Text><Text style={s.small}><Copy text={"NUR BEI VERGLEICHBAREN DATEN"}/></Text></> : <><Text style={s.noProjection}>—</Text><Text style={s.small}><Copy text={d.quality?.reason || "Noch nicht genügend vergleichbare Daten"}/></Text></>}</Card></View>
  <Fold title="Körperprofil"><View style={s.body}><AthleteTwin compact light={appearance.light} focus={focus}/></View>
   <View accessibilityRole="tablist" style={{flexDirection:"row",flexWrap:"wrap",gap:6}}>
    {(["strength","athleticism","recovery"] as const).map(key=>
      <Pressable accessibilityRole="tab" accessibilityState={{selected:focus===key}} key={key} onPress={()=>setFocus(key)}
       style={{flexGrow:1,alignItems:"center",padding:10,borderRadius:12,backgroundColor:focus===key?C.panel2:C.bg}}>
       <Text style={[s.copy,{color:focus===key?C.volt:C.ink}]}><Copy text={{strength:"Kraft",athleticism:"Athletik",recovery:"Erholung"}[key]}/></Text>
       <Text style={s.copy}>{d.current.pillars[key]==null?<Copy text="Keine Angabe"/>:d.current.pillars[key]+" / 100"}</Text>
      </Pressable>)}
   </View><Text style={s.copy}><Copy text={"Gewicht"}/>{d.body?.weightKg??<Copy text="Keine Angabe"/>}<Copy text={"kg · Taille"}/>{d.body?.waistCm??<Copy text="Keine Angabe"/>}<Copy text={"cm · Körperfett"}/><Copy text={d.body?.bodyFat??"Keine Angabe"}/></Text></Fold>
  <Pressable style={s.secondary} onPress={()=>router.push("/performance-goals")}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.secondaryText}><Copy text={"Zielwert und Zieldatum"}/></Text></Pressable>
  <Text style={s.disclaimer}><Copy text={d.disclaimer}/></Text>
 </ScrollView></View>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({animatedTwin:{minHeight:354,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:women ? C.line : "#3E5230",borderRadius:20,backgroundColor:women ? C.panel : "#111A13",paddingVertical:10},twinInfo:{fontFamily:"ManropeSemiBold",fontSize: 12,letterSpacing:1,color:C.dim,marginTop:-2},safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},top:{height:54,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},back:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginVertical:12},scoreRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"flex-start"},score:{color:C.ink,fontFamily:"Archivo",fontSize:64,letterSpacing:-.8},scale:{fontFamily:"ManropeSemiBold",fontSize:18,color:C.dim},noProjection:{color:C.dim,fontFamily:"Archivo",fontSize:40},level:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1.5},target:{alignItems:"flex-end"},targetLabel:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},targetValue:{color:C.volt,fontFamily:"Archivo",fontSize:32,},date:{color:C.dim,fontFamily:"Manrope",fontSize: 13},grid:{flexDirection:"row",gap:10},half:{flex:1,minWidth:0},good:{color:C.green,fontFamily:"Archivo",fontSize:40,},bad:{color:C.red,fontFamily:"Archivo",fontSize:40,},projected:{color:C.volt,fontFamily:"Archivo",fontSize:40,},small:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},body:{height:190,alignItems:"center",justifyContent:"center",marginVertical:12},head:{width:42,height:42,borderRadius:21,borderWidth:2,borderColor:C.volt},torso:{width:72,height:82,borderRadius:30,borderWidth:2,borderColor:C.volt,marginTop:5},arms:{position:"absolute",top:76,width:128,height:2,backgroundColor:C.volt},legs:{width:58,height:58,borderLeftWidth:2,borderRightWidth:2,borderColor:C.volt,marginTop:4},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18},primary:{height:50,backgroundColor:C.volt,borderRadius:radius.md,alignItems:"center",justifyContent:"center",marginTop:12},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},secondary:{height:50,borderRadius:radius.md,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},secondaryText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},signalList:{borderTopWidth:1,borderTopColor:C.line,paddingTop:10,gap:7},signalRow:{flexDirection:"row",alignItems:"center",gap:8},signalDot:{width:8,height:8,borderRadius:4},signalName:{flex:1,color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 12,letterSpacing:.8},signalValue:{width:34,textAlign:"right",color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 12},signalState:{width:38,textAlign:"right",fontFamily:"ManropeSemiBold",fontSize: 12,letterSpacing:.8},signalGuide:{color:C.dim,fontFamily:"Manrope",fontSize: 12,lineHeight:14,marginTop:12},disclaimer:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:13,textAlign:"center"}}));
