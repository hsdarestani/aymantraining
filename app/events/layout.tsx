import {MemberGuard} from "../layout-guard";

export default function EventsLayout({children}:{children:React.ReactNode}) {
  return <MemberGuard>{children}</MemberGuard>;
}
