import { useCallback,useRef,useState } from "react";
import { Pressable,RefreshControl,StyleSheet,Text,View } from "react-native";
import { router,useFocusEffect } from "expo-router";
import { Activity,CalendarDays,Target,Radio,CheckCircle2,Footprints,HeartPulse } from "lucide-react-native";
import Animated from "react-native-reanimated";
import { Row,Fold,Meter,reveal } from "../../components/Flow";
import { FieldAction,FieldLink,FieldMast,FieldPage,FieldState,dateLabel,useFieldLocale } from "../../components/FieldKit";
import { Copy } from "../../components/Locale";
import MilestoneCelebration from "../../components/MilestoneCelebration";

import { applyDashboardAppearance,themedStyles,getFieldStyles,useAppearance } from "../../theme";
import RhythmHorizon from "../../components/RhythmHorizon";
import { api } from "../../lib/api";
import type { CoachBrief,Dashboard,JourneyOverview } from "../../lib/field-data";
import { levelLabel } from "../../lib/field-data";
import { registerPush } from "../../lib/push";
import { syncHomeWidget } from "../../lib/widget-sync";

const goalNames: Record<string, string> = {
  muscle_building: "Muskelaufbau", fat_loss: "Fettabbau", athleticism: "Athletik",
  football: "Fußball", calisthenics: "Calisthenics", health: "Gesundheit",
};

export default function Home() {
  const appearance = useAppearance();
  const {F} = appearance;
  const s = getStyles(appearance);
  const field = getFieldStyles(appearance);
  const locale = useFieldLocale();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [journey, setJourney] = useState<JourneyOverview | null>(null);
  const [brief, setBrief] = useState<CoachBrief | null>(null);
  const [selected, setSelected] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const lastSubscriptionSync = useRef(0);
  const load = useCallback(async (isActive: () => boolean = () => true) => {
    setError("");
    const pending = [
      process.env.EXPO_PUBLIC_JOURNEY_OVERVIEW_ENABLED !== "false"
        ? api<JourneyOverview>("/api/journey/overview").then(value => { if (isActive()) setJourney(value); })
        : Promise.resolve(),
      api<{item: CoachBrief | null}>("/api/coach-brief").then(value => { if (isActive()) setBrief(value.item); }),
    ];
    void Promise.allSettled(pending);
    try {
      const value = await api<Dashboard>("/api/mobile/dashboard");
      if (!isActive()) return;
      setDashboard(value);
      applyDashboardAppearance(value.dashboardPreference);
      void syncHomeWidget(value).catch(() => undefined);
      void registerPush().catch(() => undefined);
      if (Date.now() - lastSubscriptionSync.current > 15 * 60_000) {
        lastSubscriptionSync.current = Date.now();
        void api("/api/subscription/sync", {method: "POST", body: "{}"}).catch(() => { lastSubscriptionSync.current = 0; });
      }
    } catch {
      if (isActive()) setError("Dein Tagesplan konnte nicht geladen werden.");
    } finally {
      if (isActive()) setLoading(false);
    }
  }, []);
  useFocusEffect(useCallback(() => {
    let active = true;
    void load(() => active);
    return () => { active = false; };
  }, [load]));
  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const today = dashboard?.dailyProfile;
  const score = today?.profile?.value;
  const days = dashboard?.weekStrip ?? dashboard?.dayStrip ?? [];
  const chosen = days.find(day => day.offset === selected);
  const workouts = chosen?.workouts ?? [];
  const next = workouts.find(workout => !workout.completed&&workout.startedAt) ?? workouts.find(workout => !workout.completed) ?? workouts[0];

  const name = dashboard?.user.name?.trim().split(/\s+/)[0];
  const level = today?.journey.confirmedLevel;
  const goals = journey?.intake?.goals ?? journey?.legacy.activeGoals ?? dashboard?.goals ?? dashboard?.womenGoals ?? [];
  const goalLabels = goals.map(goal => journey?.goals.find(item => item.slug === goal)?.label ?? goalNames[goal] ?? goal);
  const priority = dashboard?.recommendations?.find(item => item.severity !== "locked");
  const check = () => router.push({pathname: "/focus", params: {check:"1"}});
  const workout = (id: string) => router.push({pathname: "/workout/[id]", params: {id}});
  const matchToday = Boolean(selected===0&&today?.date&&dashboard?.planning?.nextMatchDate===today.date);
  const action = next ? next.completed || selected !== 0 ? "Einheit ansehen" : next.startedAt ? "Training fortsetzen" : "Einheit starten"
    : matchToday ? "Vorbereitung öffnen" : selected===0 ? "Recovery öffnen" : "Trainingsplan öffnen";
  const plan = today?.plan;
  const dailyGoalsCompleted=Number(Boolean(today?.today.hasCheckIn))+Number(dashboard?.activity?.steps!=null&&dashboard.activity.steps>=dashboard.activity.stepTarget)+Number(Boolean(dashboard?.activity?.activeRecoveryCompleted));
  const info = [today?.today.energy != null && today.today.energy + " / 10",
    today?.today.sleepHours != null && today.today.sleepHours.toLocaleString(locale) + " h"].filter(Boolean).join(" · ");
  const women = dashboard?.dashboardPreference?.enabled && dashboard.dashboardPreference.mode === "WOMEN";
  return <FieldPage refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={F.signal}/>}>
    <MilestoneCelebration/>
    <FieldMast section="HEUTE"/>
    <FieldState loading={loading} error={error} retry={() => void load()}/>
    {dashboard && <View style={s.page}>
      <Text style={s.hello}><Copy text="Hi,"/> {name || <Copy text="willkommen"/>}</Text>
      <RhythmHorizon days={days} selected={selected} onSelect={setSelected}/>
      {selected === 0 && <Pressable accessibilityRole="button" style={s.scoreBar} onPress={() => router.navigate("/(tabs)/progress")}>
        <Text style={field.type}><Copy text="BD SCORE"/></Text>
        <Text style={s.signal}>{score == null ? "—" : Math.round(score) + " / 100"}</Text>
        {dashboard.planning?.targetScore!=null&&<Text style={field.sub}><Copy text="Ziel"/> {dashboard.planning.targetScore} / 100</Text>}
        {score != null && (today?.profile?.completeness ?? 0) < 100 &&
          <Text style={field.sub}><Copy text="Vorläufiger BD Score"/></Text>}
      </Pressable>}
      <Animated.View entering={reveal} key={selected} style={s.session} accessibilityLiveRegion="polite">
        <Text style={s.signal}><Copy text={next?.completed ? "Abgeschlossen" : next ? "Training" : matchToday ? "Spieltag" : "Ruhetag"}/>
          {next?.scheduledAt ? "   " + dateLabel(next.scheduledAt,locale,{hour:"2-digit",minute:"2-digit"},today?.timeZone) : ""}
        </Text>
        <Text accessibilityRole="header" style={s.sessionName}><Copy text={next?.title ?? (matchToday ? "Wettkampfvorbereitung" : selected===0 ? "Heute steht Regeneration an" : "Keine Einheit geplant")}/></Text>
        {!next && selected === 0 && dashboard.nextWorkout?.scheduledAt &&
          <Text style={field.sub}><Copy text="Nächster Termin"/> · {dateLabel(dashboard.nextWorkout.scheduledAt,locale,{weekday:"short",day:"numeric",month:"short"},today?.timeZone)}</Text>}
        {selected === 0 && !!plan?.scheduled && <>
          <Text style={field.sub}><Copy text={`Training ${plan.completed} von ${plan.scheduled}`}/></Text>
          <Meter label="Training" value={plan.completed} total={plan.scheduled}/>
        </>}
        <FieldAction label={action} onPress={() => next ? workout(next.id) : matchToday || selected!==0 ? router.navigate("/(tabs)/training") : router.navigate("/(tabs)/recovery")}/>
      </Animated.View>
      {selected === 0 && <View style={s.dailyGoals}>
        <Text style={field.type}><Copy text="TAGESZIELE"/></Text>
        <Text style={s.goalHeading}><Copy text="Was heute noch zählt"/> · {dailyGoalsCompleted} / 3</Text><FieldLink label="Tagesziele bearbeiten" onPress={()=>router.push("/daily-goals")}/>
        <Row icon={today?.today.hasCheckIn ? CheckCircle2 : Activity} title="Tagescheck" detail={today?.today.hasCheckIn ? ["Erfasst",info].filter(Boolean).join(" · ") : "Noch offen"} onPress={check}/>
        <Row icon={(dashboard.activity?.steps ?? 0) >= (dashboard.activity?.stepTarget ?? 10000) ? CheckCircle2 : Footprints} title="Bewegungsziel" detail={dashboard.activity?.steps == null ? "Keine Messung verfügbar" : dashboard.activity.steps.toLocaleString(locale) + " / " + (dashboard.activity.stepTarget ?? 10000).toLocaleString(locale) + " Schritte"} onPress={() => router.navigate("/(tabs)/recovery")}/>
        <Row icon={dashboard.activity?.activeRecoveryCompleted?CheckCircle2:HeartPulse} title="Aktive Regeneration" detail={dashboard.activity?.activeRecoveryCompleted?"Erfasst":"Noch offen"} onPress={() => router.navigate("/(tabs)/recovery")}/>
      </View>}
      {workouts.filter(w => w.id !== next?.id).map(w => <Row key={w.id} title={w.title} detail={w.completed ? "Abgeschlossen" : undefined} onPress={() => workout(w.id)}/>)}
      <View>
        {women && dashboard.cycleJournalEnabled && <Row icon={CalendarDays} title="Privater Zykluskalender" onPress={() => router.push("/cycle")}/>}
        {selected === 0 && (brief || priority || (women && dashboard.womenTraining?.guidance)) &&
          <Fold title={brief?.title || priority?.title || "Trainerhinweise"} icon={Radio} initial={priority?.severity === "critical"}>
            {!!brief?.body && <Text style={field.body}>{brief.body}</Text>}
            {priority && <Text style={field.body}><Copy text={priority.action}/></Text>}
            {women && !!dashboard.womenTraining?.guidance && <Text style={field.body}><Copy text={dashboard.womenTraining.guidance}/></Text>}
            <FieldLink label="Coach öffnen" onPress={() => router.navigate("/(tabs)/coach")}/>
          </Fold>}
        <Row icon={Target} title={goalLabels.length ? "Dein Trainingsweg" : "Ziel festlegen"}
          detail={[...goalLabels, level && levelLabel(level)].filter(Boolean).join(" · ")}
          onPress={() => router.push(journey ? "/journey" : "/performance-goals")}/>
      </View>
    </View>}
  </FieldPage>;
}

const getStyles = themedStyles(({C}) => StyleSheet.create({
  page: {paddingHorizontal:20,paddingTop:20,gap:16},
  hello: {fontFamily:"Archivo",fontSize:31,letterSpacing:-1,color:C.ink},
  scoreBar: {flexDirection:"row",alignItems:"center",flexWrap:"wrap",gap:10,minHeight:48,paddingHorizontal:14,paddingVertical:10,backgroundColor:C.panel,borderRadius:16},
  session: {backgroundColor:C.panel,borderRadius:20,padding:20,gap:14},
  signal: {fontFamily:"ManropeSemiBold",fontSize:15,color:C.volt},
  sessionName: {fontFamily:"Archivo",fontSize:32,letterSpacing:-1,color:C.ink},
  dailyGoals:{backgroundColor:C.panel,borderRadius:18,padding:16,gap:3},
  goalHeading:{fontFamily:"Archivo",fontSize:22,color:C.ink,marginBottom:2},
}));
