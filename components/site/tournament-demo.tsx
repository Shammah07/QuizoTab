"use client";

import { ArrowDown, ArrowUp, Check, Monitor, Pause, Play, RotateCcw, ShieldCheck, Smartphone } from "lucide-react";
import { useEffect, useReducer, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const INITIAL_TEAMS = [
  { name: "Mwanza Owls", total: 2310 },
  { name: "Kilimanjaro High", total: 2240 },
  { name: "Dodoma Debaters", total: 2105 },
  { name: "Arusha Scholars", total: 1980 },
];

export type TournamentDemoLabels = {
  judge: string;
  admin: string;
  room: string;
  demoSteps: string;
  roomTitle: string;
  lowerKilimanjaro: string;
  raiseKilimanjaro: string;
  lowerMwanza: string;
  raiseMwanza: string;
  submitScore: string;
  approveScore: string;
  noScoresWaiting: string;
  waitingForJudge: string;
  semiFinalRoom: string;
  nextRound: string;
  points: string;
  round: string;
  submitted: string;
  approved: string;
};

type Phase = "judge" | "admin" | "room";

const delays = [1200, 1100, 1700, 500, 3000, 500, 5500];
const initial = { tick: 0, view: "judge" as Phase, scores: { kilimanjaro: 25, mwanza: 30 }, paused: false };
type Action = {type:"advance"|"toggle"|"reset"|"submit"|"approve"} | {type:"view";view:Phase} |
  {type:"adjust";team:keyof typeof initial.scores;amount:number};

function phaseAt(tick:number):Phase { return tick < 4 ? "judge" : tick < 6 ? "admin" : "room"; }

function workflow(state:typeof initial, action:Action):typeof initial {
  switch(action.type) {
    case "advance": {
      if(state.paused) return state;
      const tick = (state.tick+1) % delays.length;
      if(tick===0) return initial;
      const scores = {...state.scores};
      if(tick===1) scores.kilimanjaro+=5;
      if(tick===2) scores.mwanza+=5;
      return {...state,tick,view:phaseAt(tick),scores};
    }
    case "toggle": return {...state,paused:!state.paused,view:phaseAt(state.tick)};
    case "reset": return {...initial,paused:state.paused};
    case "view": return {...state,view:action.view,paused:true};
    case "adjust": return state.tick<4 ? {...state,paused:true,scores:{...state.scores,[action.team]:Math.max(0,state.scores[action.team]+action.amount)}} : state;
    case "submit": return state.tick<4 ? {...state,tick:4,view:"admin",paused:true} : state;
    case "approve": return phaseAt(state.tick)==="admin" ? {...state,tick:6,view:"room",paused:true} : state;
  }
}

export function TournamentDemo({ labels, sw }: { labels: TournamentDemoLabels; sw:boolean }) {
  const [state,dispatch]=useReducer(workflow,initial);
  const {scores,tick,view}=state;
  const root=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  const [reduced,setReduced]=useState(true);
  const [tabVisible,setTabVisible]=useState(false);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const motion=()=>setReduced(media.matches);
    const visibility=()=>setTabVisible(!document.hidden);
    motion();visibility();
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    if(root.current) observer.observe(root.current);
    media.addEventListener("change",motion);
    document.addEventListener("visibilitychange",visibility);
    return ()=>{observer.disconnect();media.removeEventListener("change",motion);document.removeEventListener("visibilitychange",visibility)};
  },[]);
  useEffect(()=>{
    if(reduced || state.paused || !visible || !tabVisible) return;
    const timer=setTimeout(()=>dispatch({type:"advance"}),delays[tick]);
    return ()=>clearTimeout(timer);
  },[tick,reduced,state.paused,visible,tabVisible]);
  const phase=phaseAt(tick);
  const submitted=phase!=="judge" ? scores : null;
  const standings=INITIAL_TEAMS.map(team=>({...team,total:team.total+(phase==="room" ?
    (team.name==="Kilimanjaro High"?scores.kilimanjaro:team.name==="Mwanza Owls"?scores.mwanza:0):0)})).sort((a,b)=>b.total-a.total);
  const status={judge:labels.judge,admin:labels.admin,room:labels.room};
  const instructions=sw ? {judge:"Rekebisha alama za timu kisha uziwasilishe.",admin:"Hakiki alama zinazosubiri kabla ya kuziidhinisha.",room:"Alama zilizoidhinishwa sasa zimejumuishwa katika msimamo rasmi."}
    : {judge:"Adjust the teams’ points, then submit the scores.",admin:"Check the pending scores before approving them.",room:"The approved points now count in the official standings."};
  return (
    <div ref={root} className="workflow" data-view={view} data-tick={tick}>
      <div className="flex flex-wrap items-center gap-2">
      <ol aria-label={labels.demoSteps} className="flex flex-wrap gap-2">
        {(["judge", "admin", "room"] as const).map((step, index) => {
          const current = step === phase;
          const complete = index < (phase === "judge" ? 0 : phase === "admin" ? 1 : 2);
          return (
            <li
              key={step}
              aria-current={current ? "step" : undefined}
              className={cn(
                "border rounded-lg text-sm font-semibold transition-colors",
                view === step ? "border-live bg-live/10 text-white" : complete ? "border-good/40 bg-good/5 text-good" : "border-line bg-panel text-muted",
              )}
            >
              <button type="button" className="flex w-full items-center gap-3 px-4 py-3 text-left"
                aria-pressed={view === step} aria-controls={"demo-view-"+step}
                onClick={() => {
                  dispatch({type:"view",view:step});
                  document.getElementById("demo-view-"+step)?.focus();
                }}>
              <span className="grid size-7 shrink-0 place-items-center border border-current text-xs tabular-nums">
                {complete ? <Check aria-hidden="true" className="size-4" /> : `0${index + 1}`}
              </span>
              {status[step]}
              </button>
            </li>
          );
        })}
      </ol>
      {!reduced && <button type="button" className="workflow-control" onClick={()=>dispatch({type:"toggle"})}
        aria-label={state.paused?(sw?"Endelea":"Resume demonstration"):(sw?"Sitisha":"Pause demonstration")}>
        {state.paused?<Play size={16}/>:<Pause size={16}/>}</button>}
      <button type="button" className="workflow-control" aria-label={sw?"Anza tena":"Restart demonstration"} onClick={()=>dispatch({type:"reset"})}><RotateCcw size={16}/></button>
      </div>
      <p className="my-4 min-h-12 border-l-4 border-live pl-4 font-semibold">{instructions[phase]}</p>
      <div className="workflow-screens">
        <section id="demo-view-judge" tabIndex={-1} aria-label={labels.judge} className={cn("border bg-panel transition-colors", phase === "judge" ? "border-live" : "border-line")}>
          <div className="flex items-center gap-3 border-b border-line bg-panel-2 px-4 py-3">
            <Smartphone aria-hidden="true" className="size-5 text-live" />
            <div className="min-w-0">
              <h3 className="font-bold text-white">{labels.judge}</h3>
              <p className="text-xs text-muted">{labels.semiFinalRoom}</p>
            </div>
            <span className="ml-auto text-xs font-medium text-muted">{labels.round} 1</span>
          </div>

          <div className="grid gap-3 p-4">
            {([
              ["Kilimanjaro High", "kilimanjaro", labels.lowerKilimanjaro, labels.raiseKilimanjaro],
              ["Mwanza Owls", "mwanza", labels.lowerMwanza, labels.raiseMwanza],
            ] as const).map(([name, key, lowerLabel, raiseLabel]) => (
              <div key={key} data-team={key} className="grid gap-1 border border-line bg-studio-deep p-2">
                <span className="min-w-0 truncate text-sm font-semibold text-white">{name}</span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label={lowerLabel}
                    disabled={phase !== "judge" || scores[key] === 0}
                    onClick={() => dispatch({type:"adjust",team:key,amount:-5})}
                    className="grid size-9 place-items-center border border-line text-muted transition-colors hover:border-white hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowDown aria-hidden="true" className="size-4" />
                  </button>
                  <span className="min-w-10 text-center font-display text-lg font-extrabold tabular-nums text-white">{scores[key]}</span>
                  <button
                    type="button"
                    aria-label={raiseLabel}
                    disabled={phase !== "judge"}
                    onClick={() => dispatch({type:"adjust",team:key,amount:5})}
                    className="grid size-9 place-items-center border border-line text-muted transition-colors hover:border-live hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowUp aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>
            ))}

            <Button onClick={()=>dispatch({type:"submit"})} disabled={phase !== "judge"} className="mt-1 w-full">
              {submitted?labels.submitted:labels.submitScore}
            </Button>
          </div>
        </section>

        <section id="demo-view-admin" tabIndex={-1} aria-label={labels.admin} aria-live={state.paused?"polite":"off"} className={cn("border bg-panel transition-colors", phase === "admin" ? "border-amber" : "border-line")}>
          <div className="flex items-center gap-3 border-b border-line bg-panel-2 px-4 py-3">
            <ShieldCheck aria-hidden="true" className="size-5 text-amber" />
            <div className="min-w-0">
              <h3 className="font-bold text-white">{labels.admin}</h3>
              <p className="text-xs text-muted">{labels.semiFinalRoom}</p>
            </div>
            <span className={cn("ml-auto size-2 rounded-full", submitted && phase === "admin" ? "bg-amber" : "bg-good")} />
          </div>

          <div className="flex min-h-[218px] flex-col p-4">
            {submitted && phase === "admin" ? (
              <>
                <p className="mb-4 text-sm font-semibold text-amber">{labels.submitted}</p>
                <div className="grid gap-3">
                  <div className="flex items-center justify-between border-b border-line pb-3 text-sm">
                    <span className="text-muted">Kilimanjaro High</span>
                    <span className="font-display font-extrabold tabular-nums text-white">{submitted.kilimanjaro} {labels.points}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Mwanza Owls</span>
                    <span className="font-display font-extrabold tabular-nums text-white">{submitted.mwanza} {labels.points}</span>
                  </div>
                </div>
                <Button onClick={()=>dispatch({type:"approve"})} className="mt-auto w-full bg-amber text-studio hover:bg-amber/90">
                  <Check aria-hidden="true" className="mr-2 size-4" />
                  {labels.approveScore}
                </Button>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                {phase === "room" ? <Check aria-hidden="true" className="size-8 text-good" /> : <span className="size-2 rounded-full bg-muted" />}
                <p className={cn("text-sm", phase === "room" ? "font-semibold text-good" : "text-muted")}>
                  {phase === "room" ? labels.approved : labels.noScoresWaiting}
                </p>
              </div>
            )}
          </div>
        </section>

        <section id="demo-view-room" tabIndex={-1} aria-label={labels.room} aria-live={state.paused?"polite":"off"} className={cn("border bg-panel transition-colors", phase === "room" ? "border-good" : "border-line")}>
          <div className="flex items-center gap-3 border-b border-line bg-panel-2 px-4 py-3">
            <Monitor aria-hidden="true" className="size-5 text-good" />
            <div className="min-w-0">
              <h3 className="font-bold text-white">{labels.room}</h3>
              <p className="text-xs text-muted">{labels.roomTitle}</p>
            </div>
            <span className="ml-auto size-2 rounded-full bg-good" />
          </div>

          <div className="p-4">
            <p className="mb-3 text-xs font-medium text-muted">{labels.semiFinalRoom}</p>
            <ol>
              {standings.map((team, index) => (
                <li key={team.name} className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-2 border-t border-line py-3 first:border-t-0">
                  <span className={cn("font-display font-extrabold tabular-nums", index === 0 ? "text-amber" : "text-muted")}>{index + 1}</span>
                  <span className="truncate text-sm font-semibold text-white">{team.name}</span>
                  <span className={cn("font-display text-sm font-extrabold tabular-nums", index === 0 ? "text-amber" : "text-white")}>{team.total.toLocaleString("en-US")}</span>
                </li>
              ))}
            </ol>
            {phase === "room" && (
              <Button variant="line" onClick={()=>dispatch({type:"reset"})} className="mt-3 w-full">
                <RotateCcw aria-hidden="true" className="mr-2 size-4" />
                {sw?"Anza tena":"Replay"}
              </Button>
            )}
            {phase !== "room" && <p className="mt-3 border-t border-line pt-3 text-xs text-muted">{phase === "admin" ? labels.submitted : labels.waitingForJudge}</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
