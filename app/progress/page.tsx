import {redirect} from "next/navigation";

export const dynamic = "force-dynamic";

/** Legacy alias. Performance is the single primary location for this surface. */
export default function ProgressAlias() {
  redirect("/performance");
}
