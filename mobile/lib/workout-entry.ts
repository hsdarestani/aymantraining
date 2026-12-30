export type SetDraft = {weightKg?:string;reps?:string;durationS?:string;rpe?:string;done?:boolean;queued?:boolean};
export type SetPayload = {exerciseId:string;setNumber:number;weightKg?:number|null;reps?:number;durationS?:number;rpe?:number|null};
export function isBodyweight(equipment:string|null|undefined){
  return !equipment?.trim() || /^(keine|kein|none|bodyweight|eigengewicht)$/i.test(equipment.trim());
}
export function setPayload(exerciseId:string,setNumber:number,x:SetDraft,timed=false):SetPayload|null {
  const reps=Number(timed?x.durationS:x.reps),weight=x.weightKg?.trim()?Number(x.weightKg.replace(",",".")):undefined,rpe=x.rpe?.trim()?Number(x.rpe):undefined;
  if(!Number.isInteger(reps)||reps<=0||reps>(timed?86400:1000)||weight!==undefined&&(!Number.isFinite(weight)||weight<0||weight>1000)||rpe!==undefined&&(!Number.isInteger(rpe)||rpe<1||rpe>10))return null;
  return {exerciseId,setNumber,...(timed?{durationS:reps}:{reps}),weightKg:weight??null,rpe:rpe??null};
}
export function draftFromSaved(value:{weightKg?:number|null;reps?:number|null;rpe?:number|null;durationS?:number|null;distanceM?:number|null},queued=false):SetDraft{
  return {weightKg:String(value.weightKg??""),reps:String(value.reps??""),durationS:String(value.durationS??""),rpe:String(value.rpe??""),done:(value.reps??0)>0||(value.durationS??0)>0||(value.distanceM??0)>0,queued};
}
export function sameDraft(a:SetDraft|undefined,b:SetDraft){return a?.reps===b.reps&&a?.durationS===b.durationS&&a?.weightKg===b.weightKg&&a?.rpe===b.rpe;}
export function formatElapsed(start:number,end:number){const seconds=Math.max(0,Math.floor((end-start)/1000));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;}
