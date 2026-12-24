import {useAppearance} from "../../theme";
import {Redirect, Tabs, useFocusEffect} from "expo-router";
import {useCallback, useState} from "react";
import {Platform, Text, View, useWindowDimensions} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {Activity, Crosshair, Flag, Radio, UserRound} from "lucide-react-native";
import type {LucideIcon} from "lucide-react-native";
import {getSession} from "../../lib/session";
import {translate, useLocale} from "../../lib/i18n/locale";

function icon(Icon: LucideIcon, signal: string) {
  return ({color, focused}: {color: string; focused: boolean}) => (
    <View style={{alignItems: "center", justifyContent: "center", minHeight: 28}}>
      {focused && <View style={{position: "absolute", top: -6, width: 17, height: 2, backgroundColor: signal}}/>}
      <Icon color={color} size={22} strokeWidth={focused ? 2.2 : 1.75}/>
    </View>
  );
}

export default function TabsLayout() {
  const {F} = useAppearance();
  const locale = useLocale();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const insets = useSafeAreaInsets();
  const {width, fontScale} = useWindowDimensions();
  const compact = width < 380;
  const bottom = Platform.OS === "android" ? Math.max(insets.bottom, 32) : Math.max(insets.bottom,12);
  useFocusEffect(useCallback(() => {
    let active = true;
    getSession().then(token => { if (active) setAuthorized(Boolean(token)); })
      .catch(() => { if (active) setAuthorized(false); });
    return () => { active = false; };
  }, []));
  if (authorized === false) return <Redirect href="/"/>;
  if (authorized === null) return null;
  return (
    <Tabs backBehavior="history" screenOptions={{
      headerShown: false, tabBarHideOnKeyboard: true, tabBarLabelPosition: "below-icon",
      tabBarActiveTintColor: F.signal, tabBarInactiveTintColor: F.muted,
      tabBarStyle: {height: 65 + bottom + Math.round(14 * Math.min(1.5, fontScale)), backgroundColor: F.bg, borderTopColor: F.line, paddingTop: 7, paddingBottom: bottom + 5},
      tabBarLabel: ({color, children}) => <Text maxFontSizeMultiplier={1.4} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={.78}
        style={{color, fontFamily: "ManropeSemiBold", fontSize: compact ? 10 : 11, textAlign: "center"}}>
        {compact && children === "FORTSCHRITT" ? "FORTSCHR." : translate(children)}
      </Text>,
      tabBarItemStyle: {paddingHorizontal: 0},
      tabBarAllowFontScaling: true,
    }}>
      <Tabs.Screen name="index" options={{title: locale === "en" ? "HOME" : "START", tabBarIcon: icon(Crosshair, F.signal)}}/>
      <Tabs.Screen name="training" options={{title: "TRAINING", tabBarIcon: icon(Flag, F.signal)}}/>
      <Tabs.Screen name="progress" options={{title: locale === "en" ? "PROGRESS" : "FORTSCHRITT", tabBarAccessibilityLabel: locale === "en" ? "Progress" : "Fortschritt", tabBarIcon: icon(Activity, F.signal)}}/>
      <Tabs.Screen name="athlete" options={{title: locale === "en" ? "ATHLETE" : "ATHLET", tabBarIcon: icon(UserRound, F.signal)}}/>
      <Tabs.Screen name="coach" options={{title: "COACH", tabBarIcon: icon(Radio, F.signal)}}/>
    </Tabs>
  );
}
