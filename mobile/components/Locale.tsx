import { useAppearance } from "../theme";
import React from 'react';
import { useSegments } from 'expo-router';
import { Alert,Text,TextInput,TextInputProps,Pressable } from 'react-native';
import { useLocale,translate,setLocale,markLocaleSynced } from '../lib/i18n/locale';
import { getSession } from "../lib/session";
import { api } from '../lib/api';
import { BrandInput } from './BrandInput';
export function Copy({text}:{text:React.ReactNode}){useLocale();return <Text>{typeof text==='string'?translate(text):text}</Text>}
export const LocalizedTextInput=React.forwardRef<TextInput,TextInputProps>((props,ref)=>{useLocale();return <BrandInput {...props} ref={ref} placeholder={props.placeholder?translate(props.placeholder):undefined} accessibilityLabel={props.accessibilityLabel?translate(props.accessibilityLabel):undefined}/>});
LocalizedTextInput.displayName='LocalizedTextInput';
export function LanguagePicker({inline=false}:{inline?:boolean}){const {C}=useAppearance();const locale=useLocale();const segments=useSegments();if(segments[0]==='(tabs)'&&!inline)return null;return <Pressable accessibilityRole="button" accessibilityLabel={locale==='de'?"Aktuelle Sprache Deutsch. Zu Englisch wechseln":"Current language English. Switch to German"} onPress={()=>{const value=locale==='de'?'en':'de';void setLocale(value).then(async()=>{if(!await getSession())return markLocaleSynced(); return api('/api/profile',{method:'PATCH',body:JSON.stringify({locale:value})}).then(()=>markLocaleSynced())}).catch(()=>Alert.alert(translate('Synchronisierung fehlgeschlagen'),translate('Die Sprache wurde auf diesem Gerät geändert. Die Kontosynchronisierung wird später erneut versucht.')))}} style={[{paddingHorizontal:12,paddingVertical:10,backgroundColor:C.panel,borderRadius:9,borderWidth:1,borderColor:C.line},!inline&&{position:'absolute',top:52,right:16,zIndex:100}]}><Text style={{color:C.volt,fontFamily:"Manrope",fontSize:15}}>{locale==='de'?'DE':'EN'}</Text></Pressable>}
export function ExerciseName({exercise}:{exercise:{nameDe:string;nameEn?:string|null}}){const locale=useLocale();return <Text>{locale==='en'&&exercise.nameEn?exercise.nameEn:exercise.nameDe}</Text>}
export function LocalizedValue({value,format='toLocaleString',options}:{value:any;format?:string;options?:any}){const locale=useLocale();return <Text>{value?.[format]?.(locale==='en'?'en-GB':'de-DE',options)??''}</Text>}
