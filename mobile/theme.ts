import {useSyncExternalStore} from "react";
import {StyleSheet, useColorScheme} from "react-native";

const general = {
  bg: "#0A0C0D", panel: "#14181B", panel2: "#1D2327", ink: "#F4F5EF",
  dim: "#A5ADB3", volt: "#D4FF00", line: "#2B3338", green: "#2EE59D",
  amber: "#FFB020", red: "#FF566A",
};
const womenDark: typeof general = {
  bg: "#18121D", panel: "#261D2C", panel2: "#34263C", ink: "#FFF4FA",
  dim: "#CEBBD0", volt: "#F7AFC8", line: "#5B4363", green: "#8FE0B6",
  amber: "#FFD08E", red: "#FFA8AE",
};
const womenLight: typeof general = {
  bg: "#FFF6FA", panel: "#F5E8F0", panel2: "#EDDCEC", ink: "#2D1933",
  dim: "#664F69", volt: "#842B59", line: "#C9AECB", green: "#166746",
  amber: "#795005", red: "#A72246",
};
const generalField = {
  bg: "#0D0F10", surface: "#181B1C", line: "#343838", chalk: "#EFEEE6",
  ink: "#151711", muted: "#AEB2AE", darkMuted: "#50544C", signal: "#D4FF00", red: "#FF756E",
};
function womenField(colors: typeof general): typeof generalField {
  return {
    bg: colors.bg, surface: colors.panel, line: colors.line, chalk: colors.ink,
    ink: colors.bg, muted: colors.dim, darkMuted: colors.panel2, signal: colors.volt, red: colors.red,
  };
}
const appearances = {
  general: {C: general, F: generalField, women: false, light: false},
  womenDark: {C: womenDark, F: womenField(womenDark), women: true, light: false},
  womenLight: {C: womenLight, F: womenField(womenLight), women: true, light: true},
};

let womenSelected = false;
const subscribers = new Set<() => void>();
function subscribe(listener: () => void) {
  subscribers.add(listener);
  return () => { subscribers.delete(listener); };
}
const getWomenSelected = () => womenSelected;

export function applyDashboardAppearance(preference?: {enabled: boolean; mode: string}) {
  const next = preference?.enabled === true && preference.mode === "WOMEN";
  if (next === womenSelected) return;
  womenSelected = next;
  subscribers.forEach(listener => listener());
}

export function useAppearance() {
  const women = useSyncExternalStore(subscribe, getWomenSelected, getWomenSelected);
  const scheme = useColorScheme();
  return women ? (scheme === "light" ? appearances.womenLight : appearances.womenDark) : appearances.general;
}

export type Appearance = ReturnType<typeof useAppearance>;
export const radius = {sm: 8, md: 12, lg: 18, xl: 24};


// There are three stable palette objects. Share one StyleSheet per palette.
export function themedStyles<T>(create: (appearance: Appearance) => T) {
  const cache = new WeakMap<Appearance, T>();
  return (appearance: Appearance): T => {
    const styles = cache.get(appearance);
    if (styles !== undefined) return styles;
    const next = create(appearance);
    cache.set(appearance, next);
    return next;
  };
}

export const getFieldStyles = themedStyles(({F}) => StyleSheet.create({
  type: {color: F.muted, fontFamily: "ManropeSemiBold", fontSize: 14, letterSpacing: .65},
  heading: {color: F.chalk, fontFamily: "Archivo", fontSize: 28, letterSpacing: -.75},
  body: {color: F.chalk, fontFamily: "Manrope", fontSize: 16, lineHeight: 24},
  sub: {color: F.muted, fontFamily: "Manrope", fontSize: 14, lineHeight: 21},
  group: {marginHorizontal: 20},
}));
