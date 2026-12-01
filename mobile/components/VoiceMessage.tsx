import {useRecordedAudio} from "../lib/recorded-audio";
import {FieldLink} from "./FieldKit";

export default function VoiceMessage({mediaId, label = "Sprachnachricht abspielen", disabled = false}: {mediaId: string; label?: string; disabled?: boolean}) {
  const {playback, play, stop} = useRecordedAudio();
  if (disabled) return null;
  if (playback === "loading") return <FieldLink label="Audio wird geladen …" onPress={stop}/>;
  if (playback === "playing" || playback === "paused") return <FieldLink label="Audio stoppen" onPress={stop}/>;
  return <FieldLink label={playback === "error" ? "Audio erneut versuchen" : label}
    onPress={() => void play("/api/media/" + encodeURIComponent(mediaId))}/>;
}
