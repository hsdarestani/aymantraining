import { translate,useLocale } from "../lib/i18n/locale";
import { FieldState } from "../components/FieldKit";

import { Copy,LocalizedValue } from "../components/Locale";

import { useEffect,useMemo,useState } from "react";
import { ScrollView,StyleSheet,Text,View } from "react-native";
import Svg,{ Circle,Line,Path,Text as SvgText } from "react-native-svg";
import { Card,Eyebrow,SectionTitle } from "../components/Card";
import { api } from "../lib/api";
import { radius,themedStyles,useAppearance } from "../theme";

function Chart({items}:{items:any[]}){
 useLocale();
 const {C}=useAppearance();
 const w=320,h=170,p=30;
 const pts=useMemo(()=>items.map((x,i)=>({x:p+(w-p*2)*(items.length<=1?0:i/(items.length-1)),y:h-p-(h-p*2)*Math.max(0,Math.min(100,x.total))/100,total:x.total})),[items]);
 const path=pts.map((x,i)=>(i?"L":"M")+x.x+" "+x.y).join(" ");
 return <Svg width="100%" height={190} viewBox={`0 0 ${w} 190`}>
  {[0,25,50,75,100].map(v=>{const y=h-p-(h-p*2)*v/100;return <Line key={"g"+v} x1={p} x2={w-p} y1={y} y2={y} stroke={C.line} strokeWidth="1"/>})}
  {[0,25,50,75,100].map(v=>{const y=h-p-(h-p*2)*v/100;return <SvgText key={"axis"+v} x={p-6} y={y+4} textAnchor="end" fill={C.dim} fontSize={11}>{v}</SvgText>})}
  {path?<><Path d={path} fill="none" stroke={C.volt} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>{pts.map((x,i)=><Circle key={i} cx={x.x} cy={x.y} r="4" fill={C.volt}/>)}</>:null}
  <SvgText x={p} y={188} fill={C.dim} fontSize="11">{translate("ÄLTER")}</SvgText><SvgText x={w-p} y={188} fill={C.dim} fontSize="11" textAnchor="end">{translate("HEUTE")}</SvgText>
 </Svg>;
}
export default function Timeline(){
  const [loading,setLoading]=useState(true),[attempt,retry]=useState(0),[failed,setFailed]=useState(false);
  function fail(){setLoading(false);setFailed(true)}
  const appearance = useAppearance();
  const s = getStyles(appearance);
 const [d,setD]=useState<any>(null),[locked,setLocked]=useState(false);
 useEffect(()=>{api<any>("/api/performance-timeline").then(setD).then(()=>setLoading(false)).catch(e=>{if(e.status===403||String(e.message).includes("PRO")){setLocked(true);setLoading(false)}else fail()})},[attempt]);
 if(loading||failed)return <FieldState loading={loading} error={failed?"Daten konnten nicht geladen werden.":null} retry={()=>{setFailed(false);setLoading(true);retry(x=>x+1)}}/>;
 if(locked)return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}><Card><Eyebrow>PRO</Eyebrow><SectionTitle><Copy text={"Leistungsverlauf"}/></SectionTitle><Text style={s.copy}><Copy text={"PRO verbindet Leistungswert, Tests und Körperwerte zu einem Verlauf."}/></Text><Text style={s.copy}><Copy text="Diese Funktion ist mit deinem aktuellen Zugang nicht verfügbar."/></Text></Card></ScrollView></View>;
 if(!d)return <View style={s.safe}/>;
 return <View style={s.safe}><ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}><Card><Eyebrow><Copy text={"LEISTUNGSWERT"}/></Eyebrow><Chart items={d.scores||[]}/></Card><Card><Eyebrow>TESTS</Eyebrow><SectionTitle><Copy text={"Messpunkte"}/></SectionTitle>{(d.tests||[]).slice().reverse().map((t:any)=><View style={s.row} key={t.id}><View style={{flex:1}}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.name}>{t.name}</Text><Text style={s.date}><LocalizedValue value={new Date(t.completedAt)} format="toLocaleDateString"/></Text></View><Text style={s.value}>{t.results?.[0]?.value??<Copy text="Keine Angabe"/>} {t.results?.[0]?.unit??""}</Text></View>)}</Card><Card><Eyebrow><Copy text={"KÖRPERWERTE"}/></Eyebrow>{(d.body||[]).slice().reverse().slice(0,20).map((x:any)=><View style={s.row} key={x.id}><Text style={s.date}><LocalizedValue value={new Date(x.date)} format="toLocaleDateString"/></Text><Text style={s.value}>{x.weightKg??<Copy text="Keine Angabe"/>} kg</Text></View>)}</Card></ScrollView></View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},content:{padding:18,paddingBottom:28,gap:12},copy:{color:C.dim,fontFamily:"Manrope",fontSize: 13,lineHeight:18,marginTop:10},row:{minHeight:58,flexDirection:"row",alignItems:"center",gap:10,borderBottomWidth:1,borderBottomColor:C.line},name:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},date:{color:C.dim,fontFamily:"Manrope",fontSize: 13},value:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,}}));
