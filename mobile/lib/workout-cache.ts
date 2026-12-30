import AsyncStorage from "@react-native-async-storage/async-storage";
import {api,ApiError} from "./api";
import {getSession,getSessionUser} from "./session";

// Only the signed-in owner's previously fetched training data may be shown offline.
// Never fall back to cached data for an authentication/permission/not-found response.
const PREFIX="bd_workout_cache_v1:";
type Scope={key:string;token:string};
async function scope():Promise<Scope|null>{
 const [user,token]=await Promise.all([getSessionUser(),getSession()]);
 return user&&token?{key:PREFIX+encodeURIComponent(user)+":",token}:null;
}
async function active(owner:Scope){const current=await scope();return current?.key===owner.key&&current.token===owner.token;}
async function read<T>(owner:Scope,path:string):Promise<T|null>{
 try{return JSON.parse((await AsyncStorage.getItem(owner.key+path))||"null") as T|null;}catch{return null;}
}
async function write<T>(owner:Scope,path:string,data:T){if(await active(owner))await AsyncStorage.setItem(owner.key+path,JSON.stringify(data));}
export function transient(error:unknown){return !(error instanceof ApiError)||error.status===408||error.status>=500;}
export async function cachedTraining<T extends {workouts:{id:string}[]}>(path="/api/workouts?history=1"){
 const owner=await scope();if(!owner)throw new Error("Nicht angemeldet.");
 try{const data=await api<T>(path,{headers:{authorization:"Bearer "+owner.token}});if(!await active(owner))throw new Error("Nicht angemeldet.");await write(owner,path,data).catch(()=>undefined);return {data,offline:false};}
 catch(error){if(!transient(error)||!await active(owner))throw error;const data=await read<T>(owner,path);if(!data||!await active(owner))throw error;return {data,offline:true};}
}
type WorkoutResponse={workout:{id:string;sets:any[];startedAt?:string|null;completedAt?:string|null};previousSets?:Record<string,any>};
export async function cachedWorkout(id:string){
 const owner=await scope();if(!owner)throw new Error("Nicht angemeldet.");const path=`/api/workouts/${id}`;
 try{const data=await api<WorkoutResponse>(path,{headers:{authorization:"Bearer "+owner.token}});if(!await active(owner))throw new Error("Nicht angemeldet.");await write(owner,path,data).catch(()=>undefined);return {data,offline:false};}
 catch(error){if(!transient(error)||!await active(owner))throw error;let data=await read<WorkoutResponse>(owner,path);if(!data){const list=await read<{workouts:WorkoutResponse["workout"][]}>(owner,"/api/workouts?history=1");const workout=list?.workouts.find(w=>w.id===id);if(workout)data={workout,previousSets:{}};}if(!data||!await active(owner))throw error;return {data,offline:true};}
}
export async function cacheSavedSet(id:string,ownerToken:string|null,workout:WorkoutResponse["workout"],previousSets:Record<string,any>,set:any){
 const owner=await scope();if(!owner||owner.token!==ownerToken)return;
 const path=`/api/workouts/${id}`;const prior=await read<WorkoutResponse>(owner,path);const base=prior?.workout??workout;
 const sets=[...base.sets.filter(s=>s.exerciseId!==set.exerciseId||s.setNumber!==set.setNumber),set];
 await write(owner,path,{workout:{...base,sets},previousSets:prior?.previousSets??previousSets});
}
