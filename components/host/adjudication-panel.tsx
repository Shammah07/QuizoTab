"use client";
import {useOperationalText} from "@/components/ui/operational-language";

import { useCallback, useEffect, useState } from "react";
import type { disputes } from "@/lib/tournament/adjudication";
import { api } from "@/components/quiz/api";

type Case = Awaited<ReturnType<typeof disputes>>[number];
type History = {contextId:string;roomId:string;scoreId:string; action:string; reason:string; at:string; actor:number};

export function AdjudicationPanel({endpoint}:{endpoint:string}) {
  const translateUI=useOperationalText();
  const [cases,setCases] = useState<Case[]>([]);
  const [history,setHistory] = useState<History[]>([]);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const refresh = useCallback(async () => {
    const result = await api<{cases:Case[];history:History[]}>(endpoint);
    setCases(result.ok ? result.cases : []);
    setHistory(result.ok ? result.history : []);
    setError(result.ok ? "" : result.error);
  },[endpoint]);
  useEffect(() => {
    let mounted = true;
    void api<{cases:Case[];history:History[]}>(endpoint).then(result => {
      if (!mounted) return;
      setCases(result.ok ? result.cases : []);
      setHistory(result.ok ? result.history : []);
      setError(result.ok ? "" : result.error);
    });
    return () => { mounted = false; };
  },[endpoint]);
  async function rule(c:Case,form:FormData) {
    setBusy(true);
    const result = await api(endpoint,{body:{scoreId:c.scoreId,version:c.version,action:form.get("action"),
      reason:form.get("reason"),requestId:crypto.randomUUID()}});
    await refresh();
    if (!result.ok) setError(result.error);
    setBusy(false);
  }
  return <section className="space-y-3 border border-line p-4">
    <h2 className="font-bold">{translateUI("Score adjudication")}</h2>
    <button type="button" className="underline" disabled={busy} onClick={refresh}>{translateUI("Refresh disputes")}</button>
    {error && <p role="alert">{error}</p>}
    {!error && !cases.length && <p>{translateUI("No pending disputes.")}</p>}
    {cases.map(c => <form key={c.version} className="space-y-2 border-t border-line pt-3" onSubmit={e => {
      e.preventDefault(); void rule(c,new FormData(e.currentTarget));
    }}>
      <h3>{c.fixture} · {c.team} · {c.previous} → {c.proposed} {translateUI("points")}</h3>
      <p>{c.changes.join(", ")}{c.last && " · Last ruling: "+c.last.action}</p>
      {c.changes.includes("winner") && <p>{translateUI("Winner ·")} {c.previousWinner ?? "Undecided"} → {c.proposedWinner ?? "Undecided"}</p>}
      <ul>{c.dependent.map(p => <li key={p.id}>{p.matchLabel || p.stage} · {p.teamA ?? "Bye"} / {p.teamB ?? "Bye"} · {p.scored ? "Scoring history" : p.released ? "Released" : "Draft"}</li>)}</ul>
      {!c.dependent.length && c.finalized && <p>{translateUI("Reopen this result in")} <a className="underline" href="?tab=operations">{translateUI("Room operations")}</a> {translateUI("before accepting a change to its outcome.")}</p>}
      {c.last?.action === "uphold" ? <p>{translateUI("The assigned room host must reject the proposal to finish review.")}</p> :
        <><label>{translateUI("Ruling")} <select name="action">
          {c.last?.action === "hold" ? <option value="resume">{translateUI("Lift hold")}</option> : <option value="hold">{translateUI("Hold for review")}</option>}
          <option value="uphold">{translateUI("Uphold the recorded result")}</option>
          {c.dependent.length > 0 && c.dependent.every(p => !p.scored && !p.released) && <option value="withdraw">{translateUI("Withdraw listed drafts")}</option>}
        </select></label>
        <label>{translateUI("Reason")} <input name="reason" minLength={3} maxLength={1000} required /></label>
        <button disabled={busy} className="underline">{translateUI("Record ruling")}</button></>}
    </form>)}
    {history.length > 0 && <details><summary>{translateUI("Ruling history")}</summary><ol>{history.map(h => <li key={h.scoreId+h.at}>{h.at} · {h.roomId} / {h.contextId} {translateUI("· account")} {h.actor} · {h.action} · {h.reason}</li>)}</ol></details>}
  </section>;
}
