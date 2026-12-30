"use client";

import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {Copy, LocalizedValue, useT} from "./Locale";

type RhythmDay = {
  offset: number;
  date: Date;
  workouts: Array<{id: string; title: string; scheduledAt: Date | null; completed: boolean}>;
};

export default function RhythmHorizon({days, timeZone}: {days: RhythmDay[]; timeZone: string}) {
  const t = useT();
  const [active, setActive] = useState(0);
  const day = days.find(item=>item.offset===active)??days.find(item=>item.offset===0)??days[0];
  const rail=useRef<HTMLDivElement>(null);
  useEffect(()=>{const el=rail.current,button=el?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');if(el&&button&&(button.offsetLeft<el.scrollLeft||button.offsetLeft+button.offsetWidth>el.scrollLeft+el.clientWidth))el.scrollLeft=Math.max(0,button.offsetLeft-44);},[active]);

  return <section className="bd-rhythm-track" aria-labelledby="bd-rhythm-heading">
    <header className="bd-rhythm-title">
      <h2 id="bd-rhythm-heading"><Copy text="Deine Einheiten"/></h2>
      <span className="bd-kicker"><Copy text="Diese Woche"/></span>
    </header>
    <div ref={rail} className="bd-rhythm-days" role="group" aria-label={t("Trainingstag auswählen")}>
      {days.map(item => <button key={item.offset} type="button" onClick={() => setActive(item.offset)}
        aria-pressed={item.offset === day.offset} aria-controls="bd-rhythm-schedule">
        {item.offset === 0 && <span className="bd-kicker"><Copy text="HEUTE"/></span>}
        <span className="bd-kicker"><LocalizedValue value={item.date} options={{weekday:"short",timeZone:"UTC"}}/></span>
        <span className="bd-rhythm-date"><LocalizedValue value={item.date} format="toLocaleDateString" options={{day:"2-digit", timeZone:"UTC"}}/></span>
        <span className="bd-rhythm-tick" aria-hidden="true"/>
      </button>)}
    </div>
    <div id="bd-rhythm-schedule" className="bd-rhythm-schedule" aria-live="polite">
      {day.workouts.length ? day.workouts.map(workout => <Link prefetch={false} key={workout.id} href={"/training/" + workout.id}>
        <time>{workout.scheduledAt?<LocalizedValue value={workout.scheduledAt} format="toLocaleTimeString" options={{hour:"2-digit", minute:"2-digit", timeZone}}/>:<Copy text="Ohne Termin"/>}</time>
        <strong><Copy text={workout.title}/></strong>
        {workout.completed && <small><Copy text="ERLEDIGT"/></small>}
      </Link>) : <p><Copy text="Keine Einheit eingetragen."/></p>}
    </div>
  </section>;
}
