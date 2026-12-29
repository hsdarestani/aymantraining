import DigitalTwinPanel from "../../components/DigitalTwinPanel";
import {createEvidence,filterEvidence,evidenceLabels,bodyFields,type EvidenceKind,type BodyEntry} from "../../lib/performance-evidence";
import {LocalizedTextInput} from "../../components/Locale";
import { themedStyles,getFieldStyles,useAppearance } from "../../theme";
import { useCallback,useEffect,useState } from "react";
import { Pressable,StyleSheet,Text,View,useWindowDimensions } from "react-native";
import { router,useFocusEffect,useLocalSearchParams } from "expo-router";
import Svg,{ Circle,Line,Path,Text as SvgText } from "react-native-svg";
import { FieldAction,FieldLink,FieldMast,FieldPage,FieldState,dateLabel,useFieldLocale } from "../../components/FieldKit";
import { Copy } from "../../components/Locale";
import { api,ApiError } from "../../lib/api";
import type { Dashboard } from "../../lib/field-data";

type Snapshot = {date: string; total: number; completeness?: number};
type Body = BodyEntry;
type Test = {id: string; name: string; completedAt: string | null; results: {metric:string;value: number; unit: string}[]};
type Award = {id: string; title: string; achievedAt: string};
type Milestones = {enabled: boolean; streak?: number; awards?: Award[]};
type Timeline = {scores: Snapshot[];tests:Test[];body:Body[];workouts?:{id:string;title:string;completedAt:string|null}[]};
type PersonalRecord = {exerciseId:string;exerciseName:string;value:number;unit:string;achievedAt:string};
const days = [30, 90, 365];
const dayMs = 86_400_000;
function Trace({points}: {points: Snapshot[]}) {
  const {C} = useAppearance();
  const width = 320, height = 120, inset = 9, axisLeft = 32;
  const first = Date.parse(points[0].date);
  const span = Math.max(1, Date.parse(points[points.length - 1].date) - first);
  const plot = points.map(p => ({
    x: points.length === 1 ? width - inset : axisLeft + ((Date.parse(p.date) - first) / span) * (width - inset - axisLeft),
    y: height - inset - (Math.min(100, Math.max(0, p.total)) / 100) * (height - inset * 2),
  }));
  const path = plot.map(({x, y}, index) => (index ? "L" : "M") + x + " " + y).join(" ");
  const last = plot[plot.length - 1];
  return <Svg viewBox="0 0 320 120" width="100%" height={120} preserveAspectRatio="none" accessible={false}>
    {[0, 25, 50, 75, 100].map(value => {
      const y = height - inset - (value / 100) * (height - inset * 2);
      return <Line key={value} x1={axisLeft} x2={width} y1={y} y2={y} stroke={C.line} strokeWidth={1}/>;
    })}
    {[0, 25, 50, 75, 100].map(value => {
      const y = height - inset - (value / 100) * (height - inset * 2);
      return <SvgText key={"score-" + value} x={axisLeft - 5} y={y + 4} textAnchor="end" fill={C.dim} fontSize={11}>{value}</SvgText>;
    })}
    {plot.length > 1 && <>
      <Path d={path + "L" + last.x + " " + (height - inset) + "H" + axisLeft + "Z"} fill={C.volt} fillOpacity={.12}/>
      <Path d={path} fill="none" stroke={C.volt} strokeWidth={2.5} strokeLinejoin="round"/>
    </>}
    <Circle cx={last.x} cy={last.y} r={4.5} fill={C.volt}/>
  </Svg>;
}

export default function Progress() {
  const appearance = useAppearance();
  const s = getStyles(appearance);
  const field = getFieldStyles(appearance);
  const locale = useFieldLocale();
  const {width} = useWindowDimensions();
  const compact = width < 380;
  const params=useLocalSearchParams<{section?:string}>();
  const [section,setSection]=useState<"twin"|"development"|"body">("twin");
  useEffect(()=>{if(params.section==="twin"||params.section==="development"||params.section==="body")setSection(params.section)},[params.section]);
  const [category,setCategory]=useState<EvidenceKind|"all">("all");
  const [limit,setLimit]=useState(12);
  const [ledgerTimeline,setLedgerTimeline]=useState<Timeline|null>(null);
  const [metricDraft,setMetricDraft]=useState<Record<string,string>>({});
  const [metricBusy,setMetricBusy]=useState(false),[metricStatus,setMetricStatus]=useState("");
  const [dash, setDash] = useState<Dashboard | null>(null);
  const [body, setBody] = useState<Body[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [milestones, setMilestones] = useState<Milestones | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[] | null>(null);
  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [timelineLocked, setTimelineLocked] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [period, setPeriod] = useState(90);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async (isActive: () => boolean = () => true) => {
    const [dashboard, measurements, results, awards, timeline, records] = await Promise.allSettled([
      api<Dashboard>("/api/mobile/dashboard"), api<{items: Body[]}>("/api/body-metrics"),
      api<{items: Test[]}>("/api/performance-tests"), api<Milestones>("/api/milestones"),
      api<Timeline>("/api/performance-timeline"), api<{records:PersonalRecord[]}>("/api/personal-records"),
    ]);
    if (!isActive()) return;
    if (dashboard.status === "fulfilled") { setDash(dashboard.value); setError(""); }
    else setError("Dein BD Score konnte nicht geladen werden.");
    if (measurements.status === "fulfilled") setBody(measurements.value.items);
    if (results.status === "fulfilled") setTests(results.value.items);
    if (awards.status === "fulfilled") setMilestones(awards.value);
    if (timeline.status === "fulfilled") {
      setSnapshots(timeline.value.scores);setLedgerTimeline(timeline.value);
      setTimelineLocked(false);
    } else if (timeline.reason instanceof ApiError && timeline.reason.status === 403) {
      setSnapshots(null);setLedgerTimeline(null);
      setTimelineLocked(true);
    } else {setSnapshots(null);setLedgerTimeline(null);setTimelineLocked(false);}
    if (records.status === "fulfilled") setRecords(records.value.records);
    setUnavailable([measurements, results, awards, records].some(result => result.status === "rejected") ||
      (timeline.status === "rejected" && !(timeline.reason instanceof ApiError && timeline.reason.status === 403)));
    setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => {
    let active = true;
    void load(() => active);
    return () => { active = false; };
  }, [load]));

  const profile=dash?.dailyProfile?.profile,score=profile?.value;
  const timeZone=dash?.dailyProfile?.timeZone??"Europe/Berlin";
  const today=dash?.dailyProfile?.date??new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const points=(snapshots??[]).filter(item=>Number.isFinite(item.total)&&item.completeness!==0&&item.date.slice(0,10)<=today&&Date.parse(item.date)>=Date.parse(today+"T00:00:00Z")-(period-1)*dayMs).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  const evidence=createEvidence({scores:snapshots??[],tests:ledgerTimeline?.tests??[],body,records,workouts:ledgerTimeline?.workouts??[],awards:milestones?.awards??[]});
  const visible=filterEvidence(evidence,category,period,today,timeZone);
  const choices=(Object.keys(evidenceLabels) as EvidenceKind[]).filter(k=>!timelineLocked||!["score","test","workout"].includes(k));
  async function saveMetric(){
    if(metricBusy)return;setMetricStatus("");
    const fields=Object.entries(metricDraft).filter(([,v])=>v.trim()!=="");
    if(!fields.length){setMetricStatus("Bitte mindestens einen Körperwert eintragen.");return;}
    const values=Object.fromEntries(fields.map(([k,v])=>[k,Number(v.trim().replace(",","."))]));
    if(Object.values(values).some(v=>!Number.isFinite(v)||v<=0)){setMetricStatus("Ungültige Körperdaten.");return;}
    setMetricBusy(true);
    try{await api("/api/body-metrics",{method:"POST",body:JSON.stringify(values)});setMetricDraft({});setMetricStatus("Gespeichert.");await load();}
    catch(e){setMetricStatus(e instanceof Error?e.message:"Speichern fehlgeschlagen.");}
    finally{setMetricBusy(false);}
  }
  return <FieldPage>
    <FieldMast section="PERFORMANCE"/>
    <View accessibilityRole="tablist" style={s.tabs}>{([["twin","Digital Twin"],["development","Entwicklung"],["body","Körper"]] as const).map(([key,label])=><Pressable key={key} accessibilityRole="tab" accessibilityState={{selected:section===key}} style={[s.tab,section===key&&s.periodOn]} onPress={()=>setSection(key)}><Text style={field.body}><Copy text={label}/></Text></Pressable>)}</View>
    <FieldState loading={loading} error={error} retry={() => void load()}/>
    {!loading && <>
      {section==="twin"&&dash&&(dash.scoreDetailsLocked?<View style={s.wall}><Text style={s.darkLabel}><Copy text="BD SCORE"/></Text><Text style={s.score}>{score==null?"—":Math.round(score)} <Text style={s.scale}>/ 100</Text></Text>{score!=null&&(profile?.completeness??0)<100&&<Text style={s.scoreNotice}><Copy text="Vorläufiger BD Score"/></Text>}{dash.planning?.targetScore!=null&&<Text style={field.body}><Copy text="Ziel"/> {dash.planning.targetScore} / 100</Text>}<FieldLink label="Zielwert und Zieldatum" onPress={()=>router.push("/performance-goals")}/><FieldLink label="Leistungsdetails mit PRO" onPress={()=>router.push("/membership")}/></View>:<DigitalTwinPanel/>)}
      {section==="development"&&dash && <View style={s.wall}>
        <View style={s.wallHeader}>
          <View style={s.scoreGroup}>
            <Text accessibilityRole="header" style={s.darkLabel}><Copy text="BD SCORE"/></Text>
            <View style={s.figure}>
              <Text style={[s.score, compact && s.scoreCompact]}>{score == null ? "—" : Math.round(score)}</Text>
              {score != null && <Text style={s.scale}>/ 100</Text>}
            </View>
          </View>
          <View style={[s.stamp, compact && s.stampCompact]}>
            <Text style={s.darkLabel}><Copy text="MESSSTAND"/></Text>
            <Text style={s.stampDate}>{profile?.recordedDate ? dateLabel(profile.recordedDate, locale, {day: "2-digit", month: "short"}) : "—"}</Text>
            {score != null && <Text style={s.darkSmall}>{profile?.completeness ?? 0}% <Copy text="erfasst"/></Text>}
            {score != null && (profile?.completeness ?? 0) < 100 && <Text style={s.scoreNotice}><Copy text="Vorläufiger BD Score"/></Text>}
          </View>
        </View>
        {<View accessibilityRole="tablist" style={s.periods}>
          {days.map(value => <Pressable key={value} onPress={() => {setPeriod(value);setLimit(12)}} accessibilityRole="tab"
            accessibilityState={{selected: value === period}} style={[s.period, value === period && s.periodOn]}>
            <Text style={[s.darkSmall, value === period && s.periodTextOn]}>{value} <Copy text="Tage"/></Text>
          </Pressable>)}
        </View>}
        {points.length > 1 ? <>
          <Trace points={points}/>
          <View style={s.axis}>
            <Text style={s.darkSmall}>{dateLabel(points[0].date, locale, {day: "numeric", month: "short"})}</Text>
            <Text style={s.darkSmall}>{dateLabel(points[points.length - 1].date, locale, {day: "numeric", month: "short"})}</Text>
          </View>
        </> : points.length === 1 ? <View style={s.singlePoint}>
          <View style={s.singleMarker}/>
          <View style={s.singleCopy}>
            <Text style={s.singleValue}>{Math.round(points[0].total)} / 100</Text>
            <Text style={s.darkSmall}><Copy text="Ein Messpunkt"/> · {dateLabel(points[0].date, locale, {day: "numeric", month: "short"})}</Text>
          </View>
        </View> : <View style={s.noPlot}>
          <Text style={s.darkSmall}><Copy text={timelineLocked ? "Der Score-Verlauf ist mit PRO verfügbar."
            : snapshots ? "Keine Messpunkte in diesem Zeitraum." : "Der Score-Verlauf ist gerade nicht verfügbar."}/></Text>
        </View>}
      </View>}
      {unavailable && <View style={s.partialNotice}>
        <Text style={field.sub}><Copy text="Einige Fortschrittsdaten sind derzeit noch nicht verfügbar."/></Text>
        <FieldLink label="Erneut laden" onPress={() => void load()}/>
      </View>}
      {section==="development"&&<View style={s.records}>
        <Text accessibilityRole="header" style={field.heading}><Copy text="Leistungsverlauf"/></Text>
        <View accessibilityRole="tablist" style={s.filters}>{(["all",...choices] as const).map(key=><Pressable key={key} accessibilityRole="tab" accessibilityState={{selected:category===key}} style={[s.filter,category===key&&s.periodOn]} onPress={()=>{setCategory(key);setLimit(12)}}><Text style={field.sub}><Copy text={key==="all"?"Alle Messungen":evidenceLabels[key]}/></Text></Pressable>)}</View>
        {!visible.length&&<Text style={field.sub}><Copy text="Keine Messpunkte in diesem Zeitraum."/></Text>}
        {visible.slice(0,limit).map(item=><View key={item.kind+item.id} style={s.record}>
          <View style={s.rail}><Text style={s.recordDate}>{dateLabel(item.date,locale,{day:"2-digit",month:"short"},item.dateOnly?"UTC":timeZone)}</Text></View>
          <View style={s.recordText}><Text style={field.type}><Copy text={evidenceLabels[item.kind]}/></Text><Text style={field.body}><Copy text={item.title}/></Text>
           {item.values.map((v,i)=><Text key={i} style={field.sub}>{v.label&&<Copy text={v.label}/>} {v.value.toLocaleString(locale)} <Copy text={v.unit}/></Text>)}
          </View>
        </View>)}
        {visible.length>limit&&<FieldLink label="Mehr anzeigen" onPress={()=>setLimit(n=>n+12)}/>}
        <FieldAction label="Zu den Leistungstests" onPress={()=>router.push("/tests")}/>{milestones?.enabled&&<FieldLink label="Alle Meilensteine" onPress={()=>router.push("/milestones")}/>}
        <FieldLink label="Wochenbericht" onPress={()=>router.push("/report")}/>
      </View>}
      {section==="body"&&<View style={s.records}>
        <Text accessibilityRole="header" style={field.heading}><Copy text="Körperprofil"/></Text>
        {bodyFields.map(([key,label,unit])=>{const item=body.find(m=>m[key]!=null);return <View key={key} style={s.record}><View style={s.recordText}><Text style={field.body}><Copy text={label}/></Text><Text style={field.sub}>{item?dateLabel(item.date,locale,{day:"numeric",month:"short",year:"numeric"},"UTC"):"—"}</Text></View><Text style={s.recordValue}>{item?item[key]?.toLocaleString(locale)+" "+unit:"—"}</Text></View>})}
        <Text style={field.heading}><Copy text="Maße eintragen"/></Text>
        {bodyFields.map(([key,label,unit])=><View key={key} style={{gap:4}}><Text style={field.sub}><Copy text={label}/> · {unit}</Text><LocalizedTextInput accessibilityLabel={label} value={metricDraft[key]??""} onChangeText={value=>setMetricDraft(old=>({...old,[key]:value}))} keyboardType="decimal-pad" style={s.metricInput}/></View>)}
        <FieldAction label={metricBusy?"Wird gespeichert …":"Speichern"} disabled={metricBusy} onPress={()=>void saveMetric()}/>{metricStatus&&<Text style={field.sub}><Copy text={metricStatus}/></Text>}
        <FieldAction label="Fortschrittsfotos" tone="quiet" onPress={()=>router.push("/progress-photos")}/>
        <FieldLink label="Leistungsverlauf öffnen" onPress={()=>{setSection("development");setCategory("measurement");setLimit(12)}}/>
      </View>}
    </>}
  </FieldPage>;
}

const getStyles = themedStyles((appearance) => {
  const {C, women} = appearance;
  const field = getFieldStyles(appearance);
  const {F} = appearance;
  return StyleSheet.create({
  tabs:{flexDirection:"row",marginHorizontal:20,borderBottomWidth:1,borderColor:F.line},
  tab:{flex:1,minHeight:44,justifyContent:"center",alignItems:"center",borderBottomWidth:2,borderColor:"transparent"},
  filters:{flexDirection:"row",flexWrap:"wrap",gap:6},
  filter:{borderWidth:1,borderColor:F.line,borderRadius:8,minHeight:44,paddingHorizontal:12,justifyContent:"center"},
  metricInput:{borderWidth:1,borderColor:F.line,borderRadius:10,minHeight:48,color:C.ink,paddingHorizontal:12,fontFamily:"Manrope",fontSize:16},
  wall: {margin:20,marginBottom:0,padding:18,borderRadius:20,backgroundColor:C.panel},
  wallHeader: {flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10},
  scoreGroup: {flex: 1, minWidth: 0},
  darkLabel: {...field.type, color: C.dim},
  figure: {flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 5},
  score: {color: C.ink, fontFamily: "Archivo", fontSize: 82, lineHeight: 86, letterSpacing: -4, fontVariant: ["tabular-nums"]},
  scoreCompact: {fontSize: 66, lineHeight: 71, letterSpacing: -3},
  scale: {color: C.dim, fontFamily: "ManropeSemiBold", fontSize: 17},
  stamp: {borderLeftWidth: 1, borderColor: women ? C.volt : "#A7AA9F", paddingLeft: 10, gap: 3, marginTop: 3, maxWidth: "48%", flexShrink: 1},
  stampCompact: {paddingLeft: 7},
  stampDate: {color: C.ink, fontFamily: "Archivo", fontSize: 18},
  darkSmall: {color: C.dim, fontFamily: "ManropeSemiBold", fontSize: 12},
  scoreNotice: {color: C.dim, fontFamily: "ManropeSemiBold", fontSize: 13, marginTop: 4},
  scoreExplainer: {color: C.dim, fontFamily: "Manrope", fontSize: 13, lineHeight: 19, marginTop: 10, marginBottom: 6},
  periods: {flexDirection: "row", marginTop: 5, marginBottom: 8, borderBottomWidth: 1, borderColor: women ? C.volt : "#B9BBB0"},
  period: {minHeight: 44, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 3, borderBottomWidth: 2, borderColor: "transparent"},
  periodOn: {borderColor: C.volt},
  periodTextOn: {color: C.ink},
  axis: {flexDirection: "row", justifyContent: "space-between", paddingTop: 4},
  noPlot: {minHeight: 54, justifyContent: "center", borderTopWidth: 1, borderColor: women ? C.volt : "#C6C7BA"},
  singlePoint: {minHeight: 72, flexDirection: "row", alignItems: "center", gap: 13, borderTopWidth: 1, borderColor: women ? C.volt : "#C6C7BA", paddingVertical: 12},
  singleMarker: {height: 13, width: 13, borderRadius: 7, backgroundColor: C.volt},
  singleCopy: {flex: 1, minWidth: 0, gap: 2},
  singleValue: {color: C.ink, fontFamily: "Archivo", fontSize: 20},
  partialNotice: {marginHorizontal: 20, marginTop: 16, paddingLeft: 11, borderLeftWidth: 2, borderColor: F.signal, gap: 2},
  records: {marginHorizontal: 20, marginTop: 25, gap: 5},
  recordsHead: {flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: 13, marginBottom: 10},
  prs: {marginHorizontal:20,marginTop:22,gap:8},
  prRow: {minHeight:54,borderTopWidth:1,borderColor:F.line,flexDirection:"row",alignItems:"center",gap:10,paddingVertical:8},
  prCopy: {flex:1,minWidth:0,gap:2},
  prValue: {color:F.signal,fontFamily:"ManropeSemiBold",fontSize:13,textAlign:"right",flexShrink:1},
  logLabel: {...field.type, color: F.signal, marginBottom: 4},
  streak: {alignItems: "flex-end", paddingBottom: 1},
  streakValue: {color: F.signal, fontFamily: "Archivo", fontSize: 25},
  record: {flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderColor: F.line, minHeight: 63, gap: 10, paddingVertical: 8},
  rail: {width: 63, flexDirection: "row", alignItems: "center", gap: 6},
  tick: {width: 4, height: 20, backgroundColor: "#6B7269"},
  award: {backgroundColor: F.signal},
  recordDate: {color: F.muted, fontFamily: "ManropeSemiBold", fontSize: 13, flexShrink: 1},
  recordText: {flex: 1, minWidth: 0, gap: 2},
  recordValue: {color: F.chalk, fontFamily: "Archivo", fontSize: 14, maxWidth: "28%", textAlign: "right", flexShrink: 1},
  recordLinks: {flexDirection: "row", flexWrap: "wrap", columnGap: 17},
  disciplines: {marginHorizontal: 20, borderTopWidth: 1, borderColor: F.line, paddingTop: 18, marginTop: 8, gap: 5},
  discipline: {flexDirection: "row", gap: 10, minHeight: 38, alignItems: "center"},
  testAction: {gap: 10, marginTop: 10, marginBottom: 8},
  disciplineLabel: {...field.body, flexBasis: "36%", flexShrink: 1, minWidth: 0},
  meter: {height: 3, flex: 1, backgroundColor: F.line},
  meterFill: {height: 3, backgroundColor: F.signal},
  disciplineValue: {...field.body, minWidth: 27, textAlign: "right", fontVariant: ["tabular-nums"]},
});
});
