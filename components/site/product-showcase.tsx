"use client";
import { ProductFilm } from "./product-film";
import {useState} from "react";
import {BookOpen, Radio, CircleCheck, ClipboardCheck, Trophy} from "lucide-react";

const icons = {editor:BookOpen,pin:Radio,answer:CircleCheck,review:ClipboardCheck,standings:Trophy};
type Scene = {kind:keyof typeof icons; label:string; title:string; items:string[]};
export function ProductShowcase({scenes,label,sample,sw}:{sw:boolean;scenes:Scene[];label:string;sample:string}){
  const [index,setIndex]=useState(0);
  const scene=scenes[index],Icon=icons[scene.kind];
  return <section id="showcase" className="px-6 py-14">
    <div className="mx-auto max-w-page"><h2 className="mb-7 text-3xl font-bold">{label}</h2>
      <ProductFilm sw={sw} />
      <div className="grid gap-5 md:grid-cols-[1fr_2fr]">
        <div className="grid gap-1">{scenes.map((step,i)=><button type="button" key={step.label}
          aria-pressed={index===i} aria-controls="sample-scene" className="min-h-11 rounded border border-line px-4 text-left font-semibold"
          onClick={()=>setIndex(i)}>{step.label}</button>)}</div>
        <div id="sample-scene" aria-live="polite" className="grid min-h-52 content-center gap-4 rounded-lg border border-line bg-panel p-8">
          <small className="flex items-center gap-2 text-muted"><Icon aria-hidden="true"/>{sample}</small>
          <strong className="text-2xl">{scene.title}</strong>
          <ul className="flex flex-wrap items-center gap-2">{scene.items.map((item,i)=>
            <li key={item} className={scene.kind==="pin" && i===0?"font-mono text-3xl tracking-widest":"rounded border border-line bg-panel-2 px-4 py-2"}>
              {scene.kind==="answer" && i===0 && <CircleCheck className="mr-2 inline size-4" aria-hidden="true"/>}
              {item}
            </li>)}</ul>
          {scene.kind==="review" && <a className="font-semibold underline" href="#demo">{scene.label}</a>}
        </div>
      </div>
    </div>
  </section>;
}
