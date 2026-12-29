import {MemberGuard} from "../layout-guard";

export default function DailyCheckLayout({children}:{children:React.ReactNode}){
  return <MemberGuard>{children}</MemberGuard>;
}
