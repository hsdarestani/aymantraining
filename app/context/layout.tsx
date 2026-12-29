import {MemberGuard} from "../layout-guard";

export default function ContextLayout({children}:{children:React.ReactNode}) {
  return <MemberGuard>{children}</MemberGuard>;
}
