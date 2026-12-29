import {MemberGuard} from "../layout-guard";

export default function ProfileLayout({children}:{children:React.ReactNode}) {
  return <MemberGuard>{children}</MemberGuard>;
}
