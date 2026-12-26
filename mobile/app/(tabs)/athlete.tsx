import { getFieldStyles,useAppearance } from "../../theme";
import { useCallback,useState } from "react";
import { Platform,Text,View } from "react-native";
import { router,useFocusEffect } from "expo-router";
import { Crosshair,Moon,Sunrise,Utensils,Watch,Settings,UserRound,Calendar,Users,Target } from "lucide-react-native";
import { FieldPage,FieldMast,FieldState,FieldLink,useFieldLocale } from "../../components/FieldKit";
import { Fold,Row } from "../../components/Flow";
import { Copy } from "../../components/Locale";
import { api } from "../../lib/api";
import { type Dashboard } from "../../lib/field-data";
import { signOut } from "../../lib/logout";

export default function Athlete() {
  const appearance = useAppearance();
  const field = getFieldStyles(appearance);
  const locale = useFieldLocale();
  const [dash, setDash] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async (isActive: () => boolean = () => true) => {
    try {
      const value = await api<Dashboard>("/api/mobile/dashboard");
      if (isActive()) { setDash(value); setError(""); }
    } catch {
      if (isActive()) setError("Dein Profil konnte nicht geladen werden.");
    } finally {
      if (isActive()) setLoading(false);
    }
  }, []);
  useFocusEffect(useCallback(() => {
    let active = true;
    void load(() => active);
    return () => { active = false; };
  }, [load]));

  const sleep = dash?.dailyProfile?.today.sleepHours;
  const protein = dash?.activity?.proteinG;
  const currentWearable = dash?.wearable;
  const metrics = [
    currentWearable?.steps == null ? null : currentWearable.steps.toLocaleString(locale) + (locale === "en-GB" ? " steps" : " Schritte"),
    currentWearable?.sleepMinutes == null ? null : (currentWearable.sleepMinutes / 60).toLocaleString(locale, {maximumFractionDigits: 1}) + " h",
  ].filter(Boolean).join(" · ");
  const routines = [
    {title: "BE AWAKE", detail: "Morgenroutine", href: "/awake", Icon: Sunrise},
    {title: "BE FUEL", detail: protein == null ? "Ernährung" : Math.round(protein) + " g Protein", href: "/fuel", Icon: Utensils},
    {title: "BE RESTED", detail: sleep == null ? "Schlaf & Regeneration" : sleep.toLocaleString(locale) + (locale === "en-GB" ? " h sleep" : " h Schlaf"), href: "/lifestyle", Icon: Moon},
    {title: "BE FOCUSED", detail: "2 Min. Atemübung", href: "/focus", Icon: Crosshair},
  ] as const;
  return <FieldPage>
    <FieldMast section="Profil"/>
    <FieldState loading={loading} error={error} retry={() => void load()}/>
    <View style={{padding:20,gap:14}}>
      {dash && <View>
        <Text accessibilityRole="header" style={field.heading}>{dash.user.name || <Copy text="Profil"/>}</Text>
        <Text style={field.sub}>{[dash.user.tier,dash.dailyProfile?.journey.confirmedLevel?.replaceAll("_"," ")].filter(Boolean).join(" · ")}</Text>
      </View>}
      <View>
        <Row icon={UserRound} title="Profil bearbeiten" onPress={()=>router.push("/profile")}/>
        <Row icon={Settings} title="Einstellungen" onPress={()=>router.push("/settings")}/>
        <Row icon={Target} title="Trainingskontext" onPress={()=>router.push("/context")}/>
        <Fold icon={Sunrise} title="Deine Routinen">
          {routines.map(({detail,href,Icon,title}) => <Row key={href} icon={Icon} title={detail} detail={title} onPress={()=>router.push(href)}/>)}
        </Fold>
        <Row icon={Watch} title="Gesundheitsdaten" detail={metrics || (Platform.OS==="ios"?"Apple Health":"Health Connect")} onPress={()=>router.push("/wearables")}/>
        <Row icon={Calendar} title="Termine & Videoanrufe" onPress={()=>router.push("/events")}/>
        <Fold icon={Users} title="Gemeinschaft">
          <Row title="Herausforderungen" onPress={()=>router.push("/community")}/>
          <Row title="Freunde einladen" onPress={()=>router.push("/referral")}/>
        </Fold>
        <FieldLink label="Abmelden" onPress={()=>void signOut().catch(()=>setError("Abmelden fehlgeschlagen. Bitte erneut versuchen."))}/>
      </View>
    </View>
  </FieldPage>;
}
