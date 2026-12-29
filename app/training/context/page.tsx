import Link from "next/link";
import {requireUser} from "../../../lib/auth";
import {Copy} from "../../components/Locale";
import ContextClient from "../../context/ContextClient";

export const dynamic="force-dynamic";

export default async function TrainingContextPage(){
 await requireUser();
 return <main className="bd-field bd-context"><header className="bd-context-head"><span className="bd-kicker"><Copy text="TRAINING"/></span><h1><Copy text="Planung, die zu deinem Alltag passt."/></h1><p><Copy text="Spieltag und Reisemodus beeinflussen dein Training, wenn du sie hier einträgst."/></p><Link className="bd-text-link" href="/training"><Copy text="Zurück zu Training"/></Link></header><ContextClient/></main>;
}
