export type ProgressPhoto={id:string;createdAt:string;captureOrientation:string|null;coachVisible:boolean};
export const perspectives=["FRONT","SIDE","BACK"] as const;
export type Perspective=typeof perspectives[number];
export function comparablePhotos(items:ProgressPhoto[],orientation:Perspective){
 return items.filter(p=>p.captureOrientation===orientation&&Number.isFinite(Date.parse(p.createdAt))).sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt));
}
export function comparisonPair(items:ProgressPhoto[],orientation:Perspective,beforeId:string,afterId:string){
 const group=comparablePhotos(items,orientation);if(group.length<2)return null;
 const before=group.find(p=>p.id===beforeId)??group[0];
 const after=group.find(p=>p.id===afterId&&p.id!==before.id)??group.filter(p=>p.id!==before.id).at(-1)!;
 return {before,after,days:Math.round(Math.abs(Date.parse(after.createdAt)-Date.parse(before.createdAt))/86400000)};
}
