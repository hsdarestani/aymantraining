import {useAppearance, getFieldStyles} from "../theme";
import {ActivityIndicator, Text, View} from "react-native";
import {FieldAction} from "./FieldKit";
import {Copy} from "./Locale";
import type {useCoachVoice} from "../lib/coach-voice";

export default function CoachAudioControls({voice}: {voice: ReturnType<typeof useCoachVoice>}) {
  const appearance = useAppearance();
  const {F} = appearance;
  const field = getFieldStyles(appearance);
  const alternateLanguage = voice.item && voice.item.locale !== voice.locale ? voice.item.locale : null;
  const playLabel = alternateLanguage === "de" ? "Deutsche Aufnahme abspielen"
    : alternateLanguage === "en" ? "Englische Aufnahme abspielen" : "Audio abspielen";
  const busy = voice.loading || voice.playback === "loading";
  const playing = voice.playback === "playing";
  const failed = voice.libraryError || voice.playback === "error";
  return <View style={{gap: 8}}>
    {busy && <View accessibilityLiveRegion="polite" style={{flexDirection: "row", gap: 8, alignItems: "center"}}>
      <ActivityIndicator color={F.signal}/>
      <Text style={field.body}><Copy text="Audio wird geladen …"/></Text>
    </View>}
    {voice.enabled && voice.item && <Text style={field.body}>{voice.item.title}</Text>}
    {failed && <Text accessibilityRole="alert" style={field.body}><Copy text="Audio momentan nicht verfügbar."/></Text>}
    {voice.libraryError && <FieldAction label="Erneut laden" onPress={voice.retry} tone="quiet"/>}
    {voice.ready && voice.enabled && !voice.item &&
      <Text style={field.sub}><Copy text="Keine passende Traineraufnahme verfügbar."/></Text>}
    {voice.ready && voice.enabled && voice.item && !playing && !busy && voice.playback !== "paused" &&
      <FieldAction label={voice.playback === "error" ? "Erneut versuchen" : playLabel} onPress={() => void voice.play()} tone="quiet"/>}
    {(voice.playback === "loading" || playing || voice.playback === "paused") &&
      <FieldAction label="Audio stoppen" onPress={voice.stop} tone="quiet"/>}
  </View>;
}
