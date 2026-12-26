import { StyleSheet,ViewStyle } from "react-native";
import { Text,View } from "react-native";
import { themedStyles,useAppearance } from "../theme";

export function Card({children,style}:{children:React.ReactNode;style?:ViewStyle|ViewStyle[]}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  return <View style={[s.card,style]}>{children}</View>;
}
export function Eyebrow({children}:{children:React.ReactNode}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  return <Text style={s.eyebrow}>{children}</Text>;
}
export function SectionTitle({children}:{children:React.ReactNode}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  return <Text accessibilityRole="header" style={s.title}>{children}</Text>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({
  card:{borderTopWidth:StyleSheet.hairlineWidth,borderColor:C.line,paddingVertical:14},
  eyebrow:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize:12,letterSpacing:.8},
  title:{color:C.ink,fontFamily:"Archivo",fontSize:21,letterSpacing:-.55,marginTop:5}
}));
