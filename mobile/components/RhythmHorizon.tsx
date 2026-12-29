import {useRef} from "react";
import { themedStyles,getFieldStyles,useAppearance } from "../theme";
import { Pressable,ScrollView,StyleSheet,Text } from "react-native";
import Animated from "react-native-reanimated";
import { reveal } from "./Flow";
import { Check } from "lucide-react-native";
import { dateLabel,useFieldLocale } from "./FieldKit";
import type { RhythmDay } from "../lib/field-data";



export default function RhythmHorizon({days, selected, onSelect}: {
  days: RhythmDay[];
  selected: number;
  onSelect: (offset: number) => void;
}) {
  const appearance = useAppearance();
  const {F} = appearance;
  const styles = getStyles(appearance);
  const locale = useFieldLocale();
  const scroll=useRef<ScrollView>(null);
  const activeIndex=days.findIndex(day=>day.offset===selected);
  const showSelected=()=>scroll.current?.scrollTo({x:Math.max(0,activeIndex*46-92),animated:false});
  if (!days.length) return null;
  return (
    <ScrollView ref={scroll} onContentSizeChange={showSelected} horizontal showsHorizontalScrollIndicator accessibilityRole="tablist" contentContainerStyle={styles.timeline}>

      {days.map(day => {
        const offset=day.offset;
        const caption=dateLabel(day.date,locale,{weekday:"short",timeZone:"UTC"});
        const active = selected === offset;
        const done = Boolean(day?.workouts.length && day.workouts.every(workout => workout.completed));
        return (
          <Pressable key={offset} accessibilityRole="tab"
            accessibilityLabel={caption + ", " + dateLabel(day.date,locale,{day:"numeric",month:"long",timeZone:"UTC"})}
            accessibilityState={{selected: active, disabled: !day}} onPress={() => onSelect(offset)} disabled={!day}
            style={({pressed})=>[styles.stop,active && styles.selected,pressed && {opacity:.7}]} testID={"rhythm-" + offset}>
            <Text style={[styles.day, active && styles.activeText]}>{caption}</Text>
            {active && <Animated.View entering={reveal} style={styles.line}/>}
            {done && <Check size={14} color={F.signal}/>}
            <Text style={[styles.date, active && styles.activeText]}>
              {day ? dateLabel(day.date, locale, {day: "2-digit", timeZone:"UTC"}) : "—"}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const getStyles = themedStyles((appearance) => {
  const {C, women} = appearance;
  const field = getFieldStyles(appearance);
  const {F} = appearance;
  return StyleSheet.create({
  timeline: {flexDirection:"row",flexGrow:1,gap:2},
  stop: {flexGrow:1,minWidth:44,minHeight:62,paddingVertical:8,alignItems:"center",justifyContent:"center",gap:3,borderRadius:12},
  selected: {backgroundColor:C.panel2},
  day: {...field.type,letterSpacing:0},
  line: {height:3,width:20,position:"absolute",bottom:0,backgroundColor:F.signal},
  date: {fontFamily:"Manrope",fontSize:13,color:F.muted},
  activeText: {color:F.signal},
});
});
