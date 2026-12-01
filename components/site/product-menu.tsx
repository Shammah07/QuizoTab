"use client";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ProductMenu as Category } from "./product-navigation";

export function ProductMenu({menus,label,toggle}: {menus:Category[];label:string;toggle:string}) {
  const [expanded,setExpanded]=useState(false);
  const [active,setActive]=useState<number|null>(null);
  const nav=useRef<HTMLElement>(null);
  const mobileTrigger=useRef<HTMLButtonElement>(null);
  const hoverTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  function close(){clearTimeout(hoverTimer.current);setActive(null);setExpanded(false)}
  useEffect(()=>{
    function outside(event:PointerEvent){if(!nav.current?.contains(event.target as Node))close()}
    document.addEventListener("pointerdown",outside);
    return ()=>{document.removeEventListener("pointerdown",outside);clearTimeout(hoverTimer.current)};
  },[]);
  return <nav ref={nav} aria-label={label} className="product-nav" onBlur={event=>{
    if(event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))close();
  }} onKeyDown={event=>{
    if(event.key==="Escape"){
      clearTimeout(hoverTimer.current);
      if(active!==null){nav.current?.querySelector<HTMLButtonElement>("#product-trigger-"+active)?.focus();setActive(null)}
      else {close();mobileTrigger.current?.focus()}
    }
  }}>
    <button ref={mobileTrigger} className="product-toggle" type="button" aria-label={toggle} aria-expanded={expanded} aria-controls="product-categories" onClick={()=>{setExpanded(!expanded);setActive(null)}}>
      {expanded?<X/>:<Menu/>}
    </button>
    <div id="product-categories" className="product-categories" data-expanded={expanded}>
      {menus.map((menu,i)=><div key={menu.title} onPointerEnter={event=>{
        if(event.pointerType==="mouse" && window.matchMedia("(min-width: 800px)").matches)
          { clearTimeout(hoverTimer.current); hoverTimer.current=setTimeout(()=>setActive(i),100); }
      }} onPointerLeave={event=>{
        if(event.pointerType!=="mouse" || !window.matchMedia("(min-width: 800px)").matches)return;
        clearTimeout(hoverTimer.current);
        hoverTimer.current=setTimeout(()=>setActive(current=>current===i?null:current),200);
      }}>
        <button id={"product-trigger-"+i} className="category-trigger" type="button" aria-expanded={active===i} aria-controls={"product-panel-"+i}
          onClick={()=>{clearTimeout(hoverTimer.current);setActive(active===i?null:i)}}
          onKeyDown={event=>{if(event.key==="ArrowDown"){event.preventDefault();setActive(i);requestAnimationFrame(()=>nav.current?.querySelector<HTMLAnchorElement>("#product-panel-"+i+" a")?.focus())}}}>
          {menu.title}<ChevronDown size={14} aria-hidden="true"/>
        </button>
        <div id={"product-panel-"+i} className={menu.groups.length>1?"product-panel mega":menu.groups[0].links.length>=5?"product-panel wide-menu":"product-panel"} hidden={active!==i}>
          {menu.groups.map(group=><div key={group.heading}>{group.heading && <h2>{group.heading}</h2>}
            {group.links.map(link=><Link key={link.href} href={link.href} onClick={close}>{link.label}
              {link.description && <small>{link.description}</small>}</Link>)}</div>)}
        </div>
      </div>)}
    </div>
  </nav>
}
