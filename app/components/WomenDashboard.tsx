import Link from "next/link";
import type {ReactNode} from "react";
import {Copy, LocalizedValue} from "./Locale";

type Props = {
  name: string | null;
  date: string;
  goals: string[];
  level: string | null;
  energy: number | null;
  sleep: number | null;
  completed: number;
  scheduled: number;
  cycleEnabled: boolean;
  cycleDay: number | null;
  journalEnergy: number | null;
  guidance: string | null;
  workoutTitle: string;
  workoutHref: string;
  workoutAction: string;
  timeline: ReactNode;
  coaching: ReactNode;
};

export default function WomenDashboard(props: Props) {
  return <main className="bd-field bd-women-home" data-bd-screen="start">
    <header className="bd-women-heading">
      <time dateTime={props.date}><LocalizedValue value={new Date(props.date + "T00:00:00Z")} format="toLocaleDateString"
        options={{weekday: "long", day: "numeric", month: "long", timeZone: "UTC"}}/></time>
      <h1><Copy text="Dein Rhythmus"/></h1>
      {props.name && <p><Copy text="Hi,"/> {props.name.trim().split(/\s+/)[0]}</p>}
    </header>
    <div className="bd-women-grid">
      <section className="bd-women-card bd-women-plan">
        <h2><Copy text="Dein Training"/></h2>
        <strong><Copy text={props.workoutTitle}/></strong>
        {props.scheduled > 0 && <p><Copy text={`Training ${props.completed} von ${props.scheduled}`}/></p>}
        {props.guidance && <p className="bd-women-guidance"><Copy text={props.guidance}/></p>}
        <Link className="bd-action" href={props.workoutHref}><Copy text={props.workoutAction}/></Link>
      </section>
      <section className="bd-women-card bd-women-today">
        <h2><Copy text="Deine Tagesform"/></h2>
        {(props.energy != null || props.sleep != null) && <dl className="bd-women-metrics">
          <div><dt><Copy text="Energie"/></dt><dd>{props.energy == null ? <Copy text="Keine Angabe"/> : props.energy + " / 10"}</dd></div>
          <div><dt><Copy text="Schlaf"/></dt><dd>{props.sleep == null ? <Copy text="Keine Angabe"/> : <><LocalizedValue value={props.sleep}/> h</>}</dd></div>
        </dl>}
        <Link className="bd-text-link" href="/daily-check"><Copy text="Tagescheck öffnen"/></Link>
      </section>
      {props.cycleEnabled && <section className="bd-women-card rhythm-link">
        <h2><Copy text="Privater Zykluskalender"/></h2>
        {props.cycleDay != null && <p><Copy text="Geschätzter Zyklustag"/> {props.cycleDay}</p>}
        {props.journalEnergy != null && <p><Copy text="Energie im Zyklusjournal"/> · {props.journalEnergy} / 10</p>}
        <Link className="bd-text-link" href="/cycle"><Copy text="Zykluskalender öffnen"/></Link>
      </section>}
      <div className="bd-women-schedule">{props.timeline}</div>
      <section className="bd-women-card">
        <h2><Copy text="Deine Ziele"/></h2>
        {props.goals.length > 0
          ? <ul className="bd-women-goals">{props.goals.map(goal => <li key={goal}><Copy text={goal}/></li>)}</ul>
          : <Link className="bd-text-link" href="/settings"><Copy text="Ziel festlegen"/></Link>}
        <p><Copy text="Bestätigte Stufe"/> · <Copy text={props.level ?? "Einstufung offen"}/></p>
        <Link className="bd-text-link" href="/performance"><Copy text="Fortschritt ansehen"/></Link>
      </section>
      {props.coaching}
    </div>
    <footer className="bd-field-links">
      <Link href="/performance"><Copy text="Digital Twin"/></Link>
      <Link href="/focus"><Copy text="BE FOCUSED"/></Link>
      <Link href="/community"><Copy text="Gemeinschaft"/></Link>
      {process.env.MILESTONES_ENABLED === "true" && <Link href="/milestones"><Copy text="Meilensteine"/></Link>}
    </footer>
  </main>;
}
