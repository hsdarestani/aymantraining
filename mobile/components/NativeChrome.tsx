import {translate,useLocale} from "../lib/i18n/locale";

import {Copy} from "./Locale";
import {useState} from "react";
import {Modal,Platform,Pressable,SafeAreaView,ScrollView,StyleSheet,Text,View} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {router,useSegments} from "expo-router";
import {ArrowLeft,Menu,X,House,Dumbbell,TrendingUp,MessageCircle,UserRound,BookOpen,Utensils,HeartPulse,Settings,Users} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import Animated,{FadeInDown,FadeInUp} from "react-native-reanimated";
import {radius, themedStyles, useAppearance} from "../theme";

const links=[
  {label:"BE FOCUSED",path:"/focus",icon:MessageCircle},
  {label:"DIFFERENT AI",path:"/different-ai",icon:MessageCircle},
  {label:"Wearables",path:"/wearables",icon:HeartPulse},
  {label:"START",path:"/(tabs)",icon:House},
  {label:"TRAINING",path:"/(tabs)/training",icon:Dumbbell},
  {label:"FORTSCHRITT",path:"/(tabs)/progress",icon:TrendingUp},
  {label:"COACH",path:"/(tabs)/coach",icon:MessageCircle},
  {label:"ATHLET",path:"/(tabs)/athlete",icon:UserRound},
  {label:"ÜBUNGEN",path:"/library",icon:BookOpen},
  {label:"BE FUEL",path:"/fuel",icon:Utensils},
  {label:"BE RESTED",path:"/lifestyle",icon:HeartPulse},
  {label:"GEMEINSCHAFT",path:"/community",icon:Users},
  {label:"EINSTELLUNGEN",path:"/settings",icon:Settings}
] as const;

export default function NativeChrome({keyboardVisible}:{keyboardVisible:boolean}){
  const appearance = useAppearance();
  const {C} = appearance;
  const s = getStyles(appearance);
  useLocale();
  const segments=useSegments();
  const insets=useSafeAreaInsets();
  const bottomClearance=Platform.OS==="android"?Math.max(insets.bottom,24):Math.max(insets.bottom,5);
  const [open,setOpen]=useState(false);
  const first=String((segments as readonly string[])[0]||"");
  const inTabs=first==="(tabs)";
  const root=first==="";
  const onboarding=first==="onboarding";
  const auth=["login","register","forgot-password","reset-password"].includes(first);
  if(inTabs||root||onboarding||auth||keyboardVisible)return null;

  function go(path:any){setOpen(false);Haptics.selectionAsync().catch(()=>undefined);router.push(path)}
  function back(){Haptics.selectionAsync().catch(()=>undefined);if(router.canGoBack())router.back();else router.replace("/(tabs)")}

  return <>
    {/* The navigation dock participates in normal layout instead of covering
        workout controls or the last rows of an internal screen. */}
    <View style={[s.dock,{paddingBottom:bottomClearance+8}]}>
    <Animated.View entering={FadeInUp.duration(420)} style={s.chrome}>
      <Pressable accessibilityLabel={translate("Zurück")} onPress={back} style={s.quick}><ArrowLeft color={C.ink} size={18}/><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.quickText}><Copy text={"ZURÜCK"}/></Text></Pressable>
      <Pressable accessibilityLabel={translate("Start öffnen")} onPress={()=>go("/(tabs)")} style={s.iconQuick}><House color={C.ink} size={18}/></Pressable>
      <Pressable accessibilityLabel={translate("Training öffnen")} onPress={()=>go("/(tabs)/training")} style={s.iconQuick}><Dumbbell color={C.ink} size={18}/></Pressable>
      <Pressable accessibilityLabel={translate("Menü öffnen")} onPress={()=>setOpen(true)} style={s.menuPill}><Menu color={C.bg} size={18}/><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.88} style={s.menuText}><Copy text={"MENÜ"}/></Text></Pressable>
    </Animated.View>
    </View>

    <Modal visible={open} transparent animationType="fade" onRequestClose={()=>setOpen(false)}>
      <View style={s.modal}>
        <Pressable style={StyleSheet.absoluteFill} onPress={()=>setOpen(false)}/>
        <Animated.View entering={FadeInDown.duration(340)} style={s.sheetWrap}>
          <SafeAreaView style={s.sheet}>
            <View style={s.head}><View><Text style={s.brand}>BE <Text style={s.volt}>DIFFERENT</Text></Text><Text style={s.caption}><Copy text={"DEIN BEREICH"}/></Text></View><Pressable accessibilityRole="button" accessibilityLabel={translate("Menü schließen")} onPress={()=>setOpen(false)} style={s.close}><X color={C.ink} size={20}/></Pressable></View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.menuScroll}><View style={s.grid}>{links.map(item=>{const Icon=item.icon;return <Pressable key={item.path} onPress={()=>go(item.path)} style={({pressed})=>[s.item,pressed&&s.pressed]}><Icon color={C.volt} size={24}/><Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.90} style={s.itemText}><Copy text={item.label}/></Text></Pressable>})}</View>
            <Text style={s.note}><Copy text={"Alles an einem Ort. Jeder Schritt zählt."}/></Text></ScrollView>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  </>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({
 dock:{paddingHorizontal:12,paddingTop:8,backgroundColor:C.bg,borderTopWidth:1,borderTopColor:C.line},
 chrome:{height:58,borderRadius:3,backgroundColor:women ? C.panel : "#131515",borderWidth:1,borderColor:C.line,flexDirection:"row",alignItems:"center",padding:6,gap:6,shadowColor:"#000",shadowOpacity:.38,shadowRadius:16,shadowOffset:{width:0,height:9}},
 quick:{height:46,borderRadius:3,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:6,paddingHorizontal:13,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line},quickText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:14,letterSpacing:.5},
 iconQuick:{width:46,height:46,borderRadius:3,alignItems:"center",justifyContent:"center",backgroundColor:C.panel2,borderWidth:1,borderColor:C.line},
 menuPill:{flex:1,height:46,borderRadius:3,backgroundColor:C.volt,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:7,paddingHorizontal:15},menuText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize:14,letterSpacing:.6},
 modal:{flex:1,backgroundColor:"rgba(0,0,0,.62)",justifyContent:"flex-end"},sheetWrap:{width:"100%"},
 sheet:{maxHeight:"90%",backgroundColor:women ? C.panel : "#090B0A",borderTopLeftRadius:30,borderTopRightRadius:30,borderWidth:1,borderColor:C.line,padding:18,paddingBottom:28},
 head:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:18},brand:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:20,letterSpacing:-1},volt:{color:C.volt},caption:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize:14,letterSpacing:.7,marginTop:3},
 close:{width:42,height:42,borderRadius:21,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},menuScroll:{paddingBottom:14},grid:{flexDirection:"row",flexWrap:"wrap",gap:8},
 item:{width:"48.5%",minHeight:86,minWidth:0,borderRadius:radius.md,borderWidth:1,borderColor:C.line,backgroundColor:C.panel,justifyContent:"center",padding:10,gap:8},itemText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize:15,letterSpacing:.1},pressed:{transform:[{scale:.98}],borderColor:women ? C.volt : "rgba(215,255,0,.45)"},
 note:{color:C.dim,fontFamily:"Manrope",fontSize:13,lineHeight:20,textAlign:"center",marginTop:18}
}));
