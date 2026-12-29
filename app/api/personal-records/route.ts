import {NextResponse} from "next/server";
import {requireApiUser,errorJson} from "../../../lib/http";
import {getPersonalRecords} from "../../../lib/personal-records";

export async function GET(){
  const user=await requireApiUser();
  if(!user)return errorJson("Nicht angemeldet.",401);
  const records=await getPersonalRecords(user.id,24);
  return NextResponse.json({ok:true,records:records.map(record=>({...record,achievedAt:record.achievedAt.toISOString()}))},{headers:{"cache-control":"private, no-store"}});
}
