import { themedStyles,getFieldStyles,useAppearance } from "../theme";
import { Pressable,StyleSheet,Text,View } from "react-native";
import Animated from "react-native-reanimated";
import { reveal } from "./Flow";
import { Check } from "lucide-react-native";
import { dateLabel,useFieldLocale } from "./FieldKit";
import { Copy } from "./Locale";
import { translate } from "../lib/i18n/locale";
import type { RhythmDay } from "../lib/field-data";

const daysOfInterest = [-1, 0, 1] as const;
type Offset = typeof daysOfInterest[number];
const captions = {"-1": "Gestern", "0": "Heute", "1": "Morgen"};

export default function RhythmHorizon({days, selected, onSelect}: {
  days: RhythmDay[];
  selected: Offset;
  onSelect: (offset: Offset) => void;
}) {
  const appearance = useAppearance();
  const {F} = appearance;
  const styles = getStyles(appearance);
  const locale = useFieldLocale();
  if (!days.length) return null;
  return (
    <View accessibilityRole="tablist" style={styles.timeline}>

      {daysOfInterest.map(offset => {
        const day = days.find(item => item.offset === offset);
        const active = selected === offset;
        const done = Boolean(day?.workouts.length && day.workouts.every(workout => workout.completed));
        return (
          <Pressable key={offset} accessibilityRole="tab"
            accessibilityLabel={translate(captions[offset]) + (day ? ", " + dateLabel(day.date, locale, {day: "numeric", month: "long"}) : "")}
            accessibilityState={{selected: active, disabled: !day}} onPress={() => onSelect(offset)} disabled={!day}
            style={({pressed})=>[styles.stop,active && styles.selected,pressed && {opacity:.7}]} testID={"rhythm-" + offset}>
            <Text style={[styles.day, active && styles.activeText]}><Copy text={captions[offset]}/></Text>
            {active && <Animated.View entering={reveal} style={styles.line}/>}
            {done && <Check size={14} color={F.signal}/>}
            <Text style={[styles.date, active && styles.activeText]}>
              {day ? dateLabel(day.date, locale, {day: "2-digit", month: "short"}) : "—"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const getStyles = themedStyles((appearance) => {
  const {C, women} = appearance;
  const field = getFieldStyles(appearance);
  const {F} = appearance;
  return StyleSheet.create({
  timeline: {flexDirection:"row", gap:6},
  stop: {flex:1,minHeight:62,paddingVertical:8,alignItems:"center",justifyContent:"center",gap:3,borderRadius:12},
  selected: {backgroundColor:C.panel2},
  day: {...field.type,letterSpacing:0},
  line: {height:3,width:26,position:"absolute",bottom:0,backgroundColor:F.signal},
  date: {fontFamily:"Manrope",fontSize:13,color:F.muted},
  activeText: {color:F.signal},
});
});
