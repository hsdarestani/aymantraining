"use client";
import {useEffect, useRef, type ComponentProps} from "react";
import {useT} from "./Locale";
import {activateCoachAudio, releaseCoachAudio} from "./useCoachVoice";

export default function RecordedAudio(props: ComponentProps<"audio">) {
  const t = useT();
  const element = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const audio = element.current;
    return () => { if (audio) releaseCoachAudio(audio); };
  }, []);
  return <audio controls preload="none" aria-label={t("Sprachnachricht")} {...props} ref={element}
    onPlay={event => activateCoachAudio(event.currentTarget)}/>;
}
