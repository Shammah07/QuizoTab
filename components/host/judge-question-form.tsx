"use client";
import {useOperationalText} from "@/components/ui/operational-language";
import { useState } from "react";
import type { StaffWorkspace } from "@/lib/tournament/staff-workspace";
type Context = StaffWorkspace["contexts"][number];
export type StaffCommand = (path:string,body:Record<string,unknown>,retryable?:boolean)=>Promise<void>;

export function JudgeQuestionForm({context,history,send,disabled,sw=false,busy=false}:{busy?:boolean;sw?:boolean;context:Context;history:StaffWorkspace["history"];send:StaffCommand;disabled:boolean}) {
  const translateUI=useOperationalText();
  const [team,setTeam] = useState(context.teams[0]?.id ?? "");
  const [roundId,setRound] = useState(context.rounds[0]?.id ?? "");
  const round = context.rounds.find(r=>r.id===roundId) ?? context.rounds[0];
  const [questionId,setQuestion] = useState("");
  const question = round?.questions.find(q=>q.id===questionId) ?? round?.questions[0];
  const attempts = history.filter(s=>s.contextId===context.id && s.teamId===team && s.roundId===round?.id && s.questionKey===question?.id);
  const pending = attempts.find(s=>s.status==="pending");
  const previous = attempts.find(s=>s.status==="approved") ?? attempts.find(s=>s.status==="rejected");
  const blocked = disabled || !!pending || !context.teams.some(t=>t.id===team) || !question || (context.completed && previous?.status!=="approved");
  const questions=round?.questions ?? [];
  const index=questions.findIndex(q=>q.id===question?.id);
  return <section className="space-y-3">
    <h2 className="text-xl font-bold">{sw?"Alama za maswali":"Question scoring"}</h2>
    <label>{sw?"Timu":"Team"}<select aria-label={sw?"Timu":"Team"} disabled={busy} value={team} onChange={e=>setTeam(e.target.value)}>{context.teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
    <label>{sw?"Raundi":"Round"}<select aria-label={sw?"Raundi":"Round"} disabled={busy} value={round?.id ?? ""} onChange={e=>{setRound(e.target.value);setQuestion("");}}>{context.rounds.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
    <label>{sw?"Swali":"Question"}<select aria-label={sw?"Swali":"Question"} disabled={busy} value={question?.id ?? ""} onChange={e=>setQuestion(e.target.value)}>{round?.questions.map(q=><option key={q.id}>{q.id}</option>)}</select></label>
    {questions.length>1 && <nav aria-label={sw?"Urambazaji wa maswali":"Question navigation"} className="flex flex-wrap items-center gap-3"><button type="button" disabled={busy || index<=0} onClick={()=>setQuestion(questions[index-1].id)}>{sw?"Swali lililopita":"Previous question"}</button><span className="tabular-nums">{index+1} / {questions.length}</span><button type="button" disabled={busy || index>=questions.length-1} onClick={()=>setQuestion(questions[index+1].id)}>{sw?"Swali linalofuata":"Next question"}</button></nav>}
    {pending && <p className="rounded-lg border-l-4 border-live bg-panel-2 px-4 py-3">{sw?"Alama inasubiri uhakiki wa msimamizi wa chumba.":"The room host must review this submission before another change."}</p>}
    {previous && !pending && <p className="text-muted">{previous.status==="approved" ? (sw?"Alama iliyoidhinishwa itaendelea kuhesabika hadi marekebisho yaidhinishwe.":"The approved score still counts until a correction is approved.") : (sw?"Kagua jaribio la awali na ueleze badiliko.":"Review the previous attempt and explain the replacement.")}</p>}
    {attempts.map(s=><p key={s.id}>{translateUI("Revision")} {s.revision} · {s.points!==null && s.points+" "+translateUI("points")+" · "}{translateUI(s.status)}{s.reason && " · "+s.reason}</p>)}
    {question ? <form key={JSON.stringify([team,round.id,question.id,previous?.id,pending?.id])} className="space-y-3" onSubmit={e=>{
      e.preventDefault();
      if (blocked) return;
      const data = new FormData(e.currentTarget);
      const points = Number(data.get("points"));
      if (previous) void send("corrections",{scoreId:previous.id,points,reason:String(data.get("reason")).trim()},true);
      else void send("scores",{contextId:context.id,teamId:team,roundId:round.id,questionKey:question.id,points},true);
    }}>
      <label>{sw?"Alama":"Points"} ({question.minPoints}–{question.maxPoints})<input type="number" inputMode="numeric" name="points" required step={1}
        min={question.minPoints} max={question.maxPoints} disabled={blocked}/></label>
      {previous && <label>{sw?"Sababu ya mabadiliko":"Reason for change"}<input name="reason" required minLength={3} maxLength={1000} disabled={blocked}/></label>}
      <button className="bg-live font-bold text-white" disabled={blocked}>{sw ? (pending ? "Inasubiri uhakiki" : previous?.status==="approved" ? "Pendekeza marekebisho" : previous ? "Wasilisha tena" : "Wasilisha kwa uhakiki") : pending ? "Awaiting review" : previous?.status==="approved" ? "Propose correction" : previous ? "Replace rejected score" : "Submit for review"}</button>
    </form> : <p>{translateUI("No configured questions for this context.")}</p>}
  </section>;
}
