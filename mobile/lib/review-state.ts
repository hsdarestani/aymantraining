export type JournalDay = {
  date: string; flow: string|null; symptoms: string[]; energy: number|null;
  mood: number|null; discomfort: number|null; planChoice: "AS_PLANNED"|"EASIER"|"REST";
};

// The read model includes server metadata which the strict PUT endpoint rejects.
export function journalFields({date,flow,symptoms,energy,mood,discomfort,planChoice}: JournalDay): JournalDay {
  return {date,flow,symptoms,energy,mood,discomfort,planChoice};
}

export function shiftDay(day: string, delta: number) {
  const utc = new Date(day+"T00:00:00Z");
  utc.setUTCDate(utc.getUTCDate()+delta);
  return utc.toISOString().slice(0,10);
}

export function countSets(exercises: {exerciseId:string;targetSets:number}[], sets: Record<string,{done?:boolean}>) {
  let total=0, completed=0;
  const counts=exercises.map(({exerciseId,targetSets})=>{
    let done=0;
    for(let i=1;i<=targetSets;i++) if(sets[exerciseId+":"+i]?.done) done++;
    completed+=done;
    total+=targetSets;
    return done;
  });
  return {counts,total,completed};
}
