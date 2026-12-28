import {redirect} from "next/navigation";

export const dynamic = "force-dynamic";

/** Digital Twin now has one canonical home in the Performance hub. */
export default function AthletePage() {
  redirect("/performance");
}
