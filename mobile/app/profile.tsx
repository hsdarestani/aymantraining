import { useCallback,useState } from "react";
import { ActivityIndicator,Image,Pressable,StyleSheet,Text,View } from "react-native";
import { router,useFocusEffect } from "expo-router";
import Screen from "../components/Screen";
import { Copy,LocalizedTextInput } from "../components/Locale";
import { ApiError,api } from "../lib/api";
import * as ImagePicker from "expo-image-picker";
import { getSession,clearSession } from "../lib/session";
import { signOut } from "../lib/logout";
import { radius,themedStyles,useAppearance } from "../theme";

export default function Profile(){
  const appearance = useAppearance();
  const {C} = appearance;
  const s = getStyles(appearance);
 const [user,setUser]=useState<{id:string;name:string;tier:string}|null>(null);
 const [photo,setPhoto]=useState<string|null>(null);
 const [name,setName]=useState("");
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const data=await api<{user:{id:string;name:string;tier:string}}>("/api/mobile/dashboard");
   setUser(data.user);setName(data.user.name||"");
   setPhoto(null);const token=await getSession();
   const avatar=await api<{photo:{imageBase64:string}|null}>("/api/profile/photo?data=1");
   if(token&&await getSession()===token)setPhoto(avatar.photo?"data:image/jpeg;base64,"+avatar.photo.imageBase64:null);
  }catch(e){
   if(e instanceof ApiError&&e.status===401){
    await clearSession();router.replace("/");return;
   }
   setError(e instanceof Error?e.message:"Profil konnte nicht geladen werden.");
  }finally{setLoading(false)}
 },[]);
 useFocusEffect(useCallback(()=>{void load()},[load]));
 async function editPhoto(remove=false){
  if(busy)return;setBusy(true);setError("");
  try{
   const token=await getSession();if(!token)return;
   if(remove){await api("/api/profile/photo",{method:"DELETE",headers:{authorization:"Bearer "+token}});if(await getSession()===token)setPhoto(null);return;}
   const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
   if(!permission.granted){setError("Bitte Zugriff auf deine Mediathek erlauben.");return;}
   const pick=await ImagePicker.launchImageLibraryAsync({mediaTypes:["images"],quality:0.75,allowsEditing:true,aspect:[1,1]});
   if(pick.canceled||await getSession()!==token)return;
   const asset=pick.assets[0],form=new FormData();
   form.append("file",{uri:asset.uri,name:asset.fileName||"profile.jpg",type:asset.mimeType||"image/jpeg"} as any);
   await api("/api/profile/photo",{method:"PUT",body:form,headers:{authorization:"Bearer "+token}});
   const avatar=await api<{photo:{imageBase64:string}|null}>("/api/profile/photo?data=1",{headers:{authorization:"Bearer "+token}});
   if(await getSession()===token)setPhoto(avatar.photo?"data:image/jpeg;base64,"+avatar.photo.imageBase64:null);
  }catch(e){setError(e instanceof Error?e.message:"Profilbild konnte nicht gespeichert werden.");}
  finally{setBusy(false);}
 }
 async function save(){
  if(!user||name.trim().length<2||busy)return;
  setBusy(true);setError("");
  try{
   const response=await api<{user:{name:string}}>("/api/profile",{method:"PATCH",body:JSON.stringify({name:name.trim()})});
   setUser({...user,name:response.user.name});
  }catch(e){setError(e instanceof Error?e.message:"Änderung konnte nicht gespeichert werden.")}
  finally{setBusy(false)}
 }
 async function logout(){
  if(busy)return;
  setBusy(true);
  try{await signOut()}
  finally{setBusy(false)}
 }
 const entries=[
  {label:"MEIN ZUGANG",detail:"Mitgliedschaft und Kontostatus",route:"/membership"},
  {label:"EINSTELLUNGEN",detail:"Sprache, Mitteilungen, Datenschutz und Geräte",route:"/settings"},
 ];
 return <Screen>
  {loading&&!user?<ActivityIndicator color={C.volt}/>:null}
  {user?<View style={s.identity}>
    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.person}>{user.name||<Copy text="ATHLET"/>}</Text>
   {photo&&<Image accessibilityLabel="Profilbild" source={{uri:photo}} style={{width:80,height:80,borderRadius:40}}/>}
   <Pressable accessibilityRole="button" disabled={busy} onPress={()=>void editPhoto()}><Text style={s.retry}><Copy text={photo?"Profilbild ändern":"Profilbild hinzufügen"}/></Text></Pressable>
   {photo&&<Pressable accessibilityRole="button" disabled={busy} onPress={()=>void editPhoto(true)}><Text style={s.retry}><Copy text="Profilbild entfernen"/></Text></Pressable>}
   <Text style={s.membership}>{user.tier==="FREE"?"STANDARD":user.tier}</Text>

   <LocalizedTextInput style={s.input} value={name} onChangeText={setName} autoCapitalize="words" accessibilityLabel="Name" placeholder="Dein Name" placeholderTextColor={C.dim}/>
   <Pressable accessibilityRole="button" disabled={busy||name.trim().length<2||name.trim()===user.name} onPress={save} style={[s.save,(busy||name.trim().length<2||name.trim()===user.name)&&s.disabled]}>
    <Text style={s.saveText}><Copy text={busy?"BITTE WARTEN":"ÄNDERUNG SPEICHERN"}/></Text>
   </Pressable>
  </View>:null}
  {error?<View style={s.errorBox}><Text style={s.error}><Copy text={error}/></Text><Pressable onPress={()=>void load()}><Text style={s.retry}><Copy text="ERNEUT VERSUCHEN"/></Text></Pressable></View>:null}
  {user?<View style={s.list}>
   {entries.map(item=><Pressable key={item.route} accessibilityRole="button" style={s.entry} onPress={()=>router.push(item.route as any)}>
    <View style={s.entryBody}><Text style={s.entryTitle}><Copy text={item.label}/></Text><Text style={s.detail}><Copy text={item.detail}/></Text></View>
   </Pressable>)}
   <Pressable accessibilityRole="button" onPress={logout} style={s.logout}><Text style={s.logoutText}><Copy text="ABMELDEN"/></Text></Pressable>
  </View>:null}
 </Screen>;
}
const getStyles = themedStyles(({C, women}) => StyleSheet.create({

 identity:{padding:20,backgroundColor:women ? C.panel : "#131916",borderTopWidth:3,borderTopColor:C.volt,gap:12},

 person:{color:C.ink,fontFamily:"Archivo",fontSize:30},
 membership:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize:12},

 input:{height:52,borderRadius:radius.md,borderWidth:1,borderColor:C.line,backgroundColor:C.panel2,paddingHorizontal:14,color:C.ink,fontSize:14},
 save:{backgroundColor:C.volt,height:48,alignItems:"center",justifyContent:"center",borderRadius:radius.md},
 disabled:{opacity:.5},
 saveText:{color:C.bg,fontFamily:"ManropeSemiBold",fontSize: 13},
 list:{gap:0,marginTop:4},
 entry:{paddingVertical:20,flexDirection:"row",alignItems:"center",borderBottomWidth:1,borderColor:C.line},
 entryBody:{flex:1,gap:6},entryTitle:{fontFamily:"Archivo",fontSize:16,color:C.ink},
 detail:{fontFamily:"Manrope",fontSize: 13,color:C.dim},

 logout:{paddingVertical:18,flexDirection:"row",justifyContent:"space-between",marginTop:10},
 logoutText:{color:C.red,fontFamily:"ManropeSemiBold",fontSize:13},
 errorBox:{padding:15,borderWidth:1,borderColor:C.red},
 error:{color:C.red,fontFamily:"Manrope",fontSize:12},
 retry:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,marginTop:12}
}));
