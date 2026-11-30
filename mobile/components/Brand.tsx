import {StyleSheet,Text,View} from "react-native";
import Animated,{FadeIn} from "react-native-reanimated";
import {themedStyles, useAppearance} from "../theme";
import {Copy} from "./Locale";

export default function Brand({compact=false}:{compact?:boolean}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  return <Animated.View entering={FadeIn.duration(420)} style={s.row}>
    <View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[s.wordmark,compact&&s.wordmarkCompact]}>BE DIFFERENT</Text>
      {!compact?<Text style={s.sub}><Copy text="ATHLETEN SYSTEM"/></Text>:null}
    </View>
  </Animated.View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({
  row:{flexDirection:"row",alignItems:"center"},
  wordmark:{color:C.ink,fontFamily:"Archivo",fontSize:25,letterSpacing:-1.2},
  wordmarkCompact:{fontSize:19,letterSpacing:-.9},
  sub:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 12,letterSpacing:2.4,marginTop:1}
}));
