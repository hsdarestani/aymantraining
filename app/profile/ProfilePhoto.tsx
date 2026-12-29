"use client";
import {useRef,useState} from "react";
import {Copy,useT} from "../components/Locale";
export default function ProfilePhoto({initial}:{initial:string|null}){
 const [photo,setPhoto]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const file=useRef<HTMLInputElement>(null),t=useT();
 async function change(method:"PUT"|"DELETE",image?:File){
  setBusy(true);setError("");try{
   const body=image?new FormData():undefined;if(body&&image)body.append("file",image);
   const response=await fetch("/api/profile/photo",{method,body}),data=await response.json();
   if(!response.ok)throw new Error(data.error||"Profilbild konnte nicht gespeichert werden.");
   setPhoto(method==="DELETE"?null:data.photo.updatedAt);
  }catch(e){setError(e instanceof Error?e.message:"Profilbild konnte nicht gespeichert werden.");}
  finally{setBusy(false);if(file.current)file.current.value="";}
 }
 return <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",marginBlock:"12px"}}>
  {photo&&<img src={"/api/profile/photo?image=1&v="+encodeURIComponent(photo)} alt={t("Profilbild")} width={80} height={80} style={{borderRadius:"50%",objectFit:"cover"}}/>}
  <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e=>{const image=e.target.files?.[0];if(image)void change("PUT",image);}}/>
  <button type="button" className="tag" disabled={busy} onClick={()=>file.current?.click()}><Copy text={photo?"Profilbild ändern":"Profilbild hinzufügen"}/></button>
  {photo&&<button type="button" className="tag" disabled={busy} onClick={()=>void change("DELETE")}><Copy text="Profilbild entfernen"/></button>}
  {busy&&<span role="status"><Copy text="Wird geladen…"/></span>}{error&&<p role="alert">{t(error)}</p>}
 </div>;
}
