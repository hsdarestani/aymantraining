import {useCallback, useEffect, useRef, useState} from "react";
import {useFocusEffect} from "expo-router";
import {AppState} from "react-native";
import {createAudioPlayer, setAudioModeAsync} from "expo-audio";
import {API} from "./api";
import {getSession} from "./session";

type Playback = "idle" | "loading" | "playing" | "paused" | "error";

// Only one screen may own the audio session, even while a source is loading.
let activeAudio: {owner: object; stop: () => void} | undefined;

export function stopRecordedAudio() {
  activeAudio?.stop();
}

export function useRecordedAudio() {
  const [playback, setPlayback] = useState<Playback>("idle");
  const owner = useRef({}).current;
  const generation = useRef(0);
  const release = useRef<(() => void) | undefined>(undefined);

  const dispose = useCallback(() => {
    generation.current++;
    if (activeAudio?.owner === owner) activeAudio = undefined;
    release.current?.();
    release.current = undefined;
  }, [owner]);
  const stop = useCallback(() => {
    dispose();
    setPlayback("idle");
  }, [dispose]);

  useFocusEffect(useCallback(() => stop, [stop]));

  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (state !== "active") stop();
    });
    return () => subscription.remove();
  }, [stop]);

  async function play(path: string) {
    if (AppState.currentState && AppState.currentState !== "active") return;
    if (activeAudio?.owner === owner && (playback === "loading" || playback === "idle" || playback === "playing")) return;

    stopRecordedAudio();
    activeAudio = {owner, stop};
    const current = ++generation.current;
    setPlayback("loading");
    const fail = () => {
      if (generation.current !== current) return;
      dispose();
      setPlayback("error");
    };
    let timeout: ReturnType<typeof setTimeout> | null = setTimeout(fail, 20_000);
    const clearPlaybackTimeout = () => {
      if (timeout !== null) clearTimeout(timeout);
      timeout = null;
    };
    release.current = clearPlaybackTimeout;

    try {
      const token = await getSession();
      if (generation.current !== current) return;
      if (!token) throw new Error("Missing session");

      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
        interruptionMode: "doNotMix",
        interruptionModeAndroid: "doNotMix",
        shouldPlayInBackground: false,
      });
      if (generation.current !== current) return;

      // A stable authenticated HTTPS source lets Media3 and AVPlayer request
      // ranges and decode the server's original format without temp files.
      const player = createAudioPlayer({
        uri: API + path,
        headers: {Authorization: `Bearer ${token}`, "x-bd-client": "mobile"},
      });
      let started = false;
      const subscription = player.addListener("playbackStatusUpdate", status => {
        if (generation.current !== current) return;
        if (status.didJustFinish) {
          stop();
        } else if (status.playing) {
          started = true;
          clearPlaybackTimeout();
          setPlayback("playing");
        } else if (status.isBuffering) {
          if (timeout === null) timeout = setTimeout(fail, 20_000);
          setPlayback("loading");
        } else if (started) {
          clearPlaybackTimeout();
          setPlayback("paused");
        }
      });
      release.current = () => {
        clearPlaybackTimeout();
        subscription.remove();
        player.remove();
      };
      player.play();
    } catch {
      fail();
    }
  }

  return {playback, play, stop};
}
