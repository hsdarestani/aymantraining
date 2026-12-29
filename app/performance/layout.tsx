import {MemberGuard} from "../layout-guard";

export default function PerformanceLayout({children}:{children:React.ReactNode}) {
  return <MemberGuard>{children}</MemberGuard>;
}
