import {MemberGuard} from "../layout-guard";

export default function RecoveryLayout({children}:{children:React.ReactNode}) {
  return <MemberGuard>{children}</MemberGuard>;
}
