"use client";
import {Copy,LanguagePicker,LocalizedElement} from "./Locale";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useId,useRef,useState,type MouseEvent} from "react";

type IconName="home"|"training"|"progress"|"recovery"|"coach"|"athlete"|"menu"|"close"|"back";
function Icon({name}:{name:IconName}){
  const common={width:21,height:21,viewBox:"0 0 24 24","aria-hidden":true as const,fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
  if(name==="home")return <svg {...common}><path d="M3.5 10.8 12 3.8l8.5 7v9.4h-6v-6.3h-5v6.3h-6z"/></svg>;
  if(name==="training")return <svg {...common}><path d="M6 8v8M3.5 9.5v5M18 8v8M20.5 9.5v5M6 12h12"/></svg>;
  if(name==="progress")return <svg {...common}><path d="M4 18V9M10 18V5M16 18v-7M22 18V3"/><path d="M3 20h20"/></svg>;
  if(name==="recovery")return <svg {...common}><path d="M2 12h5l3-8 4 16 3-8h5"/></svg>;
  if(name==="coach")return <svg {...common}><path d="M7.5 18.5 4 20l1.4-3.5A8 8 0 1 1 7.5 18.5Z"/><path d="M8.5 10.5h7M8.5 14h4"/></svg>;
  if(name==="athlete")return <svg {...common}><circle cx="12" cy="7" r="3.2"/><path d="M5.5 21c.7-4 3-6.2 6.5-6.2s5.8 2.2 6.5 6.2"/></svg>;
  if(name==="close")return <svg {...common}><path d="m6 6 12 12M18 6 6 18"/></svg>;
  if(name==="back")return <svg {...common}><path d="m15 18-6-6 6-6"/></svg>;
  return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16"/></svg>;
}

const items=[
  ["/dashboard","HEUTE","home"],
  ["/training","TRAINING","training"],
  ["/performance","PERFORMANCE","progress"],
  ["/recovery","RECOVERY","recovery"],
  ["/coach","COACH","coach"]
] as const;

const more=[
  ["/focus","BE FOCUSED"],
  ["/awake","BE AWAKE"],
  ["/ai","Different AI"],
  ["/wearables","Wearables"],
  ["/report","Wochenbericht"],
  ["/plans","Trainingspläne"],
  ["/library","Übungsbibliothek"],
  ["/lifestyle","BE RESTED"],
  ["/fuel","BE FUEL"],
  ["/tests","Leistungstests"],
  ["/checkin","Wochencheck"],
  ["/community","Gemeinschaft"],
  ["/pricing","Mitgliedschaft"],
  ["/settings","Einstellungen"],
  ["/legal/privacy","Datenschutz"],
  ["/legal/impressum","Impressum"]
] as const;

function inSection(path:string,href:string){
  const sections:Record<string,string[]> = {
    "/training":["journey","library","exercise","plans"],
    "/performance":["progress","tests","milestones","report","athlete"],
    "/recovery":["wearables","lifestyle","cycle","fuel","awake","focus"],
    "/coach":["checkin"],
    "/profile":["settings","pricing"]
  };
  return path===href || path.startsWith(href+"/") || sections[href]?.includes(path.split("/")[1]);
}

export default function AppNav(){
  const path=usePathname();
  const [open,setOpen]=useState(false);
  const drawer=useRef<HTMLElement>(null);
  const drawerContent=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLElement>(null);
  const drawerId=useId();

  function openMenu(event:MouseEvent<HTMLElement>){
    trigger.current=event.currentTarget;
    setOpen(true);
  }

  useEffect(()=>{
    if(!open)return;
    const opener=trigger.current;
    const overflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    if(drawerContent.current)drawerContent.current.scrollTop=0;
    const focusable=()=>Array.from(drawer.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),select:not([disabled])')||[]);
    focusable()[0]?.focus();
    function keyboard(event:KeyboardEvent){
      if(event.defaultPrevented)return;
      if(event.key==="Escape"){event.preventDefault();setOpen(false)}
      if(event.key!=="Tab")return;
      const items=focusable(),first=items[0],last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
    }
    document.addEventListener("keydown",keyboard);
    return()=>{document.body.style.overflow=overflow;document.removeEventListener("keydown",keyboard);opener?.focus({preventScroll:true})};
  },[open]);
  const workout=path!=="/training/context" && /^\/training\/[^/]+$/.test(path);

  return <>
    <header className="app-desktop-top">
      <div className="app-desktop-inner">
        <Link prefetch={false} href="/dashboard" className="app-wordmark" aria-label="BE DIFFERENT"><img src="/green logo.png" alt="BE DIFFERENT"/></Link>
        {workout&&<Link prefetch={false} href="/training" className="desktop-back"><Icon name="back"/><Copy text={"ZURÜCK ZUM TRAINING"}/></Link>}
        <LocalizedElement as="nav" aria-label="Hauptnavigation">
          {items.map(([href,label,icon])=>{
            const active=inSection(path,href);
            return <Link prefetch={false} href={href} className={active?"active":""} aria-current={active?"page":undefined} key={href}><Icon name={icon}/><span><Copy text={label}/></span></Link>;
          })}
        </LocalizedElement>
        <Link prefetch={false} href="/profile" className={inSection(path,"/profile")?"desktop-profile active":"desktop-profile"} aria-label="Profil"><Icon name="athlete"/><span><Copy text="PROFIL"/></span></Link>
        <LocalizedElement as="button" type="button" className="desktop-menu" aria-label="Menü öffnen" aria-expanded={open} aria-controls={drawerId} onClick={openMenu}><Icon name="menu"/><span><Copy text={"MENÜ"}/></span></LocalizedElement>
      </div>
    </header>

    <div className="app-mobile-top">
      {workout?<Link prefetch={false} href="/training" className="mobile-back"><Icon name="back"/><span><Copy text="TRAINING"/></span></Link>:<Link prefetch={false} href="/dashboard" className="app-wordmark" aria-label="BE DIFFERENT"><img src="/green logo.png" alt="BE DIFFERENT"/></Link>}
      <Link prefetch={false} href="/profile" className="mobile-profile" aria-current={path==="/profile"?"page":undefined}><Icon name="athlete"/><span className="profile-label"><Copy text="Profil"/></span></Link>
      <LocalizedElement as="button" type="button" aria-label="Menü öffnen" aria-expanded={open} aria-controls={drawerId} onClick={openMenu}><Icon name="menu"/></LocalizedElement>
    </div>

    <LocalizedElement as="nav" className="app-bottom-nav" aria-label="Hauptnavigation">
      {items.map(([href,label,icon])=>{
        const active=inSection(path,href);
        return <Link prefetch={false} href={href} className={active?"active":""} aria-current={active?"page":undefined} key={href}><span className="nav-icon"><Icon name={icon}/></span><small><Copy text={label}/></small></Link>;
      })}
    </LocalizedElement>

    <div className={open?"app-drawer open":"app-drawer"} aria-hidden={!open} inert={!open}>
      <button type="button" className="drawer-backdrop" tabIndex={-1} aria-hidden="true" onClick={()=>setOpen(false)}/>
      <aside id={drawerId} ref={drawer} role="dialog" aria-modal="true" aria-label="BE DIFFERENT">
        <div className="drawer-head">
          <span className="app-wordmark"><img src="/green logo.png" alt="BE DIFFERENT"/></span>
          <LocalizedElement as="button" type="button" aria-label="Menü schließen" onClick={()=>setOpen(false)}><Icon name="close"/></LocalizedElement>
        </div>
        <LanguagePicker inDrawer/>
        <div className="drawer-content" ref={drawerContent}>
          <div className="drawer-identity"><span><Copy text={"DEINE ENTWICKLUNG"}/></span><strong><Copy text={"DEIN ATHLET."}/></strong></div>
          <div className="drawer-primary">
            {items.map(([href,label,icon])=><Link prefetch={false} href={href} onClick={()=>setOpen(false)} key={href}><Icon name={icon}/><span><Copy text={label}/></span></Link>)}
          </div>
          <div className="drawer-links"><Link prefetch={false} href="/profile" onClick={()=>setOpen(false)}><Copy text="PROFIL"/></Link>{more.map(([href,label])=><Link prefetch={false} href={href} onClick={()=>setOpen(false)} key={href}><Copy text={label}/></Link>)}</div>
        </div>
        <p><Copy text={"Normal ist langweilig."}/></p>
      </aside>
    </div>
  </>;
}
