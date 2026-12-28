import {prisma} from "./db";

export type PersonalRecord = {exerciseId:string; exerciseName:string; value:number; unit:string; achievedAt:Date};

/** Returns recorded bests only. No demo or inferred records are created. */
export async function getPersonalRecords(userId:string, take=12):Promise<PersonalRecord[]> {
  const rows = await prisma.setLog.findMany({
    where:{workout:{userId,completedAt:{not:null}}},
    include:{exercise:true,workout:{select:{completedAt:true}}},
    orderBy:{completedAt:"desc"},take:5000,
  });
  const best = new Map<string, PersonalRecord>();
  for (const row of rows) {
    const unit = row.reps != null ? "Wdh." : row.durationS != null ? "Sek." : row.distanceM != null ? "m" : "kg";
    const value = row.reps != null ? (row.weightKg ?? 0) * row.reps : row.durationS ?? row.distanceM ?? row.weightKg;
    if (value == null || value <= 0) continue;
    const current = best.get(row.exerciseId);
    if (!current || value > current.value) best.set(row.exerciseId,{exerciseId:row.exerciseId,exerciseName:row.exercise.nameDe,value,unit,achievedAt:row.completedAt});
  }
  return [...best.values()].sort((a,b)=>b.achievedAt.getTime()-a.achievedAt.getTime()).slice(0,take);
}
