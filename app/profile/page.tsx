import ProfilePhoto from "./ProfilePhoto";
import {prisma} from "../../lib/db";
import Link from "next/link";
import {requireUser} from "../../lib/auth";
import {Copy} from "../components/Locale";

export const dynamic = "force-dynamic";

/** Personal account surface. Product functions live in the five main areas. */
export default async function ProfilePage() {
  const user = await requireUser();
  const photo=await prisma.profilePhoto.findUnique({where:{userId:user.id},select:{updatedAt:true}});
  return <main className="bd-field bd-account" data-bd-screen="profile">
    <header className="bd-account-head">
      <span className="bd-kicker"><Copy text="PROFIL"/></span>
      <h1>{user.name || <Copy text="Dein Profil"/>}</h1>
      <p><Copy text="Persönliche Daten und Einstellungen."/></p>
    </header>
    <section className="bd-account-grid">
      <article className="panel">
        <span className="eyebrow"><Copy text="PERSÖNLICHE DATEN"/></span>
        <ProfilePhoto initial={photo?.updatedAt.toISOString()??null}/>
        <dl className="bd-account-facts">
          <div><dt><Copy text="Name"/></dt><dd>{user.name || "—"}</dd></div>
          <div><dt><Copy text="E-Mail"/></dt><dd>{user.email}</dd></div>
          <div><dt><Copy text="Mitgliedschaft"/></dt><dd>{user.subscriptionTier}</dd></div>
        </dl>
        <Link href="/settings" className="bd-action"><Copy text="PROFIL UND EINSTELLUNGEN ÖFFNEN"/><span className="bd-action-mark" aria-hidden="true"/></Link>
      </article>
      <article className="panel">
        <span className="eyebrow"><Copy text="DEINE BEREICHE"/></span>
        <h2><Copy text="Alles an seinem Ort."/></h2>
        <p><Copy text="Training, Performance, Recovery und Coach findest du in der Hauptnavigation."/></p>
        <div className="bd-field-links">
          <Link href="/performance"><Copy text="Performance"/></Link>
          <Link href="/recovery"><Copy text="Recovery"/></Link>
          <Link href="/coach"><Copy text="Coach"/></Link>
        </div>
      </article>
    </section>
  </main>;
}
