import {themedStyles, getFieldStyles, useAppearance} from "../theme";
import {router} from "expo-router";
import {StyleSheet, Text, View} from "react-native";
import {Activity, CalendarDays, Target} from "lucide-react-native";
import {FieldAction, FieldLink, dateLabel, useFieldLocale} from "./FieldKit";
import {Copy} from "./Locale";
import RhythmHorizon from "./RhythmHorizon";
import type {Dashboard} from "../lib/field-data";

type Offset = -1 | 0 | 1;

export default function WomenDashboard({dashboard, goals, selected, onSelect, title, action, openWorkout, coach}: {
  dashboard: Dashboard;
  goals: string[];
  selected: Offset;
  onSelect: (offset: Offset) => void;
  title: string;
  action: string;
  openWorkout: () => void;
  coach: {title: string; body: string} | null;
}) {
  const appearance = useAppearance();
  const {F} = appearance;
  const s = getStyles(appearance);
  const field = getFieldStyles(appearance);
  const locale = useFieldLocale();
  const daily = dashboard.dailyProfile;
  const energy = daily?.today.energy;
  const sleep = daily?.today.sleepHours;
  const journalEnergy = dashboard.womenTraining?.journalEnergy;
  const plan = daily?.plan;
  const name = dashboard.user.name?.trim().split(/\s+/)[0];
  const level = daily?.journey.confirmedLevel?.replaceAll("_", " ");
  return <View style={s.page}>
    <View style={s.header}>
      {daily?.date && <Text style={field.type}>{dateLabel(daily.date, locale, {weekday: "long", day: "numeric", month: "long"})}</Text>}
      <Text accessibilityRole="header" style={s.title}><Copy text="Dein Rhythmus"/></Text>
      {!!name && <Text style={field.body}><Copy text="Hi,"/> {name}</Text>}
    </View>

    <View style={s.card}>
      <View style={s.row}><Activity size={21} color={F.signal}/><Text accessibilityRole="header" style={s.heading}><Copy text="Deine Tagesform"/></Text></View>
      <View style={s.metrics}>
        <View style={s.metric}><Text style={field.sub}><Copy text="Energie"/></Text><Text style={s.value}>{energy == null ? <Copy text="Keine Angabe"/> : energy + " / 10"}</Text></View>
        <View style={s.metric}><Text style={field.sub}><Copy text="Schlaf"/></Text><Text style={s.value}>{sleep == null ? <Copy text="Keine Angabe"/> : new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(sleep) + " h"}</Text></View>
      </View>
      <FieldLink label="Tagescheck öffnen" onPress={() => router.push("/lifestyle")}/>
    </View>

    <View style={s.card}>
      <View style={s.row}><CalendarDays size={21} color={F.signal}/><Text accessibilityRole="header" style={s.heading}><Copy text="Dein Training"/></Text></View>
      <RhythmHorizon days={dashboard.dayStrip ?? []} selected={selected} onSelect={onSelect}/>
      <Text style={s.workout}><Copy text={title}/></Text>
      {selected === 0 && plan && plan.scheduled > 0 &&
        <Text style={field.sub}><Copy text={`Training ${plan.completed} von ${plan.scheduled}`}/></Text>}
      {selected === 0 && dashboard.womenTraining?.guidance &&
        <Text accessibilityLiveRegion="polite" style={field.body}><Copy text={dashboard.womenTraining.guidance}/></Text>}
      <FieldAction label={action} onPress={openWorkout}/>
    </View>

    {dashboard.cycleJournalEnabled && <View style={s.card}>
      <Text accessibilityRole="header" style={s.heading}><Copy text="Privater Zykluskalender"/></Text>
      {dashboard.cycle && <Text style={field.body}><Copy text="Geschätzter Zyklustag"/> {dashboard.cycle.day}</Text>}
      {journalEnergy != null && <Text style={field.sub}><Copy text="Energie im Zyklusjournal"/> · {journalEnergy} / 10</Text>}
      <FieldLink label="Zykluskalender öffnen" onPress={() => router.push("/cycle")}/>
    </View>}

    {coach && <View style={s.card}>
      <Text accessibilityRole="header" style={s.heading}><Copy text="Dein Coach"/></Text>
      <Text style={field.body}><Copy text={coach.title}/></Text>
      <Text style={field.sub}><Copy text={coach.body}/></Text>
      <FieldLink label="Coach öffnen" onPress={() => router.push("/(tabs)/coach")}/>
    </View>}
    <View style={s.card}>
      <View style={s.row}><Target size={21} color={F.signal}/><Text accessibilityRole="header" style={s.heading}><Copy text="Deine Ziele"/></Text></View>
      {goals.length ? <View style={s.metrics}>{goals.map((goal, index) =>
        <View style={s.metric} key={goal + index}><Text style={field.body}><Copy text={goal}/></Text></View>)}</View>
        : <FieldLink label="Ziel festlegen" onPress={() => router.push("/settings")}/>}
      <Text style={field.sub}><Copy text="Bestätigte Stufe"/> · <Copy text={level || "Einstufung offen"}/></Text>
      {!level && <FieldLink label="Einstufung starten" onPress={() => router.push(process.env.EXPO_PUBLIC_JOURNEY_TESTS_ENABLED === "false" ? "/(tabs)/training" : "/journey-tests")}/>}
      <FieldLink label="Fortschritt ansehen" onPress={() => router.push("/(tabs)/progress")}/>
    </View>
    <FieldLink label="BE FOCUSED" onPress={() => router.push("/focus")}/>
  </View>;
}

const getStyles = themedStyles((appearance) => {
  const field = getFieldStyles(appearance);
  const {F} = appearance;
  return StyleSheet.create({
  page: {paddingHorizontal: 20, paddingTop: 24, gap: 14},
  header: {gap: 6, paddingBottom: 8},
  title: {fontFamily: "Archivo", color: F.chalk, fontSize: 43, letterSpacing: -1.5},
  card: {backgroundColor: F.surface, borderRadius: 22, borderWidth: 1, borderColor: F.line, padding: 18, gap: 10},
  row: {flexDirection: "row", alignItems: "center", gap: 9},
  heading: {...field.heading, fontSize: 23, flexShrink: 1},
  metrics: {flexDirection: "row", flexWrap: "wrap", gap: 8},
  metric: {paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: F.bg, minWidth: 92, flexShrink: 1},
  value: {color: F.chalk, fontFamily: "Archivo", fontSize: 23, marginTop: 2},
  workout: {...field.heading, fontSize: 25},
});
});
