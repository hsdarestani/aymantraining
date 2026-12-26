import { StyleSheet,View } from "react-native";
import Animated from "react-native-reanimated";
import { themedStyles,useAppearance } from "../theme";

export default function Screen({children,scroll=true}:{children:React.ReactNode;scroll?:boolean}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  return scroll ? <Animated.ScrollView style={s.safe} contentContainerStyle={s.content}
    keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
    {children}
  </Animated.ScrollView> : <View style={[s.safe,s.content]}>{children}</View>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg},
  content:{padding:20,gap:16,width:"100%",maxWidth:640,alignSelf:"center"}
}));
