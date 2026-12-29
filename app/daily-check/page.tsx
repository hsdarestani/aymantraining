import {requireUser} from "../../lib/auth";
import {Copy} from "../components/Locale";
import DailyCheckClient from "./DailyCheckClient";

export const dynamic = "force-dynamic";

export default async function DailyCheckPage(){
  await requireUser();
  return <main className="bd-field bd-daily-check" data-bd-screen="daily-check">
    <header className="bd-context-head">
      <span className="bd-kicker"><Copy text="HEUTE"/></span>
      <h1><Copy text="Wie fühlst du dich heute?"/></h1>
      <p><Copy text="Dein Tagescheck beschreibt dein Befinden. Fehlende Angaben bleiben offen und werden nicht als schlechte Leistung bewertet."/></p>
    </header>
    <DailyCheckClient/>
  </main>;
}
