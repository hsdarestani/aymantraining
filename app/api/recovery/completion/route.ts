import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "../../../../lib/db";
import {errorJson,isSameOrigin,requireApiUser} from "../../../../lib/http";
import {localDateKey} from "../../../../lib/daily-profile";

const schema=z.object({date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),completed:z.boolean()}).strict();

export async function POST(request:Request){
  if(!isSameOrigin(request))return errorJson("Ungültige Anfrage.",403);
  const user=await requireApiUser();
  if(!user)return errorJson("Nicht angemeldet.",401);
  const parsed=schema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return errorJson("Ungültige Anfrage.",422);
  const day=localDateKey(new Date(),user.timezone||"Europe/Berlin");
  if(parsed.data.date!==day)return errorJson("Der Tag hat gewechselt. Bitte aktualisieren.",409);
  const date=new Date(day+"T00:00:00Z");
  const userId=user.id;
  if(parsed.data.completed){
    await prisma.dailyRecoveryCompletion.upsert({
      where:{userId_date:{userId,date}},
      create:{userId,date},
      update:{}
    });
  }else await prisma.dailyRecoveryCompletion.deleteMany({where:{userId,date}});
  return NextResponse.json({ok:true,date:day,activeRecoveryCompleted:parsed.data.completed},{headers:{"cache-control":"private, no-store"}});
}
