import {useState} from "react";
import {Pressable, Text, View} from "react-native";
import Animated from "react-native-reanimated";
import {ChevronLeft, ChevronRight} from "lucide-react-native";
import {dateLabel, useFieldLocale} from "./FieldKit";
import {Copy} from "./Locale";
import {reveal} from "./Flow";
import {useAppearance} from "../theme";
import {shiftDay} from "../lib/review-state";
import {translate} from "../lib/i18n/locale";

export function CalendarWeek({selected,today,dates,onSelect,disabled}:{
  selected:string; today:string; dates:string[]; onSelect:(day:string)=>void; disabled:boolean;
}){
  const {C}=useAppearance();
  const locale=useFieldLocale();
  const [offset,setOffset]=useState(0);
  const start=shiftDay(selected,offset-((new Date(selected+"T00:00:00Z").getUTCDay()+6)%7));
  const min=shiftDay(today,-366);
  const jump=(date:string)=>{setOffset(0);onSelect(date)};
  const button=(previous:boolean)=>{
    const Icon=previous?ChevronLeft:ChevronRight;
    const locked=disabled || (previous?start<=min:shiftDay(start,7)>shiftDay(today,1));
    return <Pressable accessibilityRole="button" disabled={locked}
      accessibilityLabel={translate(previous?"Vorige Woche":"Nächste Woche")}
      onPress={()=>setOffset(offset+(previous?-7:7))} style={{padding:12,opacity:locked?.35:1}}>
      <Icon color={C.ink} size={22}/>
    </Pressable>;
  };
  return <View>
    <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between"}}>
      {button(true)}
      <Text style={{color:C.ink,fontFamily:"ManropeSemiBold"}}>{dateLabel(start,locale,{month:"long",year:"numeric"})}</Text>
      <Pressable accessibilityRole="button" disabled={disabled} onPress={()=>jump(today)} style={{paddingVertical:14}}>
        <Text style={{color:C.volt}}><Copy text="Heute"/></Text>
      </Pressable>
      {button(false)}
    </View>
    <Animated.View entering={reveal} key={start} style={{flexDirection:"row"}}>
      {Array.from({length:7},(_,i)=>{
        const date=shiftDay(start,i), active=date===selected, hasEntry=dates.includes(date);
        const color=active?C.bg:C.ink;
        const locked=disabled||date<min||date>shiftDay(today,1);
        return <Pressable key={date} accessibilityRole="button" accessibilityState={{selected:active,disabled:locked}}
          accessibilityLabel={dateLabel(date,locale,{dateStyle:"full"})+(hasEntry?", "+translate("Eintrag"):"")}
          disabled={locked} onPress={()=>jump(date)}
          style={{flex:1,borderRadius:12,paddingVertical:9,gap:3,alignItems:"center",opacity:locked?.4:1,backgroundColor:active?C.volt:C.bg}}>
          <Text style={{color,fontSize:12}}>{dateLabel(date,locale,{weekday:"short"})}</Text>
          <Text style={{color,fontFamily:"Archivo",fontSize:17}}>{Number(date.slice(-2))}</Text>
          <View style={{width:5,height:5,borderRadius:3,backgroundColor:hasEntry?color:"transparent"}}/>
        </Pressable>;
      })}
    </Animated.View>
  </View>;
}
