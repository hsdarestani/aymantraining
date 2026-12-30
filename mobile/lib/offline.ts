import AsyncStorage from "@react-native-async-storage/async-storage";
import {api} from "./api";
import {getSession,getSessionUser} from "./session";
export type OutboxItem={id:string;path:string;body:unknown;createdAt:number;method?:"POST"|"PATCH"};
let pending:Promise<unknown>=Promise.resolve();
function serialized<T>(work:()=>Promise<T>):Promise<T>{const next=pending.then(work,work);pending=next.catch(()=>undefined);return next}
async function read(key:string):Promise<OutboxItem[]>{try{const raw=await AsyncStorage.getItem(key);const items=raw?JSON.parse(raw):[];return Array.isArray(items)?items:[]}catch{return[]}}
async function session(){const [userId,token]=await Promise.all([getSessionUser(),getSession()]);return userId&&token?{key:`bd_native_outbox_v2:${userId}`,token}:null}
type Owner=NonNullable<Awaited<ReturnType<typeof session>>>;
async function active(owner:Owner){const current=await session();return current?.key===owner.key&&current.token===owner.token;}
function action(item:OutboxItem){return (item.body as {action?:string})?.action;}
export async function enqueue(path:string,body:unknown,expectedToken?:string,method:"POST"|"PATCH"="POST"){
 const owner=await session();if(!owner||expectedToken&&owner.token!==expectedToken)throw new Error("Bitte melde dich erneut an.");
 return serialized(async()=>{
  const items=await read(owner.key),item={id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,path,body,createdAt:Date.now(),method};
  if(method==="PATCH"&&items.some(old=>old.path===path&&old.method==="PATCH"&&action(old)===action(item)))return items.length;
  items.push(item);await AsyncStorage.setItem(owner.key,JSON.stringify(items));return items.length;
 });
}
export async function getOutbox():Promise<OutboxItem[]>{const owner=await session();return owner?serialized(()=>read(owner.key)):[]}
export async function cancelQueuedCompletion(path:string,expectedToken:string){
 const owner=await session();if(!owner||owner.token!==expectedToken)return false;
 return serialized(async()=>{if(!await active(owner))return false;const items=await read(owner.key);const keep=items.filter(item=>!(item.path===path&&item.method==="PATCH"&&action(item)==="complete"));if(keep.length===items.length)return false;await AsyncStorage.setItem(owner.key,JSON.stringify(keep));return true;});
}
export async function flushOutbox(){
 const owner=await session();if(!owner)return {sent:0,remaining:0,error:undefined};
 return serialized(async()=>{
  const items=await read(owner.key);let sent=0,error:string|undefined;
  for(const item of items){
   if(!await active(owner))break;
   try{await api(item.path,{method:item.method??"POST",headers:{authorization:`Bearer ${owner.token}`},body:JSON.stringify(item.body)});sent++;await AsyncStorage.setItem(owner.key,JSON.stringify(items.slice(sent)));}
   catch(e){error=e instanceof Error?e.message:undefined;break}
  }
  return {sent,remaining:items.length-sent,error};
 });
}
