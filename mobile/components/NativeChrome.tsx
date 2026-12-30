import { Pressable,Text,View } from "react-native";
import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useAppearance } from "../theme";
import { translate,useLocale } from "../lib/i18n/locale";

export const titles: Record<string, string> = {
  awake: "Morgenroutine", barcode: "Barcode scannen", checkin: "Wochencheck",
  "coach-brief": "Coachbriefing", community: "Gemeinschaft", context: "Trainingskontext", "performance-goals": "Zielwert und Zieldatum", "daily-goals": "Tagesziele",
  cycle: "Privates Tagebuch", "different-ai": "Different AI", "digital-twin": "Digital Twin",
  events: "Termine", exercise: "Übung", focus: "Atemübung", fuel: "Ernährung",
  journey: "Trainingsweg", "journey-tests": "Einstufung und Tests", "journey-today": "Tagesplan",
  library: "Übungsbibliothek", lifestyle: "Schlaf und Erholung", membership: "Mitgliedschaft",
  milestones: "Meilensteine", "performance-timeline": "Leistungsverlauf", plans: "Trainingspläne",
  profile: "Profil bearbeiten", "progress-photo": "Foto aufnehmen", "progress-photos": "Fortschrittsfotos",
  referral: "Freunde einladen", report: "Wochenbericht", settings: "Einstellungen",
  "technique-video": "Technikvideo", tests: "Leistungstests", watch: "Sportuhr und Widgets",
  wearables: "Gesundheitsdaten", workout: "Training",
};

export default function NativeChrome({title}: {title: string}) {
  const {C} = useAppearance();
  useLocale();
  return <View style={{flexDirection: "row", alignItems: "center", paddingRight: 20, paddingLeft: 4,
    borderBottomColor: C.line, borderBottomWidth: 1, backgroundColor: C.bg, minHeight: 56}}>
    <Pressable accessibilityLabel={translate("Zurück")} accessibilityRole="button"
      onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}
      style={({pressed}) => ({width: 48, height: 48, justifyContent: "center", alignItems: "center", opacity: pressed ? .45 : 1})}>
      <ChevronLeft size={26} color={C.volt}/>
    </Pressable>
    <Text accessibilityRole="header" style={{flex: 1, color: C.ink, fontFamily: "Archivo", fontSize: 20, letterSpacing: -.5}}>
      {translate(title)}
    </Text>
  </View>;
}
