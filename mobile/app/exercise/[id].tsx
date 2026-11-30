
import {Copy,ExerciseName} from "../../components/Locale";


import {useCallback,useEffect,useMemo,useState} from "react";
import {ActivityIndicator,Dimensions,Image,Modal,Pressable,SafeAreaView,ScrollView,StyleSheet,Text,View} from "react-native";
import {router,useLocalSearchParams} from "expo-router";
import {useEvent} from "expo";
import {FieldLink,FieldState} from "../../components/FieldKit";
import {useVideoPlayer,VideoView} from "expo-video";
import Brand from "../../components/Brand";
import {Card,Eyebrow,SectionTitle} from "../../components/Card";
import {API,api} from "../../lib/api";
import {exerciseVideoSource,localMediaUri} from "../../lib/media-cache";
import {getSession} from "../../lib/session";
import {radius, themedStyles, useAppearance} from "../../theme";

function CoachVideo({source}:{source:ReturnType<typeof exerciseVideoSource>}){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  const player=useVideoPlayer(source);
  const {status}=useEvent(player,"statusChange",{status:player.status});
  if(status==="error")return <FieldState error="Das Video konnte nicht abgespielt werden." retry={()=>void player.replaceAsync(source).catch(()=>undefined)}/>;
  return <View style={s.videoWrap}><VideoView style={s.videoView} player={player} nativeControls contentFit="contain"/></View>;
}

export default function Exercise(){
  const appearance = useAppearance();
  const s = getStyles(appearance);
  const {id}=useLocalSearchParams<{id:string}>();
  const [x,setX]=useState<any>(null);
  const [media,setMedia]=useState<Record<string,string>>({});
  const [mediaToken,setMediaToken]=useState<string|null>(null);
  const [frame,setFrame]=useState(0);
  const [lightbox,setLightbox]=useState<number|null>(null);

  const [error,setError]=useState(""),[showVideo,setShowVideo]=useState(false);
  const load=useCallback(async(isActive:()=>boolean)=>{
    setError("");setX(null);setMedia({});setFrame(0);setLightbox(null);setShowVideo(false);
    try{
      const [response,token]=await Promise.all([api<any>("/api/exercises/"+encodeURIComponent(id)),getSession()]);
      if(!isActive())return;
      setX(response.item);setMediaToken(token);
      const values=[response.item.imageStart,response.item.imageMiddle,response.item.imageEnd,response.item.videoUrl].filter(Boolean);
      const pairs=await Promise.all(values.map(async (uri:string)=>[uri,await localMediaUri(uri)] as const));
      if(isActive())setMedia(Object.fromEntries(pairs));
    }catch{if(isActive())setError("Diese Übung konnte nicht geladen werden.")}
  },[id]);
  useEffect(()=>{
    let active=true;void load(()=>active);
    return()=>{active=false};
  },[load]);

  const imageUris=useMemo(()=>{
    if(!x)return [];
    return [x.imageStart,x.imageMiddle,x.imageEnd].flatMap((uri:string|null,slot)=>uri?[{
      uri:media[uri]||(uri.startsWith("http")?uri:API+uri),slot
    }]:[]);
  },[x,media]);

  if(!x)return <View style={s.center}><FieldState loading={!error} error={error} retry={()=>void load(()=>true)}/></View>;
  const images=[x.imageStart,x.imageMiddle,x.imageEnd];
  const mistakes=Array.isArray(x.commonMistakes)?x.commonMistakes:[];
  const video=x.videoUrl?exerciseVideoSource(x.videoUrl,media[x.videoUrl],mediaToken):null;
  const labels=["START","MITTE","ENDE"];
  const width=Dimensions.get("window").width;

  return <SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.content}>
    <View style={s.top}><Brand compact/><Pressable onPress={()=>router.back()}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.back}><Copy text={"ZURÜCK"}/></Text></Pressable></View>
    <Eyebrow>{String(x.id).replaceAll("-"," ")}<Copy text={"· STUFE"}/>{x.level}</Eyebrow>
    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={s.title}><ExerciseName exercise={x}/></Text>
    <Text style={s.meta}>{x.category.toUpperCase()} · {x.equipment||<Copy text="OHNE GERÄTE"/>}</Text>

    {imageUris.length?<Pressable accessibilityRole="button" style={s.motion} onPress={()=>setLightbox(frame)}><Image source={{uri:imageUris[frame].uri}} style={s.motionImage}/><View style={s.motionLabel}><Text style={s.motionLabelText}><Copy text={labels[imageUris[frame].slot]}/><Copy text={"· BEWEGUNGSABLAUF"}/></Text></View></Pressable>:null}
    <View style={s.images}>{images.map((uri:any,i:number)=>uri?<Pressable key={i} style={s.imageButton} accessibilityRole="button" onPress={()=>{const index=imageUris.findIndex(item=>item.slot===i);setFrame(index);setLightbox(index)}}><Image source={{uri:media[uri]||(uri.startsWith("http")?uri:API+uri)}} style={s.image}/><Text style={s.imageLabel}>{labels[i]}</Text></Pressable>:<View key={i} style={s.placeholder}><Text style={s.placeholderText}>{labels[i]}</Text></View>)}</View>
    {video&&(showVideo?<CoachVideo source={video}/>:<FieldLink label="Video öffnen" onPress={()=>setShowVideo(true)}/>)}
    <Card><Eyebrow><Copy text={"ZIELMUSKELN"}/></Eyebrow><SectionTitle><Copy text={x.primaryMuscles||"Keine Angabe"}/></SectionTitle>{x.secondaryMuscles?<Text style={s.secondary}>{x.secondaryMuscles}</Text>:null}</Card>
    <Card><Eyebrow><Copy text={"TRAINERHINWEISE"}/></Eyebrow><SectionTitle><Copy text={"Sauber ausführen."}/></SectionTitle>{[x.coachCue1,x.coachCue2,x.coachCue3].filter(Boolean).map((c:string,i:number)=><View style={s.cue} key={c}><Text style={s.cueNr}>{i+1}</Text><Text style={s.cueText}>{c}</Text></View>)}</Card>
    <Card><Eyebrow><Copy text={"HÄUFIGE FEHLER"}/></Eyebrow>{mistakes.map((m:string)=><Text style={s.error} key={m}>× {m}</Text>)}</Card>
    {(x.easierExerciseId||x.harderExerciseId)&&<Card><Eyebrow><Copy text={"ALTERNATIVEN"}/></Eyebrow><View style={s.alternatives}>{x.easierExerciseId&&<Pressable style={s.alt} onPress={()=>router.replace({pathname:"/exercise/[id]",params:{id:x.easierExerciseId}})}><Text style={s.altLabel}><Copy text={"LEICHTER"}/></Text><Text style={s.altText}>{String(x.easierExerciseId).replaceAll("-"," ")}</Text></Pressable>}{x.harderExerciseId&&<Pressable style={s.alt} onPress={()=>router.replace({pathname:"/exercise/[id]",params:{id:x.harderExerciseId}})}><Text style={s.altLabel}><Copy text={"SCHWERER"}/></Text><Text style={s.altText}>{String(x.harderExerciseId).replaceAll("-"," ")}</Text></Pressable>}</View></Card>}

    <Modal visible={lightbox!=null} animationType="fade" transparent onRequestClose={()=>setLightbox(null)}>
      <View style={s.modal}><Pressable style={s.close} onPress={()=>setLightbox(null)}><Text style={s.closeText}><Copy text={"SCHLIESSEN"}/></Text></Pressable><ScrollView horizontal pagingEnabled contentOffset={{x:(lightbox||0)*width,y:0}} showsHorizontalScrollIndicator={false}>{imageUris.map(item=><View key={item.slot} style={[s.slide,{width}]}><Image source={{uri:item.uri}} resizeMode="contain" style={s.fullImage}/><Text style={s.fullLabel}><Copy text={labels[item.slot]}/></Text></View>)}</ScrollView><Text style={s.swipe}><Copy text={"WISCHEN FÜR DEN NÄCHSTEN BILDSCHRITT"}/></Text></View>
    </Modal>
  </ScrollView></SafeAreaView>;
}
const getStyles = themedStyles(({C}) => StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},center:{flex:1,backgroundColor:C.bg,alignItems:"center",justifyContent:"center"},content:{padding:18,paddingBottom:60,gap:12},
 top:{height:54,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},back:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},title:{color:C.ink,fontFamily:"Archivo",fontSize:36,lineHeight:40,letterSpacing:-.8,marginTop:7},meta:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},
 motion:{borderRadius:radius.lg,overflow:"hidden",backgroundColor:C.panel2},motionImage:{width:"100%",aspectRatio:4/5,backgroundColor:C.panel2},motionLabel:{position:"absolute",left:10,bottom:10,paddingVertical:6,paddingHorizontal:9,borderRadius:20,backgroundColor:"#050606D9"},motionLabelText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},
 images:{flexDirection:"row",gap:6},imageButton:{flex:1},image:{width:"100%",aspectRatio:.78,borderRadius:radius.md,backgroundColor:C.panel2},imageLabel:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,textAlign:"center",marginTop:4},placeholder:{flex:1,aspectRatio:.78,borderRadius:radius.md,backgroundColor:C.panel2,alignItems:"center",justifyContent:"center"},placeholderText:{color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,},
 videoWrap:{borderRadius:radius.lg,overflow:"hidden",backgroundColor:C.panel},videoView:{width:"100%",aspectRatio:9/16,maxHeight:520},videoHint:{position:"absolute",left:10,bottom:10,color:C.ink,backgroundColor:"#050606CC",paddingVertical:5,paddingHorizontal:8,borderRadius:20,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},
 secondary:{color:C.dim,fontFamily:"Manrope",fontSize:12,marginTop:7},cue:{flexDirection:"row",gap:10,paddingVertical:10,borderBottomWidth:1,borderBottomColor:C.line},cueNr:{color:C.volt,fontWeight:"900"},cueText:{color:C.ink,flex:1,fontFamily:"Manrope",fontSize:12},error:{color:C.red,fontFamily:"Manrope",fontSize:12,paddingVertical:6},
 alternatives:{flexDirection:"row",gap:8,marginTop:12},alt:{flex:1,borderWidth:1,borderColor:C.line,borderRadius:radius.md,padding:13},altLabel:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1},altText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,marginTop:4},
 modal:{flex:1,backgroundColor:"#050606FA",justifyContent:"center"},close:{position:"absolute",top:58,right:20,zIndex:4,paddingVertical:10,paddingHorizontal:12,borderRadius:20,borderWidth:1,borderColor:C.line},closeText:{color:C.ink,fontFamily:"ManropeSemiBold",fontSize: 13,},slide:{height:"100%",alignItems:"center",justifyContent:"center",paddingHorizontal:22},fullImage:{width:"100%",height:"70%"},fullLabel:{color:C.volt,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:2,marginTop:12},swipe:{position:"absolute",bottom:52,alignSelf:"center",color:C.dim,fontFamily:"ManropeSemiBold",fontSize: 13,letterSpacing:1}
}));
