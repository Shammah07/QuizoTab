"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Section, SpectatorView } from "@/lib/tournament/spectator";
import { spectatorRefresh } from "@/lib/tournament/spectator-refresh";
import { CopyButton, fieldClass, LiveDot, panelClass } from "./bits";

function subscribeDisplay(change:()=>void){
  document.addEventListener("fullscreenchange",change);
  return ()=>document.removeEventListener("fullscreenchange",change);
}

export function Spectator({ initial, accessKey, section, room, lang = "en" }: { lang?: "en"|"sw"; initial: SpectatorView; accessKey: string; section: Section; room?: string }) {
  const screen=useRef<HTMLDivElement>(null);
  const display=useSyncExternalStore(subscribeDisplay,()=>document.fullscreenElement===screen.current && screen.current ? 2 : document.fullscreenEnabled ? 1 : 0,()=>0);
  const [displayError,setDisplayError]=useState(false);
  const [view,setView] = useState<SpectatorView | null>(initial);
  const [stale,setStale] = useState(false);
  const [search,setSearch] = useState("");
  const [selected,setSelected] = useState(0);
  const base = "/host/t/" + encodeURIComponent(accessKey);
  const query = new URLSearchParams({section, ...(room ? {room} : {})});
  const url = "/api/tournaments/" + encodeURIComponent(accessKey) + "?" + query;
  useEffect(() => {
    const controller = new AbortController();
    const poll = spectatorRefresh<SpectatorView>(() => fetch(url,{cache:"no-store",signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)])}),
      data => { setView(data); setStale(false); }, () => setStale(true));
    const refresh = () => { if (document.visibilityState === "visible") void poll.refresh(); };
    const timer = window.setInterval(refresh,6000);
    document.addEventListener("visibilitychange",refresh);
    window.addEventListener("pageshow",refresh);
    return () => { poll.cancel(); controller.abort(); clearInterval(timer); document.removeEventListener("visibilitychange",refresh); window.removeEventListener("pageshow",refresh); };
  },[url]);
  const sw=lang==="sw";
  if (!view) return <p role="status">{sw?"Matokeo haya hayapatikani.":"This tournament view is unavailable."}</p>;
  const table = view.tables[selected] ?? view.tables[0];
  const rows = table?.rows.map((r,i) => ({...r,rank:i+1})).filter(r => (r.name+" "+r.schoolOrCategory).toLowerCase().includes(search.toLowerCase())) ?? [];
  return <div ref={screen} className="daylight space-y-5 bg-studio fullscreen:overflow-auto fullscreen:p-8 fullscreen:text-xl">
    <div className="flex items-center gap-3"><LiveDot status={view.status} /><span className="capitalize">{view.competitionStatus}</span></div>
    <h1 className="text-4xl font-bold">{view.title}{view.room && " · "+view.room}</h1>
    {view.champion && <section className="rounded-lg border-l-4 border-live bg-panel p-5"><h2 className="text-sm font-semibold text-live">{sw?"Bingwa rasmi":"Official champion"}</h2><p className="mt-1 text-3xl font-bold">{view.champion}</p></section>}
    {!!display && <button type="button" className="min-h-11 rounded-lg border border-line px-4 font-semibold" onClick={async()=>{
      setDisplayError(false);
      try{if(display===2)await document.exitFullscreen();else await screen.current?.requestFullscreen();}
      catch{setDisplayError(true);}
    }}>{display===2?(sw?"Funga skrini nzima":"Exit full screen"):(sw?"Skrini nzima":"Full screen")}</button>}
    {displayError && <p role="status">{sw?"Kivinjari hakikuruhusu skrini nzima.":"The browser could not open full screen."}</p>}
    {stale && <p role="status" className="text-amber">{sw?"Imeshindwa kupakia. Matokeo ya mwisho yaliyopatikana yanaonyeshwa.":"Refresh failed. Showing the last available results."}</p>}
    {section === "overview" && view.about && <p>{view.about}</p>}
    <nav aria-label={sw?"Mashindano":"Tournament navigation"} className="flex flex-wrap gap-2 [&_a]:rounded-lg [&_a]:border [&_a]:border-line [&_a]:px-4 [&_a]:py-3 [&_a]:font-semibold">
      {section!=="overview" && <a href={base}>{sw?"Muhtasari":"Tournament overview"}</a>}
      {view.standings && (section !== "standings" || room) && <a href={base+"/standings"}>{sw?"Msimamo wa mashindano":"Tournament standings"}</a>}
      {view.draw && section !== "draw" && <a href={base+"/draw"}>{sw?"Ratiba iliyotolewa":"Released draw"}</a>}

      {section==="overview" && accessKey.length===36 && <a href={base.replace("/host/t/","/host/")+"/judge"}>{sw?"Mlango wa waamuzi":"Judge portal"}</a>}
    </nav>
    {view.rooms.length > 0 && !room && <nav aria-label="Room standings" className="flex flex-wrap gap-3">
      {view.rooms.map(r => <a className="underline" key={r.id} href={base+"/standings?room="+encodeURIComponent(r.id)}>{r.name}</a>)}
    </nav>}
    {view.contexts.length > 0 && <p>{view.contexts.join(" · ")}</p>}
    {section === "standings" && <>
      <p>{sw?"Alama rasmi zilisasishwa":"Last official score update"} · {view.updatedAt ? new Date(view.updatedAt).toISOString().replace("T"," ").replace(/\.\d+Z$/," UTC") : (sw?"Haipatikani":"Unavailable")}</p>
      <input aria-label={sw?"Tafuta timu":"Search teams"} placeholder={sw?"Tafuta timu au shule":"Search teams or schools"} className={fieldClass} value={search} onChange={e => setSearch(e.target.value)} />
      {view.tables.length > 1 && <div className="flex flex-wrap gap-3 [&_button]:min-h-11">{view.tables.map((t,i) => <button key={t.label} aria-pressed={selected===i} onClick={() => setSelected(i)}>{sw ? ({"Break rounds":"Hatua za mtoano","Preliminary rounds":"Raundi za awali","Standings":"Msimamo"}[t.label] ?? t.label) : t.label}</button>)}</div>}
      <ol className="space-y-2">{rows.map(r => <li key={r.rank} className={panelClass}><details className="p-3"><summary>{r.rank}. {r.name} {r.schoolOrCategory && " · "+r.schoolOrCategory} · {r.total} {sw?"alama":"points"}</summary>
        {r.rounds.map((round,i) => <p key={i}>{round.name} · {round.points ?? "—"}</p>)}</details></li>)}</ol>
      {rows.length ? <CopyButton label={sw?"Nakili msimamo":"Copy standings"} text={[view.title,...rows.map(r => r.rank+". "+r.name+" · "+r.total)].join("\n")} /> : <p>{search ? <button className="min-h-11 underline" onClick={()=>setSearch("")}>{sw?"Hakuna timu iliyopatikana. Futa utafutaji":"No matching teams. Clear search"}</button> : sw?"Hakuna timu bado.":"No teams to show."}</p>}
    </>}
    {section === "draw" && !view.fixtures.length && <p>{sw?"Mratibu bado hajatoa ratiba.":"The host has not released a draw yet."}</p>}
    {view.fixtures.map((f,i) => <article key={i} className={panelClass}><div className="p-3"><h2>{f.stage} · {f.label}</h2><p>{f.a ?? "Bye"} vs {f.b ?? "Bye"}</p>
      {f.room && <p>{f.room}</p>}{f.winner && <p>{sw?"Mshindi":"Winner"} · {f.winner}</p>}</div></article>)}
  </div>;
}
