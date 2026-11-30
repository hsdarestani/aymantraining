
import {Copy,LocalizedValue} from "../components/Locale";


import {useEffect,useMemo,useState} from "react";
import {Pressable,SafeAreaView,ScrollView,StyleSheet,Text,View} from "react-native";
import Svg,{Circle,Line,Path,Text as SvgText} from "react-native-svg";
import {router} from "expo-router";
import Brand from "../components/Brand";
import {Card,Eyebrow,SectionTitle} from "../components/Card";
import {api} from "../lib/api";
import {radius, themedStyles, useAppearance} from "../theme";

function Chart({items}:{items:any[]}){
 const w=320,h=170,p=30;
 const pts=useMemo(()=>items.map((x,i)=>({x:p+(w-p*2)*(items.length<=1?0:i/(items.length-1)),y:h-p-(h-p*2)*Math.max(0,Math.min(100,x.total))/100,total:x.total})),[items]);
 const path=pts.map((x,i)=>(i?"L":"M")+x.x+" "+x.y).join(" ");
 return <Svg width="100%" height={190} viewBox={`0 0 ${w} 190`}>  {[0,25,50,75,100].map(v=>{const y=h-p-(h-p*2)*v/100;return <Line key={"g"+v} x1={p} x2={w-p} y1={y} y2={y} stroke="#252928" strokeWidth="1"/>})}
  {[0,25,50,75,100].map(v=>{const y=h-p-(h-p*2)*v/100;return <SvgText key={"axis"+v} x={p-6} y={y+4} textAnchor="end" fill="#AEB2AE" fontSize={11}>{v}</SvgText>})}
  {path?<><Path d={path} fill="none" stroke="#D4FF00" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>{pts.map((x,i)=><Circle key={i} cx={x.x} cy={x.y} r="4" fill="#D4FF00"/>)}</>:null}
  <SvgText x={p} y={188} fill="#777E79" fontSize="8"><Copy text={"ÄLTER"}/></SvgText><SvgText x={w-p} y={188} fill="#777E79" fontSize="8" textAnchor="end"><Copy text={"HEUTE"}/></SvgText>
 </Svg>;
}
export default function Timeline(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [d,setD]=useState<any>(null),[locked,setLocked]=useState(false);
 useEffect(()=>{api<any>("/api/performance-timeline").then(setD).catch(e=>{if(String(e.message).includes("PRO"))setLocked(true)})},[]);
 if(locked)return <SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.content}><Brand compact/><Card><Eyebrow>PRO</Eyebrow><SectionTitle><Copy text={"Leistungsverlauf"}/></SectionTitle><Text style={s.copy}><Copy text={"PRO verbindet Leistungswert, Tests und Körperwerte zu einem Verlauf."}/></Text><Text style={s.copy}><Copy text="Diese Funktion ist mit deinem aktuellen Zugang nicht verfügbar."/></Text><Pressable accessibilityRole="button" style={s.primary} onPress={()=>router.back()}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.primaryText}><Copy text="ZURÜCK"/></Text></Pressable></Card></ScrollView></SafeAreaView>;
 if(!d)return <SafeAreaView style={s.safe}/>;
 return <SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.content}><View style={s.top}><Brand compact/><Pressable onPress={()=>router.back()}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.back}><Copy text={"ZURÜCK"}/></Text></Pressable></View><Eyebrow><Copy text={"LEISTUNGSVERLAUF"}/></Eyebrow><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.title}><Copy text={"ENTWICKLUNG"}/>{String.fromCharCode(10)}<Copy text={"AUF EINEN BLICK."}/></Text><Card><Eyebrow><Copy text={"LEISTUNGSWERT"}/></Eyebrow><Chart items={d.scores||[]}/></Card><Card><Eyebrow>TESTS</Eyebrow><SectionTitle><Copy text={"Messpunkte"}/></SectionTitle>{(d.tests||[]).slice().reverse().map((t:any)=><View style={s.row} key={t.id}><View style={{flex:1}}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.name}>{t.name}</Text><Text style={s.date}><LocalizedValue value={new Date(t.completedAt)} format="toLocaleDateString"/></Text></View><Text style={s.value}>{t.results?.[0]?.value??<Copy text="Keine Angabe"/>} {t.results?.[0]?.unit??""}</Text></View>)}</Card><Card><Eyebrow><Copy text={"KÖRPERWERTE"}/></Eyebrow>{(d.body||[]).slice().reverse().slice(0,20).map((x:any)=><View style={s.row} key={x.id}><Text style={s.date}><LocalizedValue value={new Date(x.date)} format="toLocaleDateString"/></Text><Text style={s.value}>{x.weightKg??<Copy text="Keine Angabe"/>} kg</Text></View>)}</Card></ScrollView></SafeAreaView>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:70,gap:12},top:{height:54,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},back:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginVertical:12},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18,marginTop:10},primary:{height:50,borderRadius:radius.md,backgroundColor:C.volt,alignItems:"center",justifyContent:"center",marginTop:14},primaryText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13,},row:{minHeight:58,flexDirection:"row",alignItems:"center",gap:10,borderBottomWidth:1,borderBottomColor:C.line},name:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},date:{color:C.dim,fontFamily:"Manrope",fontSize: 13},value:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,}}));
