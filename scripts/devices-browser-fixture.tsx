import {createRoot} from "react-dom/client";
import {AppRouterContext,type AppRouterInstance} from "next/dist/shared/lib/app-router-context.shared-runtime";
import {DeviceList} from "../app/account/sessions";

async function run(){
  const devices=["current","other"].map((id,i)=>({id,current:i===0,createdAt:"2026-12-01T12:00:00Z",expiresAt:"2026-12-01T20:00:00Z"}));
  const strings=["Signed in","Expires","This device","Sign out device","Confirm sign-out","Cancel","Session signed out.","Could not confirm sign-out. Reload to check active sessions."];
  let writes=0,refreshes=0;
  const router={refresh(){refreshes++;}} as AppRouterInstance;
  window.fetch=async(url,options)=>{
    if(url!=="/api/account/session" || options?.method!=="POST" || JSON.parse(String(options.body)).sessionId!=="other")
      throw Error("Unexpected device request.");
    return Response.json({}, {status:++writes===1?503:200});
  };
  createRoot(document.getElementById("app")!).render(<AppRouterContext.Provider value={router}>
    <DeviceList devices={devices} lang="en" labels={Object.fromEntries(strings.map(s=>[s,s]))}/>
  </AppRouterContext.Provider>);
  async function wait(check:()=>boolean){
    for(let i=0;i<100;i++){if(check())return;await new Promise(r=>setTimeout(r,10));}
    throw Error("Device control did not reach expected state.");
  }
  await wait(()=>document.body.innerText.includes("This device"));
  const open=async()=>{const buttons=document.querySelectorAll<HTMLButtonElement>("li button");
    if(buttons.length!==1)throw Error("Current device exposed remote revocation.");
    buttons[0].click();await wait(()=>!!document.querySelector("dialog[open]"));};
  const click=(name:string)=>Array.from(document.querySelectorAll<HTMLButtonElement>("dialog button")).find(b=>b.textContent===name)!.click();
  await open();click("Cancel");await wait(()=>!document.querySelector("dialog[open]"));
  if(writes)throw Error("Cancellation dispatched a write.");
  for(const expected of [strings[7],strings[6]]){
    await open();click("Sign out device");await wait(()=>document.querySelector("[role=status]")?.textContent===expected);
  }
  if(writes!==2 || refreshes!==2)throw Error("Unreconciled request.");
}
run().then(()=>{document.getElementById("result")!.textContent="PASS";},e=>{document.getElementById("result")!.textContent="FAIL "+e.message;});
