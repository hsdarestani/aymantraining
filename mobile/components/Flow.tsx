import {useEffect, useState, type ReactNode} from "react";
import {AccessibilityInfo, Pressable, StyleSheet, Text, View} from "react-native";
import Animated, {FadeIn, ReduceMotion, useAnimatedStyle, withTiming} from "react-native-reanimated";
import {ChevronDown, ChevronRight, type LucideIcon} from "lucide-react-native";
import {Copy} from "./Locale";
import {themedStyles, useAppearance} from "../theme";

export function useMotionOff() {
  const [off, setOff] = useState(true);
  useEffect(() => {
    let current = true;
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", value => {
      current = false;
      setOff(value);
    });
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (current) setOff(value);
    }).catch(() => {});
    return () => {current = false; sub.remove()};
  }, []);
  return off;
}

export const reveal = FadeIn.duration(150).reduceMotion(ReduceMotion.System);

type RowProps = {
  title: string;
  detail?: string;
  icon?: LucideIcon;
  onPress: () => void;
  expanded?: boolean;
  testID?: string;
};

export function Row({title, detail, icon: Icon, onPress, expanded, testID}: RowProps) {
  const theme = useAppearance();
  const s = styles(theme);
  const Chevron = expanded ? ChevronDown : ChevronRight;
  return <Pressable testID={testID} accessibilityRole="button" onPress={onPress}
    accessibilityState={expanded == null ? {} : {expanded}}
    style={({pressed}) => [s.row, pressed && s.pressed]}>
    {Icon && <Icon size={21} color={theme.C.volt} strokeWidth={1.8}/>}
    <View style={s.label}>
      <Text style={s.title}><Copy text={title}/></Text>
      {!!detail && <Text style={s.detail}><Copy text={detail}/></Text>}
    </View>
    <Chevron size={19} color={theme.C.dim}/>
  </Pressable>;
}

export function Fold({children, initial = false, ...props}: Omit<RowProps,"expanded"|"onPress"> & {
  children: ReactNode; initial?: boolean;
}) {
  const [open, setOpen] = useState(initial);
  return <View>
    <Row {...props} expanded={open} onPress={() => setOpen(value => !value)}/>
    {open && <Animated.View entering={reveal} style={{gap: 10, paddingBottom: 12}}>{children}</Animated.View>}
  </View>;
}

export function Meter({value, total, label}: {value: number; total: number; label: string}) {
  const s = styles(useAppearance());
  const ratio = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  const fill = useAnimatedStyle(() => ({
    transform: [{scaleX: withTiming(ratio, {duration: 210, reduceMotion: ReduceMotion.System})}],
  }));
  return <View accessibilityRole="progressbar" accessibilityLabel={label}
    accessibilityValue={{min: 0, max: total, now: value}} style={s.track}>
    <Animated.View style={[s.fill, fill]}/>
  </View>;
}

const styles = themedStyles(({C}) => StyleSheet.create({
  row: {minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12,
    borderTopColor: C.line, borderTopWidth: StyleSheet.hairlineWidth},
  label: {flex: 1, gap: 3},
  title: {fontFamily: "ManropeSemiBold", fontSize: 16, color: C.ink},
  detail: {fontFamily: "Manrope", fontSize: 14, lineHeight: 20, color: C.dim},
  pressed: {backgroundColor: C.panel2},
  track: {height: 6, backgroundColor: C.line, borderRadius: 3, overflow: "hidden"},
  fill: {backgroundColor: C.volt, flex: 1, transformOrigin: "left center"},
}));
