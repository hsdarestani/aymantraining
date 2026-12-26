import { Row,Fold } from "../../components/Flow";
import { themedStyles,getFieldStyles,useAppearance } from "../../theme";
import { useCallback,useState } from "react";
import { Pressable,StyleSheet,Text,View,useWindowDimensions } from "react-native";
import { router,useFocusEffect } from "expo-router";
import { Check,Circle,LockKeyhole } from "lucide-react-native";
import { FieldAction,FieldLink,FieldMast,FieldPage,FieldState,dateLabel,useFieldLocale } from "../../components/FieldKit";
import { Copy } from "../../components/Locale";
import { api } from "../../lib/api";
import type { ChapterPreview,DayWorkout,JourneyOverview,LevelPreview } from "../../lib/field-data";
import { levelLabel } from "../../lib/field-data";
import { preloadCurrentPlanMedia } from "../../lib/media-cache";

type Workout = DayWorkout & {completedAt: string | null; exercises: unknown[]; rpe: number | null};
const levelCodes = ["READY", "AWAKE", "DIFFERENT", "BE_DIFFERENT", "TRULY_DIFFERENT"];
const levelNotes = [
  "Grundlagen und Trainingsroutine.", "Technik und Struktur.", "Gezielt an deinen Zielen arbeiten.",
  "Anspruchsvoller und strukturierter trainieren.", "Deine Leistung weiter verfeinern.",
];

function goToChapter(enrollmentId: string, chapterId: string) {
  router.push({pathname: "/journey", params: {enrollmentId, chapterId}});
}

function ChapterRow({chapter, enrollmentId}: {chapter: ChapterPreview; enrollmentId: string}) {
  const appearance = useAppearance();
  const {F} = appearance;
  const s = getStyles(appearance);
  const field = getFieldStyles(appearance);
  const Icon = chapter.finished ? Check : chapter.unlocked ? Circle : LockKeyhole;
  return <Pressable accessibilityRole="button" accessibilityState={{disabled: !chapter.unlocked}} disabled={!chapter.unlocked}
    onPress={() => goToChapter(enrollmentId, chapter.id)} style={({pressed}) => [s.chapter, pressed && s.pressed]}>
    <Icon size={17} color={chapter.unlocked ? F.signal : F.muted} strokeWidth={1.8}/>
    <View style={s.flex}>
      <Text style={s.chapterTitle}><Copy text={chapter.titleDe}/></Text>
      <Text style={field.sub}>
        {chapter.finished ? <Copy text="Abgeschlossen"/> : chapter.unlocked ? <>
          {chapter.mandatoryDone}/{chapter.mandatoryTotal} <Copy text="Pflichtinhalte"/>
        </> : <Copy text="Gesperrt"/>}
      </Text>
    </View>
  </Pressable>;
}

export default function Training() {
  const appearance = useAppearance();
  const s = getStyles(appearance);
  const field = getFieldStyles(appearance);
  const locale = useFieldLocale();
  const {width} = useWindowDimensions();
  const compact = width < 380;
  const [overview, setOverview] = useState<JourneyOverview | null>(null);
  const [workouts, setWorkouts] = useState<Workout[] | null>(null);
  const [selection, setSelection] = useState<string | null>(null);
  const [enrollmentSelection, setEnrollmentSelection] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [overviewError, setOverviewError] = useState("");
  const [workoutError, setWorkoutError] = useState("");
  const enabled = process.env.EXPO_PUBLIC_JOURNEY_OVERVIEW_ENABLED !== "false";
  const load = useCallback(async (isActive: () => boolean = () => true) => {
    const workoutsTask = api<{workouts: Workout[]}>("/api/workouts?history=1").then(value => {
      if (!isActive()) return;
      setWorkouts(value.workouts);
      setWorkoutError("");
      void preloadCurrentPlanMedia().catch(() => undefined);
    }).catch(() => { if (isActive()) setWorkoutError("Dein Trainingsplan konnte nicht geladen werden."); });
    const overviewTask = enabled ? api<JourneyOverview>("/api/journey/overview").then(value => {
      if (isActive()) { setOverview(value); setOverviewError(""); }
    }).catch(() => { if (isActive()) setOverviewError("Dein Trainingsweg ist gerade nicht verfügbar."); }) : Promise.resolve();
    await Promise.all([workoutsTask, overviewTask]);
    if (isActive()) setLoading(false);
  }, [enabled]);
  useFocusEffect(useCallback(() => {
    let active = true;
    void load(() => active);
    return () => { active = false; };
  }, [load]));

  const enrollments = overview?.enrollments ?? [];
  const enrollment = enrollments.find(item => item.id === enrollmentSelection) ?? enrollments[0];
  const nextLevel = enrollment?.levels.find(item => item.chapters.some(chapter => chapter.unlocked && !chapter.finished));
  const level = selection ?? nextLevel?.code ?? enrollment?.confirmedLevel ?? levelCodes[0];
  const nextChapter = nextLevel?.chapters.find(chapter => chapter.id === enrollment?.nextChapterId)
    ?? nextLevel?.chapters.find(chapter => chapter.unlocked && !chapter.finished);
  const currentLevel = enrollment?.confirmedLevel ?? nextLevel?.code;
  const available = (workouts ?? []).filter(workout => !workout.completedAt).reverse();
  const completed = (workouts ?? []).filter(workout => workout.completedAt);
  const nextWorkout = available[0];
  const testsEnabled = overview?.testsEnabled && process.env.EXPO_PUBLIC_JOURNEY_TESTS_ENABLED !== "false";
  const needsPlacement = enrollment?.state === "PENDING" && testsEnabled;
  const chapterReadyForTest = Boolean(testsEnabled && nextChapter?.testAvailable && nextChapter.mandatoryTotal != null &&
    nextChapter.mandatoryDone === nextChapter.mandatoryTotal);
  const title = needsPlacement ? "Deine Einstufung" : nextChapter?.titleDe ?? nextWorkout?.title ?? "Dein Trainingsweg";
  const weekTitle = title.match(/^(.*?)\s*[·•]\s*((?:Woche|Week)\s+\d+)$/i);
  const nextLabel = needsPlacement ? "Einstufungstest öffnen" : chapterReadyForTest ? "Kapiteltest öffnen" :
    nextChapter ? "Kapitel öffnen" : nextWorkout ? "Einheit öffnen" : "Trainingspläne ansehen";
  function openNext() {
    if (enrollment && (needsPlacement || chapterReadyForTest)) {
      router.push({pathname: "/journey-tests", params: {enrollmentId: enrollment.id, ...(!needsPlacement && nextChapter && {chapterId: nextChapter.id})}});
    } else if (nextChapter && enrollment) goToChapter(enrollment.id, nextChapter.id);
    else if (nextWorkout) router.push({pathname: "/workout/[id]", params: {id: nextWorkout.id}});
    else router.push("/plans");
  }
  function preview(code: string): LevelPreview | undefined {
    return enrollment?.levels.find(item => item.code === code);
  }
  return <FieldPage>
    <FieldMast section="TRAINING"/>
    <FieldState loading={loading} error={!overview && !workouts ? overviewError || workoutError : ""} retry={() => void load()}/>
    {!loading && (overview || workouts) && <>
      {(overviewError || workoutError) && (overview || workouts) && <View style={s.partialNotice}>
        <Text style={s.partialText}><Copy text={overviewError || workoutError}/></Text>
        <FieldLink label="Erneut laden" onPress={() => void load()}/>
      </View>}
      <View style={s.next}>
        <Text style={s.nextLabel}><Copy text="NÄCHSTER SCHRITT"/></Text>
        {weekTitle ? <View accessible accessibilityRole="header" accessibilityLabel={title} style={s.nextHeading}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[s.nextTitle, compact && s.nextTitleCompact]}><Copy text={weekTitle[1]}/></Text>
          <Text numberOfLines={1} style={s.nextWeek}>{weekTitle[2]}</Text>
        </View> : <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[s.nextTitle, compact && s.nextTitleCompact]}><Copy text={title}/></Text>}
        <FieldAction label={nextLabel} onPress={openNext} />
      </View>
      {enrollments.length > 1 && <View style={s.enrollment}>
        {enrollments.map(item => <Pressable key={item.id} accessibilityRole="button" accessibilityState={{selected: item.id === enrollment?.id}}
          onPress={() => { setEnrollmentSelection(item.id); setSelection(null); }} style={s.enrollmentChoice}>
          <Text style={[field.body, item.id === enrollment?.id && s.accent]}>{item.pathway}</Text>
        </Pressable>)}
      </View>}
      {enrollment && <View style={s.links}><Fold title="Trainingsweg" detail={enrollment.pathway + " · " + enrollment.completedChapters + " / " + enrollment.totalChapters}>
      <View style={s.track}>
        <View pointerEvents="none" style={s.lane}/>
        {levelCodes.map((code, index) => {
          const entry = preview(code);
          const selected = code === level;
          const unlocked = Boolean(entry?.chapters.some(chapter => chapter.unlocked));
          const state = entry?.earned ? "Erreicht" : code === currentLevel ? "Aktuell" : unlocked ? "Freigeschaltet" : "Ausstehend";
          return <View key={code}>
            <Pressable accessibilityRole="button" accessibilityState={{expanded: selected}} onPress={() => setSelection(selected ? "" : code)}
              testID={"level-" + code} style={({pressed}) => [s.level, pressed && s.pressed]}>
              <View style={[s.numberWrap, selected && s.selectedNumber]}>
                <Text style={[s.number, selected && s.selectedText]}>{String(index + 1).padStart(2, "0")}</Text>
              </View>
              <Text style={[s.levelName, compact && s.levelNameCompact, selected && s.accent]}>{levelLabel(code)}</Text>
              <Text style={[s.levelState, compact && s.levelStateCompact]}><Copy text={state}/></Text>
            </Pressable>
            {selected && <View style={s.expansion}>
              <Text style={field.sub}><Copy text={entry?.description || levelNotes[index]}/></Text>
              {entry?.chapters.map(chapter => <ChapterRow key={chapter.id} chapter={chapter} enrollmentId={enrollment.id}/>)}
              {testsEnabled && enrollment && (entry?.chapters.some(chapter => chapter.unlocked) || needsPlacement) &&
                <FieldLink label="Tests & Trainerfeedback" onPress={() => router.push({pathname: "/journey-tests", params: {enrollmentId: enrollment.id}})}/>}
            </View>}
          </View>;
        })}
      </View>
      </Fold></View>}
      {enabled && !enrollment && overview && <View style={s.links}>
        <Text style={field.sub}><Copy text={overview.intake ? "Dein Trainingsweg wird vorbereitet." : "Wähle dein Ziel, um deinen Trainingsweg zu beginnen."}/></Text>
        <FieldLink label={overview.legacy.transitionAvailable ? "Trainingsweg einrichten" : "Trainingsweg ansehen"} onPress={() => router.push("/journey")}/>
      </View>}
      <View style={s.links}>
        {available.filter(w => needsPlacement || nextChapter || w !== nextWorkout).map(workout => <Pressable key={workout.id} accessibilityRole="button"
          onPress={() => router.push({pathname: "/workout/[id]", params: {id: workout.id}})} style={s.workout}>
          <Text style={s.chapterTitle}><Copy text={workout.title}/></Text>
          <Text style={field.sub}>
            {workout.scheduledAt ? dateLabel(workout.scheduledAt, locale, {weekday: "short", day: "numeric", month: "short"}) : <Copy text="Ohne Termin"/>}
            {" · "}{workout.exercises.length} <Copy text="Übungen"/>
          </Text>
        </Pressable>)}
        {!enrollment && process.env.EXPO_PUBLIC_JOURNEY_TESTS_ENABLED !== "false" && enabled &&
          <Row title="Einstufung und Tests" onPress={()=>router.push("/journey-tests")}/>}
        <Row title="Trainingsverlauf" expanded={historyOpen} onPress={()=>setHistoryOpen(!historyOpen)}/>
        {historyOpen && completed.map(workout => <Pressable key={workout.id} accessibilityRole="button"
          onPress={() => router.push({pathname: "/workout/[id]", params: {id: workout.id}})} style={s.workout}>
          <Text style={s.chapterTitle}><Copy text={workout.title}/></Text>
          <Text style={field.sub}>{dateLabel(workout.completedAt!, locale, {day: "numeric", month: "long"})}</Text>
        </Pressable>)}
        {historyOpen && completed.length === 0 && <Text style={field.sub}><Copy text="Noch keine abgeschlossene Einheit."/></Text>}
        {(needsPlacement || nextChapter || nextWorkout) && <Row title="Trainingspläne" onPress={()=>router.push("/plans")}/>}
        <Row title="Übungsbibliothek" onPress={()=>router.push("/library")}/>
      </View>
    </>}
  </FieldPage>;
}

const getStyles = themedStyles((appearance) => {
  const {C, women} = appearance;
  const field = getFieldStyles(appearance);
  const {F} = appearance;
  return StyleSheet.create({
  intro: {paddingHorizontal: 20, paddingTop: 23, paddingBottom: 18, gap: 4},
  partialNotice: {marginHorizontal: 20, marginBottom: 14, borderLeftWidth: 2, borderColor: F.red, paddingLeft: 10, gap: 2},
  partialText: {...field.sub, color: F.muted},
  label: {...field.type, color: F.signal},
  title: {fontFamily: "Archivo", fontSize: 36, lineHeight: 40, letterSpacing: -1.5, color: F.chalk},
  next: {margin:20,marginBottom:0,backgroundColor:C.panel,borderRadius:20,padding:20,gap:14},
  nextLabel: {...field.type, color: F.signal},
  nextTitle: {fontFamily: "Archivo", fontSize: 26, lineHeight: 31, color: C.ink, flexShrink: 1},
  nextTitleCompact: {fontSize: 23, lineHeight: 27},
  nextHeading: {alignItems: "flex-start", gap: 3},
  nextWeek: {color: F.ink, fontFamily: "ManropeSemiBold", fontSize: 14, lineHeight: 20, backgroundColor: C.volt, paddingVertical: 3, paddingHorizontal: 8},
  enrollment: {paddingHorizontal: 20, marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 10},
  enrollmentChoice: {minHeight: 44, borderBottomWidth: 1, borderColor: F.line, justifyContent: "center"},
  track: {marginTop: 4, position: "relative"},
  lane: {position: "absolute", left: 23, top: 15, bottom: 22, width: 1, backgroundColor: women ? C.panel : "#555B49"},
  level: {minHeight: 52, flexDirection: "row", alignItems: "center", gap: 11, paddingVertical: 4},
  numberWrap: {width: 47, minHeight: 39, backgroundColor: F.bg, borderWidth: 1, borderColor: women ? C.line : "#424641",
    justifyContent: "center", alignItems: "center"},
  selectedNumber: {backgroundColor: F.chalk, borderColor: F.chalk},
  number: {fontFamily: "Archivo", fontSize: 21, color: F.muted, fontVariant: ["tabular-nums"]},
  selectedText: {color: F.ink},
  levelName: {fontFamily: "Archivo", fontSize: 17, color: F.chalk, flex: 1, minWidth: 0, letterSpacing: -.35},
  levelNameCompact: {fontSize: 15},
  levelState: {color: F.muted, fontFamily: "ManropeSemiBold", fontSize: 13, maxWidth: "33%", textAlign: "right", flexShrink: 1},
  levelStateCompact: {fontSize: 12, maxWidth: "28%"},
  accent: {color: F.signal},
  expansion: {marginLeft: 57, paddingTop: 4, paddingBottom: 11, gap: 6},
  chapter: {minHeight: 49, paddingVertical: 7, borderTopWidth: 1, borderColor: F.line, flexDirection: "row", alignItems: "center", gap: 9},
  chapterTitle: {color: F.chalk, fontFamily: "ManropeSemiBold", fontSize: 15},
  flex: {flex: 1},
  pressed: {opacity: .68},
  links: {marginHorizontal: 20, marginTop: 24, gap: 8},
  workout: {minHeight: 49, borderBottomWidth: 1, borderColor: F.line, justifyContent: "center", paddingVertical: 8},
  tools: {flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12},
});
});
