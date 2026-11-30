"use client";
import {useCallback, useEffect, useRef, useState} from "react";
import {useLocale} from "./Locale";

type Category = "WARM_UP" | "MOTIVATION" | "COOL_DOWN";
type Item = {id: string; url: string; title: string; category: Category; locale: "de" | "en"};
type Playback = "idle" | "loading" | "playing" | "error";
let activeAudio: HTMLAudioElement | null = null;

export function activateCoachAudio(audio: HTMLAudioElement) {
  if (activeAudio !== audio) activeAudio?.pause();
  activeAudio = audio;
}

export function releaseCoachAudio(audio: HTMLAudioElement) {
  if (activeAudio === audio) activeAudio = null;
  audio.pause();
}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(path, {cache: "no-store", ...init});
  if (!response.ok) throw new Error("Coach audio request failed");
  return response.json();
}

export function useCoachVoice(category?: Category) {
  const locale = useLocale();
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<Item | null>(null);
  const [libraryError, setLibraryError] = useState(false);
  const [playback, setPlayback] = useState<Playback>("idle");
  const [reload, setReload] = useState(0);
  const current = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    const audio = current.current;
    current.current = null;
    if (audio) {
      releaseCoachAudio(audio);
      audio.removeAttribute("src");
      audio.load();
    }
    setPlayback("idle");
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const init = {signal: controller.signal};
    setLoading(true);
    setReady(false);
    setItem(null);
    setLibraryError(false);
    void Promise.all([
      request("/api/voice-preference", init),
      category ? request(`/api/voice-guidance?playback=1&fallback=1&locale=${locale}`, init) : Promise.resolve({items: []}),
    ]).then(([preference, recordings]) => {
      if (controller.signal.aborted) return;
      setEnabled(preference.enabled === true);
      setItem(recordings.items.find((recording: Item) => recording.category === category) ?? null);
      setReady(true);
    }).catch(() => {
      if (!controller.signal.aborted) setLibraryError(true);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => { controller.abort(); stop(); };
  }, [category, locale, reload, stop]);

  useEffect(() => {
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [stop]);

  async function change(value: boolean) {
    if (!ready) return;
    if (!value) stop();
    setReady(false);
    setLibraryError(false);
    try {
      await request("/api/voice-preference", {method: "PATCH", headers: {"content-type": "application/json"}, body: JSON.stringify({enabled: value})});
      setEnabled(value);
    } catch {
      setLibraryError(true);
    } finally {
      setReady(true);
    }
  }

  function play() {
    if (!enabled || !ready || !item || playback === "loading" || playback === "playing") return;
    stop();
    const audio = new Audio("/api/voice-guidance?id=" + encodeURIComponent(item.id));
    current.current = audio;
    const fail = () => {
      if (current.current !== audio) return;
      stop();
      setPlayback("error");
    };
    timer.current = setTimeout(fail, 20_000);
    audio.onplaying = () => {
      if (current.current !== audio) return;
      if (timer.current) clearTimeout(timer.current);
      setPlayback("playing");
    };
    audio.onpause = () => { if (current.current === audio && !audio.ended) stop(); };
    audio.onended = () => { if (current.current === audio) stop(); };
    audio.onerror = fail;
    activateCoachAudio(audio);
    setPlayback("loading");
    void audio.play().catch(fail);
  }

  return {enabled, ready, item, loading, libraryError, playback, change, play, stop, locale,
    error: libraryError || playback === "error", retry: () => setReload(value => value + 1)};
}
