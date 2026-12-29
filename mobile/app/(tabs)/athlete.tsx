import { Redirect } from "expo-router";

/** Legacy deep link. Profile is available from the global top-right action. */
export default function AthleteLegacyRoute() {
  return <Redirect href="/profile"/>;
}
