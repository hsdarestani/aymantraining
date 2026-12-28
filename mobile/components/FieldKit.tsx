import { themedStyles,useAppearance,getFieldStyles } from "../theme";
import type { ReactNode,Ref } from "react";
import { ActivityIndicator,Platform,Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import type { RefreshControlProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg,{ Path } from "react-native-svg";
import { Copy,LanguagePicker } from "./Locale";
import { reveal } from "./Flow";
import Animated from "react-native-reanimated";
import { router,useSegments } from "expo-router";
import { useLocale } from "../lib/i18n/locale";
import { UserRound } from "lucide-react-native";

export function FieldPage({children, scroll = true, scrollRef, refreshControl}: {
  children: ReactNode;
  scroll?: boolean;
  scrollRef?: Ref<ScrollView>;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}) {
  const appearance = useAppearance();
  const styles = getStyles(appearance);
  const segments = useSegments();
  const inner = segments.length > 0 && segments[0] !== "(tabs)";
  return (
    <SafeAreaView edges={inner ? ["left","right"] : ["top","left","right"]} style={styles.safe}>
      {scroll ? (
        <ScrollView ref={scrollRef} contentContainerStyle={styles.scroll} refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
          <View style={styles.width}>{children}</View>
        </ScrollView>
      ) : <View style={[styles.width, styles.fill]}>{children}</View>}
    </SafeAreaView>
  );
}

export function FieldMast({section, language = false}: {section: string; language?: boolean}) {
  const appearance = useAppearance();
  const {F} = appearance;
  const styles = getStyles(appearance);
  const field = getFieldStyles(appearance);
  return (
    <View style={styles.mast}>
      <View style={styles.brand}>
        <Svg width={23} height={21} viewBox="0 0 23 21" accessible={false}>
          <Path d="M0 20L7 1H11L4 20ZM6 20L13 1H17L10 20ZM12 20L19 1H23L16 20Z" fill={F.signal}/>
        </Svg>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={styles.wordmark}>BE DIFFERENT</Text>
      </View>
      <View style={styles.mastEnd}>
        {language ? <LanguagePicker inline/> : <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[field.type, styles.mastSection]}><Copy text={section}/></Text>}
        <Pressable accessibilityRole="button" accessibilityLabel="Profil öffnen" onPress={()=>router.push("/profile")} style={styles.profileIcon}>
          <UserRound size={19} color={F.signal} strokeWidth={1.8}/>
        </Pressable>
      </View>
    </View>
  );
}

export function FieldAction({label, onPress, tone = "signal", disabled = false, testID}: {
  label: string; onPress: () => void; tone?: "signal" | "quiet" | "ink"; disabled?: boolean; testID?: string;
}) {
  const appearance = useAppearance();
  const styles = getStyles(appearance);
  const quiet = tone === "quiet";
  return (
    <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} testID={testID}
      android_ripple={{color: quiet || tone === "ink" ? "#FFFFFF24" : "#00000022"}}
      style={({pressed}) => [styles.action, quiet && styles.quiet, tone === "ink" && styles.ink, (pressed || disabled) && styles.pressed]}>
      <Text style={[styles.actionText, tone !== "signal" && styles.lightText]}><Copy text={label}/></Text>
    </Pressable>
  );
}

export function FieldState({loading, error, retry}: {loading?: boolean; error?: string | null; retry?: () => void}) {
  const appearance = useAppearance();
  const {F} = appearance;
  const styles = getStyles(appearance);
  const field = getFieldStyles(appearance);
  if (loading) return <Animated.View entering={reveal} style={styles.state}><ActivityIndicator color={F.signal}/></Animated.View>;
  if (!error) return null;
  return (
    <View style={styles.error}>
      <Text accessibilityRole="alert" style={field.body}><Copy text={error}/></Text>
      {retry && <FieldAction label="Erneut laden" onPress={retry} tone="quiet"/>}
    </View>
  );
}

export function FieldLink({label, onPress}: {label: string; onPress: () => void}) {
  const appearance = useAppearance();
  const styles = getStyles(appearance);
  return <Pressable accessibilityRole="button" style={({pressed}) => [styles.link, pressed && styles.pressed]} onPress={onPress}>
    <Text style={styles.linkText}><Copy text={label}/></Text>
  </Pressable>;
}

export function useFieldLocale() {
  return useLocale() === "en" ? "en-GB" : "de-DE";
}

export function dateLabel(date: string, locale: string, options: Intl.DateTimeFormatOptions, zone?: string) {
  const calendar = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const value = new Date(calendar ? date + "T00:00:00Z" : date);
  if (!Number.isFinite(value.getTime())) return "—";
  return value.toLocaleDateString(locale, {...options, timeZone: calendar ? "UTC" : zone});
}

const getStyles = themedStyles(({F}) => StyleSheet.create({
  safe: {flex: 1, backgroundColor: F.bg},
  width: {width: "100%", maxWidth: 640, alignSelf: "center"},
  fill: {flex: 1},
  scroll: {paddingBottom: 26},
  mast: {minHeight: 54, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: F.line,
    paddingHorizontal: 20, paddingVertical: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10},
  brand: {flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1, minWidth: 0},
  mastSection: {flexShrink: 1, color:F.signal, textAlign: "right"},
  mastEnd: {flexDirection:"row",alignItems:"center",gap:8,flexShrink:1,minWidth:0},
  profileIcon: {width:44,height:44,borderWidth:1,borderColor:F.line,borderRadius:12,alignItems:"center",justifyContent:"center"},
  wordmark: {color: F.chalk, fontFamily: "Archivo", fontSize: 17, letterSpacing: -.65, flexShrink: 1},
  action: {minHeight: 54, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: F.signal,
    justifyContent: "center", alignItems: "center", borderRadius: 14},
  quiet: {backgroundColor: "transparent", borderWidth: 1, borderColor: F.line},
  ink: {backgroundColor: F.ink},
  actionText: {color: F.ink, fontFamily: "ManropeSemiBold", fontSize: 16, textAlign: "center", flexShrink: 1},
  lightText: {color: F.chalk},
  pressed: {opacity: .68},
  state: {paddingVertical: 48, alignItems: "center"},
  error: {margin: 20, gap: 12, alignItems: "flex-start", borderLeftWidth: 2, borderColor: F.red, paddingLeft: 12},
  link: {alignSelf: "flex-start", minHeight: Platform.OS === "ios" ? 44 : 48, justifyContent: "center", paddingVertical: 8},
  linkText: {color: F.signal, fontFamily: "ManropeSemiBold", fontSize: 15, letterSpacing: -.2},
}));
