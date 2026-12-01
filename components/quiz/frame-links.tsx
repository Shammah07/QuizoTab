"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";

export function FrameLinks({links}:{links:Array<{href:string;label:string}>}) {
  const path=usePathname();
  const current=links.filter(({href})=>path===href || (href!=="/" && path.startsWith(href+"/")))
    .sort((a,b)=>b.href.length-a.href.length)[0]?.href;
  return <nav className="flex flex-wrap items-center gap-1">{links.map(({href,label})=>
    <Link key={href} href={href} aria-current={href===current?(href===path?"page":"location"):undefined}
      className="inline-flex min-h-11 items-center border-b-2 border-transparent px-2 text-sm font-semibold text-muted hover:text-white aria-[current]:border-live aria-[current]:text-text">{label}</Link>
  )}</nav>;
}
