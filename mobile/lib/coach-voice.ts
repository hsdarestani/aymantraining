import {useCallback, useState} from "react";
import {useFocusEffect} from "expo-router";
import {api} from "./api";
import {useLocale} from "./i18n/locale";
import {useRecordedAudio} from "./recorded-audio";

type Category = "WARM_UP" | "MOTIVATION" | "COOL_DOWN";
type Item = {id: string; title: string; category: Category; locale: "de" | "en"};
export function useCoachVoice(category?: Category) {
  const locale = useLocale();
  const [enabled, setEnabled] = useState(false);
  const [item, setItem] = useState<Item | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [libraryError, setLibraryError] = useState(false);
  const {playback, play: playRecording, stop} = useRecordedAudio();
  const [reload, setReload] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setReady(false);
    setItem(null);
    setLibraryError(false);

    void Promise.all([
      api<{enabled: boolean}>("/api/voice-preference"),
      category ? api<{items: Item[]}>(`/api/voice-guidance?playback=1&fallback=1&locale=${locale}`) : Promise.resolve({items: []}),
    ]).then(([preference, recordings]) => {
      if (!active) return;
      setEnabled(preference.enabled);
      setItem(recordings.items.find(recording => recording.category === category) ?? null);
      setReady(true);
    }).catch(() => {
      if (active) setLibraryError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      stop();
    };
  }, [category, locale, reload, stop]));

  async function change(value: boolean) {
    if (!ready) return;
    if (!value) stop();
    setReady(false);
    setLibraryError(false);
    try {
      await api("/api/voice-preference", {method: "PATCH", body: JSON.stringify({enabled: value})});
      setEnabled(value);
    } catch {
      setLibraryError(true);
    } finally {
      setReady(true);
    }
  }

  function play() {
    if (enabled && ready && item) {
      return playRecording("/api/voice-guidance?id=" + encodeURIComponent(item.id));
    }
  }

  return {
    enabled, ready, item, loading, libraryError, playback, change, play, stop, locale,
    retry: () => setReload(value => value + 1),
  };
}
