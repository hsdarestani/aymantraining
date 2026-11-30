"use client";
import {Copy} from "./Locale";
import type {useCoachVoice} from "./useCoachVoice";

export default function CoachAudioControls({voice}: {voice: ReturnType<typeof useCoachVoice>}) {
  const playing = voice.playback === "playing";
  const alternateLanguage = voice.item && voice.item.locale !== voice.locale ? voice.item.locale : null;
  const playLabel = alternateLanguage === "de" ? "Deutsche Aufnahme abspielen"
    : alternateLanguage === "en" ? "Englische Aufnahme abspielen" : "Audio abspielen";
  const busy = voice.playback === "loading" || voice.loading;
  return <div className="coach-audio-controls">
    {voice.enabled && voice.item && <p>{voice.item.title}</p>}
    {busy && <p role="status"><Copy text="Audio wird geladen …"/></p>}
    {voice.error && <p role="alert"><Copy text="Audio momentan nicht verfügbar."/></p>}
    {voice.libraryError && <button type="button" className="secondary" onClick={voice.retry}><Copy text="Erneut laden"/></button>}
    {voice.ready && voice.enabled && !voice.item &&
      <p><Copy text="Keine passende Traineraufnahme verfügbar."/></p>}
    {voice.ready && voice.enabled && voice.item && !playing && !busy &&
      <button type="button" className="secondary" onClick={voice.play}><Copy text={voice.playback === "error" ? "Erneut versuchen" : playLabel}/></button>}
    {(voice.playback === "loading" || playing) &&
      <button type="button" className="secondary" onClick={voice.stop}><Copy text="Audio stoppen"/></button>}
  </div>;
}
