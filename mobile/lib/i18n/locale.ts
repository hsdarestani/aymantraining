import {useSyncExternalStore} from 'react';
import * as SecureStore from 'expo-secure-store';
import english from './en.json';
export type Locale='de'|'en';
let locale:Locale='de';const listeners=new Set<()=>void>();
export function currentLocale(){return locale}
export function translate(text:string){if(locale==='de')return text;const trimmed=text.trim(),value=(english as Record<string,string>)[trimmed];if(value!==undefined)return text.replace(trimmed,()=>value);

 const patterns:[RegExp,(...parts:string[])=>string][]=[
  [/^Guten Morgen(?:, (.+))?$/,(_,name)=>name ? `Good morning, ${name}` : "Good morning"],
  [/^(?:Regeneration (\d+) Prozent\. )?Heute: (.+)\.$/,(_,recovery,plan)=>
    (recovery ? `Recovery ${recovery} percent. ` : "") + `Today: ${plan==="Regeneration und Beständigkeit" ? "recovery and consistency" : plan}.`],
  [/^In etwa 1 Stunde: (.+)\. Deine Konkurrenz trainiert schon\.$/,(_,workout)=>`In about one hour: ${workout}.`],
  [/^Du liegst ungefähr (\d+(?:,\d+)?) l unter deinem Tagesziel\.$/,(_,volume)=>`You are about ${volume.replace(",",".")} L short of your daily target.`],
  [/^Morgen steht (.+) an\. Heute bewusst früher runterfahren\.$/,(_,workout)=>`${workout} is scheduled for tomorrow. Take time to wind down earlier tonight.`],
  [/^Score ([+-]?\d+) %\. Öffne deinen Wochenreport\.$/,(_,score)=>`Score ${score}%. View your weekly report.`],
  [/^Neues Abzeichen: (.+)\.$/,(_,badge)=>`New badge: ${badge}.`],
  [/^Dein Test „(.+)“ ist fällig\.$/,(_,test)=>`Your test “${test}” is due.`],
  [/^Dein Trainer hat dein Video bei (\d+:\d+) kommentiert\.$/,(_,time)=>`Your coach commented on your video at ${time}.`],
  [/^(\d+) Wdh\.?$/,(_,count)=>`${count} reps`],
  [/^REGENERATION (\d+|Keine Angabe)$/,(_,a)=>`RECOVERY ${a==='Keine Angabe'?'No data':a}`],
  [/^(.*) · Tag (\d+)$/,(_,a,b)=>`${a} · Day ${b}`],
  [/^(\d+) Übungen importiert(?: · (\d+) Hinweise)?\.$/,(_,a,b)=>`${a} exercises imported${b?` · ${b} notices`:""}.`],
  [/^Training (\d+) von (\d+)$/,(_,a,b)=>`Workouts ${a} of ${b}`],
  [/^Training (\d+)\/(\d+)$/,(_,a,b)=>`Workouts ${a}/${b}`],
  [/^Leistungswert ([+-]?\d+) Prozent$/,(_,a)=>`Performance score ${a} percent`],
  [/^Leistungswert ([+-]?\d+)%$/,(_,a)=>`Performance score ${a}%`],
  [/^Beständigkeit (\d+|Keine Angabe)$/,(_,a)=>`Consistency ${a==='Keine Angabe'?'Not available':a}`],
  [/^Regeneration (\d+|Keine Angabe)$/,(_,a)=>`Recovery ${a==='Keine Angabe'?'Not available':a}`],
  [/^Schlaf im Schnitt (\d+(?:[.,]\d+)? Stunden|Keine Angabe)$/,(_,a)=>`Average sleep ${a==='Keine Angabe'?'Not available':a.replace(' Stunden',' hours')}`],
  [/^Schlaf Ø (\d+(?:[.,]\d+)?|Keine Angabe) h$/,(_,a)=>`Average sleep ${a==='Keine Angabe'?'Not available':a+' h'}`]
 ];
 for(const [pattern,format] of patterns){const match=trimmed.match(pattern);if(match)return text.replace(trimmed,()=>format(...match))}
return text}

export function useLocale(){return useSyncExternalStore(cb=>{listeners.add(cb);return ()=>listeners.delete(cb)},()=>locale,()=>locale)}
export async function setLocale(value:Locale){locale=value;listeners.forEach(cb=>cb());await Promise.all([SecureStore.setItemAsync('bd_locale',value),SecureStore.setItemAsync('bd_locale_pending','1')])}
export async function localePendingSync(){return (await SecureStore.getItemAsync('bd_locale_pending'))==='1'}
export async function markLocaleSynced(){await SecureStore.deleteItemAsync('bd_locale_pending')}
export async function applyServerLocale(value:Locale){if(value!==locale){locale=value;listeners.forEach(cb=>cb())}await SecureStore.setItemAsync('bd_locale',value)}
export async function restoreLocale(){const value=await SecureStore.getItemAsync('bd_locale');if(value==='en'||value==='de'){locale=value;listeners.forEach(cb=>cb())}}
