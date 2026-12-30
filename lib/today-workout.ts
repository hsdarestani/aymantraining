import {localDateKey} from "./daily-profile";

type Session={scheduledAt:Date|null;startedAt:Date|null;completedAt?:Date|null};
export function selectTodayWorkout<T extends Session>(sessions:readonly T[],date:string,timeZone:string):T|null{
 const available=sessions.filter(w=>!w.completedAt&&((w.scheduledAt&&localDateKey(w.scheduledAt,timeZone)===date)||(!w.scheduledAt&&w.startedAt&&localDateKey(w.startedAt,timeZone)===date)));
 return available.find(w=>w.startedAt!==null)??available[0]??null;
}
