export type EvidenceKind="score"|"test"|"measurement"|"record"|"workout"|"award";
export type EvidenceValue={label?:string;value:number;unit:string};
export type Evidence={id:string;kind:EvidenceKind;title:string;date:string;dateOnly?:boolean;values:EvidenceValue[]};
export const evidenceLabels:Record<EvidenceKind,string>={score:"BD Score",test:"Leistungstests",measurement:"Körperwerte",record:"Persönliche Rekorde",workout:"Training",award:"Meilensteine"};
const measured=(value:unknown):value is number=>typeof value==="number"&&Number.isFinite(value);
export const bodyFields=[["weightKg","Gewicht","kg"],["waistCm","Taille","cm"],["chestCm","Brust","cm"],["bodyFat","Körperfett","%"]] as const;
export type BodyEntry={id:string;date:string;weightKg?:number|null;waistCm?:number|null;chestCm?:number|null;bodyFat?:number|null};
export function bodyValues(row:BodyEntry):EvidenceValue[]{
 return bodyFields.flatMap(([key,label,unit])=>measured(row[key])?[{label,value:row[key]!,unit}]:[]);
}
export function createEvidence(input:{
 scores?:{date:string;total:number;completeness?:number}[];
 tests?:{id:string;name:string;completedAt:string|null;results:{metric?:string;value:number;unit:string}[]}[];
 body?:BodyEntry[];
 records?:{exerciseId:string;exerciseName:string;achievedAt:string;value:number;unit:string}[];
 workouts?:{id:string;title:string;completedAt:string|null}[];
 awards?:{id:string;title:string;achievedAt:string}[];
}):Evidence[]{
 return [
  ...(input.scores??[]).filter(s=>measured(s.total)&&s.completeness!==0).map(s=>({id:s.date,kind:"score" as const,title:"BD Score",date:s.date,dateOnly:true,values:[{value:s.total,unit:"Punkte"}]})),
  ...(input.tests??[]).flatMap(t=>t.completedAt?[{id:t.id,kind:"test" as const,title:t.name,date:t.completedAt,values:t.results.filter(r=>measured(r.value)).map(r=>({label:r.metric,value:r.value,unit:r.unit}))}]:[]),
  ...(input.body??[]).flatMap(b=>bodyValues(b).length?[{id:b.id,kind:"measurement" as const,title:"Körperwerte",date:b.date,dateOnly:true,values:bodyValues(b)}]:[]),
  ...(input.records??[]).filter(r=>measured(r.value)).map(r=>({id:r.exerciseId,kind:"record" as const,title:r.exerciseName,date:r.achievedAt,values:[{value:r.value,unit:r.unit}]})),
  ...(input.workouts??[]).flatMap(w=>w.completedAt?[{id:w.id,kind:"workout" as const,title:w.title,date:w.completedAt,values:[]}]:[]),
  ...(input.awards??[]).map(a=>({id:a.id,kind:"award" as const,title:a.title,date:a.achievedAt,values:[]}))
 ];
}
export function filterEvidence(items:Evidence[],kind:EvidenceKind|"all",days:number,today:string,timeZone:string){
 const min=new Date(Date.parse(today+"T00:00:00Z")-(days-1)*86400000).toISOString().slice(0,10);
 const local=new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"});
 return items.filter(item=>{
  if(kind!=="all"&&item.kind!==kind)return false;
  const time=Date.parse(item.date);
  if(!Number.isFinite(time))return false;
  const parts=local.formatToParts(new Date(time));
  const part=(type:string)=>parts.find(p=>p.type===type)?.value;
  const day=item.dateOnly?item.date.slice(0,10):part("year")+"-"+part("month")+"-"+part("day");
  return day<=today&&(!days||day>=min);
 }).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.kind.localeCompare(b.kind)||a.id.localeCompare(b.id));
}
