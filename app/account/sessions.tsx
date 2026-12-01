"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {api} from "@/components/quiz/api";
import {Button} from "@/components/ui/button";
import {Modal} from "@/components/ui/modal";

type Device={id:string;current:boolean;createdAt:string;expiresAt:string};
export function DeviceList({devices,labels,lang}:{devices:Device[];labels:Record<string,string>;lang:string}){
  const [selected,select]=useState<Device|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const router=useRouter();
  const stamp=(iso:string)=>new Intl.DateTimeFormat(lang,{dateStyle:"medium",timeStyle:"long",timeZone:"UTC"}).format(new Date(iso));
  async function confirm(){
    if(!selected || busy)return;
    setBusy(true);
    const result=await api("/api/account/session",{body:{sessionId:selected.id},signal:AbortSignal.timeout(15000)});
    if(!result.ok && result.status===401)router.replace("/login?next=/account");
    setNotice(labels[result.ok?"Session signed out.":"Could not confirm sign-out. Reload to check active sessions."]);
    select(null);setBusy(false);router.refresh();
  }
  return <><ul className="divide-y divide-line">{devices.map(d=><li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
    <div><p>{labels["Signed in"]} · {stamp(d.createdAt)}</p><small>{labels.Expires} · {stamp(d.expiresAt)}</small></div>
    {d.current?<strong>{labels["This device"]}</strong>:<Button variant="line" onClick={()=>select(d)}>{labels["Sign out device"]}</Button>}
  </li>)}</ul><p role="status">{notice}</p>
    <Modal open={!!selected} onClose={()=>{if(!busy)select(null)}} title={labels["Confirm sign-out"]}>
      {selected && <p className="mb-4">{labels["Signed in"]} · {stamp(selected.createdAt)}</p>}
      <div className="flex flex-wrap gap-2"><Button variant="line" disabled={busy} onClick={()=>select(null)}>{labels.Cancel}</Button>
      <Button disabled={busy} onClick={()=>void confirm()}>{labels["Sign out device"]}</Button></div>
    </Modal></>;
}
