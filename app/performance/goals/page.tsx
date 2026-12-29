import Link from "next/link";
import {requireUser} from "../../../lib/auth";
import {Copy} from "../../components/Locale";
import ContextClient from "../../context/ContextClient";
export const dynamic="force-dynamic";
export default async function GoalsPage(){
 await requireUser();
 return <main className="bd-field bd-context"><header className="bd-context-head"><h1><Copy text="Zielwert und Zieldatum"/></h1><Link className="bd-text-link" href="/performance"><Copy text="Performance"/></Link></header><ContextClient section="performance"/></main>;
}
