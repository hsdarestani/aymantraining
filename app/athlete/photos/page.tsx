import {redirect} from "next/navigation";

export const dynamic="force-dynamic";

/** Legacy alias. Guided progress photos belong under Performance → Body. */
export default function AthletePhotosAlias(){
 redirect("/performance/body/photos");
}
