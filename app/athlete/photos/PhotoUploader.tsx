"use client";
import {useEffect,useRef,useState} from "react";
import {Copy} from "../../components/Locale";

type Orientation="FRONT"|"SIDE"|"BACK";
export default function PhotoUploader(){
 const [status,setStatus]=useState("");
 const [busy,setBusy]=useState(false);
 const [orientation,setOrientation]=useState<Orientation>("FRONT");
 const [coachVisible,setCoachVisible]=useState(false);
 const [cameraOpen,setCameraOpen]=useState(false),[cameraReady,setCameraReady]=useState(false),[cameraAspect,setCameraAspect]=useState(3/4);
 const video=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),generation=useRef(0);
 function closeCamera(){generation.current++;stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;setCameraOpen(false);setCameraReady(false);}
 useEffect(()=>()=>{generation.current++;stream.current?.getTracks().forEach(track=>track.stop());},[]);
 useEffect(()=>{if(cameraOpen&&video.current&&stream.current){video.current.srcObject=stream.current;void video.current.play().catch(()=>undefined);}},[cameraOpen]);
 async function openCamera(){
  setStatus("");const attempt=++generation.current;
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new Error("Kamera nicht verfügbar.");
   const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:720},height:{ideal:1280}},audio:false});
   if(attempt!==generation.current){media.getTracks().forEach(track=>track.stop());return;}
   stream.current=media;setCameraOpen(true);
  }catch{if(attempt===generation.current)setStatus("Kamera nicht verfügbar. Du kannst ein Bild auswählen.");}
 }
 async function upload(files:File[]|FileList|null){
  if(!files?.length||busy)return;
  setBusy(true);setStatus("");
  try{
   const consent=await fetch("/api/consent",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"media_processing",version:"1.0",granted:true})});
   if(!consent.ok)throw new Error("Upload fehlgeschlagen");
   let done=0;
   for(const file of Array.from(files)){
    const form=new FormData();form.append("kind","PROGRESS_PHOTO");form.append("file",file);form.append("captureOrientation",orientation);form.append("coachVisible",String(coachVisible));
    const res=await fetch("/api/media",{method:"POST",body:form});
    if(!res.ok)throw new Error((await res.json().catch(()=>null))?.error||"Upload fehlgeschlagen");done++;
   }
   setStatus(String(done));closeCamera();window.location.reload();
  }catch(e:any){setStatus(e?.message||"Upload fehlgeschlagen")}
  finally{setBusy(false)}
 }
 async function capture(){
  const source=video.current;if(!source||!source.videoWidth||!source.videoHeight||busy)return;
  const canvas=document.createElement("canvas"),ratio=Math.min(1,1600/Math.max(source.videoWidth,source.videoHeight));canvas.width=Math.round(source.videoWidth*ratio);canvas.height=Math.round(source.videoHeight*ratio);
  const context=canvas.getContext("2d");if(!context)return;context.drawImage(source,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",.88));if(!blob){setStatus("Foto konnte nicht gespeichert werden.");return;}
  await upload([new File([blob],"fortschritt-"+orientation.toLowerCase()+".jpg",{type:"image/jpeg"})]);
 }
 return <div className="panel">
  <span className="eyebrow"><Copy text="PRIVATE ATHLETENFOTOS"/></span>
  <h2><Copy text="Fotos für dein Athlete Profil"/></h2>
  <p className="muted"><Copy text="Für vergleichbare Fortschritte fotografiere dich in derselben Position."/></p>
  <div className="bd-photo-options">
   <label><Copy text="Perspektive"/><select disabled={busy} value={orientation} onChange={e=>setOrientation(e.target.value as Orientation)}><option value="FRONT"><Copy text="Vorne"/></option><option value="SIDE"><Copy text="Seite"/></option><option value="BACK"><Copy text="Hinten"/></option></select></label>
   <label className="bd-photo-visibility"><input disabled={busy} type="checkbox" checked={coachVisible} onChange={e=>setCoachVisible(e.target.checked)}/><span><Copy text="Für meinen Coach freigeben"/></span></label>
  </div>
  {cameraOpen?<div style={{marginTop:12}}>
   <div style={{position:"relative",maxWidth:480,aspectRatio:cameraAspect,background:"#101210",overflow:"hidden"}}>
    <video ref={video} muted playsInline autoPlay onLoadedMetadata={event=>{const frame=event.currentTarget;if(frame.videoWidth&&frame.videoHeight)setCameraAspect(frame.videoWidth/frame.videoHeight);setCameraReady(true);}} style={{width:"100%",height:"100%",objectFit:"contain"}}/>
    <div aria-hidden="true" style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
     <div style={{height:"16%",width:orientation==="SIDE"?"13%":"18%",border:"2px solid #D0FF00",borderRadius:"50%"}}/>
     <div style={{height:"37%",width:orientation==="SIDE"?"21%":"35%",border:"2px solid #D0FF00",borderRadius:"36%"}}/>
     <div style={{height:"25%",width:orientation==="SIDE"?"14%":"24%",borderLeft:"2px solid #D0FF00",borderRight:"2px solid #D0FF00"}}/>
    </div>
   </div>
   <p className="muted"><Copy text={orientation==="FRONT"?"Blick zur Kamera.":orientation==="SIDE"?"Seitlich zur Kamera stehen.":"Rücken zur Kamera."}/> <Copy text="Silhouette ausrichten und möglichst gleich beleuchten."/></p>
   <button type="button" className="primary compact" disabled={!cameraReady||busy} onClick={()=>void capture()}><Copy text="FOTO AUFNEHMEN"/></button>
   <button type="button" className="tag" disabled={busy} onClick={closeCamera}><Copy text="Kamera schließen"/></button>
  </div>:<button type="button" className="primary compact" style={{marginTop:12}} disabled={busy} onClick={()=>void openCamera()}><Copy text="Kamera öffnen"/></button>}
  <label className="tag" style={{display:"inline-flex",cursor:"pointer",marginTop:12}}>
   <Copy text={busy?"WIRD HOCHGELADEN…":"FOTOS AUSWÄHLEN"}/>
   <input disabled={busy} hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>upload(e.target.files)}/>
  </label>
  {status?<p className="muted" role="status" style={{marginTop:10}}>{/^\d+$/.test(status)?<><Copy text="HOCHGELADEN"/>: {status}</>:<Copy text={status}/>}</p>:null}
 </div>;
}
