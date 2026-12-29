import { Row,Fold } from "../../components/Flow";
import { themedStyles,getFieldStyles,useAppearance } from "../../theme";
import { useCallback,useState } from "react";
import { Pressable,StyleSheet,Text,View,useWindowDimensions } from "react-native";
import { router,useFocusEffect } from "expo-router";
import Svg,{ Circle,Line,Path,Text as SvgText } from "react-native-svg";
import { FieldAction,FieldLink,FieldMast,FieldPage,FieldState,dateLabel,useFieldLocale } from "../../components/FieldKit";
import { Copy } from "../../components/Locale";
import { api,ApiError } from "../../lib/api";
import type { Dashboard } from "../../lib/field-data";

type Snapshot = {date: string; total: number; completeness?: number};
type Body = {id: string; date: string; weightKg: number | null};
type Test = {id: string; name: string; completedAt: string | null; results: {value: number; unit: string}[]};
type Award = {id: string; title: string; achievedAt: string};
type Milestones = {enabled: boolean; streak?: number; awards?: Award[]};
type Timeline = {scores: Snapshot[]};
type PersonalRecord = {exerciseId:string;exerciseName:string;value:number;unit:string;achievedAt:string};
const days = [30, 90, 365];
const dayMs = 86_400_000;
const sections = [
  ["Kraft", "strength"], ["Ausdauer", "endurance"], ["Athletik", "athleticism"], ["Beweglichkeit", "mobility"],
  ["Regeneration", "recovery"], ["Ernährung", "fuel"], ["Konstanz", "consistency"],
] as const;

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
      setSnapshots(timeline.value.scores);
      setTimelineLocked(false);
    } else if (timeline.reason instanceof ApiError && timeline.reason.status === 403) {
      setSnapshots(null);
      setTimelineLocked(true);
    }
    if (records.status === "fulfilled") setRecords(records.value.records);
    setUnavailable([measurements, results, awards].some(result => result.status === "rejected") ||
      (timeline.status === "rejected" && !(timeline.reason instanceof ApiError && timeline.reason.status === 403)));
    setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => {
    let active = true;
    void load(() => active);
    return () => { active = false; };
  }, [load]));

  const [all,setAll] = useState(false);
  const profile = dash?.dailyProfile?.profile;
  const score = profile?.value;
  const points = (snapshots ?? []).filter(item => Number.isFinite(item.total) && item.completeness !== 0 &&
    Date.parse(item.date) >= Date.now() - period * dayMs).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  const measurement = body.find(item => item.weightKg != null);
  const log = [
    ...(milestones?.awards ?? []).map(item => ({id: item.id, title: item.title, date: item.achievedAt, type: "MEILENSTEIN", value: ""})),
    ...tests.flatMap(item => item.completedAt ? [{id: item.id, title: item.name, date: item.completedAt, type: "LEISTUNGSTEST",
      value: item.results[0] ? item.results[0].value.toLocaleString(locale) + " " + item.results[0].unit : ""}] : []),
    ...(measurement ? [{id: measurement.id, title: "Körpergewicht", date: measurement.date, type: "MESSUNG",
      value: measurement.weightKg!.toLocaleString(locale) + " kg"}] : []),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 8);
  return <FieldPage>
    <FieldMast section="PERFORMANCE"/><FieldLink label="Zielwert und Zieldatum" onPress={()=>router.push("/performance-goals")}/>
    <FieldState loading={loading} error={error} retry={() => void load()}/>
    {!loading && <>
      {dash && <View style={s.wall}>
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
        {snapshots && <View accessibilityRole="tablist" style={s.periods}>
          {days.map(value => <Pressable key={value} onPress={() => setPeriod(value)} accessibilityRole="tab"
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
      <View style={s.records}>
        <View style={s.recordsHead}>
          <View style={s.scoreGroup}>
            <Text accessibilityRole="header" style={field.heading}><Copy text="Verlauf"/></Text>
          </View>
          {milestones?.enabled && <View style={s.streak}>
            <Text style={s.streakValue}>{milestones.streak ?? 0}</Text>
            <Text style={field.sub}><Copy text="Tage in Folge"/></Text>
          </View>}
        </View>
        {log.length === 0 && !unavailable && <Text style={field.sub}><Copy text="Deine ersten Messungen und Meilensteine erscheinen hier."/></Text>}
        {log.slice(0,all ? log.length : 3).map(item => <View key={item.type + item.id} style={s.record}>
          <View style={s.rail}>
            <View style={[s.tick, item.type === "MEILENSTEIN" && s.award]}/>
            <Text style={s.recordDate}>{dateLabel(item.date, locale, {day: "2-digit", month: "short"})}</Text>
          </View>
          <View style={s.recordText}>
            <Text style={field.type}><Copy text={item.type}/></Text>
            <Text style={field.body}><Copy text={item.title}/></Text>
          </View>
          {item.value ? <Text style={s.recordValue}>{item.value}</Text> : null}
        </View>)}
        {log.length>3 && <FieldLink label={all?"Weniger":"Mehr anzeigen"} onPress={()=>setAll(!all)}/>}
        <View style={s.recordLinks}>
          {milestones?.enabled && <FieldLink label="Alle Meilensteine" onPress={() => router.push("/milestones")}/>}
          <FieldLink label="Leistungstests" onPress={() => router.push("/tests")}/>
        </View>
      </View>
      <View style={s.prs}>
        <Text accessibilityRole="header" style={field.heading}><Copy text="Persönliche Rekorde"/></Text>
        {records.length ? records.slice(0,5).map(record => <View key={record.exerciseId} style={s.prRow}>
          <View style={s.prCopy}><Text style={field.body}><Copy text={record.exerciseName}/></Text><Text style={field.sub}>{dateLabel(record.achievedAt, locale, {day:"2-digit",month:"short"})}</Text></View>
          <Text style={s.prValue}>{record.value.toLocaleString(locale)} {record.unit}</Text>
        </View>) : <Text style={field.sub}><Copy text="Rekorde erscheinen nach abgeschlossenen Einheiten mit erfassten Sätzen."/></Text>}
      </View>
      <View style={s.disciplines}>
        <Fold title="Leistungsprofil">
          <Text style={field.sub}><Copy text="Der BD Score fasst deine erfassten Leistungs-, Regenerations- und Routinedaten zusammen. Fehlende Messwerte können das Ergebnis verändern."/></Text>
        {dash?.scoreDetailsLocked ? <Text style={field.sub}><Copy text="Einzelwerte sind mit PRO verfügbar."/></Text>
          : sections.map(([label, key]) => {
            const value = dash?.pillarPreview?.[key];
            return <View key={key} style={s.discipline}>
              <Text style={s.disciplineLabel}><Copy text={label}/></Text>
              <View style={s.meter}>{value != null && <View style={[s.meterFill, {width: Math.max(0, Math.min(value, 100)) + "%" as `${number}%`}]}/>}</View>
              <Text style={s.disciplineValue}>{value == null ? "—" : Math.round(value)}</Text>
            </View>;
          })}
        {!dash?.scoreDetailsLocked && sections.some(([, key]) => dash?.pillarPreview?.[key] == null) &&
          <View style={s.testAction}>
            <Text style={field.sub}><Copy text="Noch nicht alle Leistungswerte erfasst. Starte einen Test, um dein Profil zu vervollständigen."/></Text>
            <FieldAction label="Test starten" onPress={() => router.push(tests.some(test => !test.completedAt) ? "/tests" : process.env.EXPO_PUBLIC_JOURNEY_TESTS_ENABLED === "false" ? "/(tabs)/training" : "/journey-tests")}/>
          </View>}
        </Fold>
        <Row title={"Digital Twin"} onPress={()=>router.push("/digital-twin")}/>
        {!timelineLocked && <FieldLink label="Leistungsverlauf öffnen" onPress={() => router.push("/performance-timeline")}/>}
        <FieldLink label="Fortschrittsfotos" onPress={() => router.push("/progress-photos")}/>
        <FieldLink label="Wochenbericht" onPress={() => router.push("/report")}/>
      </View>
    </>}
  </FieldPage>;
}

const getStyles = themedStyles((appearance) => {
  const {C, women} = appearance;
  const field = getFieldStyles(appearance);
  const {F} = appearance;
  return StyleSheet.create({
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
