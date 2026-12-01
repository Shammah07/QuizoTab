import {randomBytes,randomUUID} from "node:crypto";
import {spawn} from "node:child_process";
import {writeFileSync} from "node:fs";
import {join,resolve} from "node:path";
import {describeStagingFixture} from "../lib/db/staging-approval.ts";
import {provision} from "./staging-provision.mjs";

// Called only by the disposable native runner, after it creates its own SCRAM cluster.
export async function visualReview({admin,bootstrap,dir,port}) {
  const pins={projectId:"local-review",branchId:"br-local-review",endpointId:"ep-local-review",directHost:"ep-local-review.test.neon.tech",
    database:"quizotab_pilot",runtimeRole:"quizotab_pilot_app",setupRole:"quizotab_pilot_setup"};
  const tournament=randomUUID(), plan={purpose:"synthetic-staging-acceptance",pins,tournament,spectators:30,project:"prj_local",origin:"https://local.example.test"};
  const trusted=[describeStagingFixture(plan).digest];
  const passwords=Array.from({length:5},()=>randomBytes(24).toString("hex"));
  await admin.query("set neon.project_id='local-review'; set neon.branch_id='br-local-review'; set neon.endpoint_id='ep-local-review'");
  await provision(admin,plan,"install",{trusted});
  await provision(admin,plan,"fixture",{trusted,passwords});
  await provision(admin,plan,"verify",{trusted});
  const password=randomBytes(32).toString("hex");
  await bootstrap.query("alter role quizotab_pilot_app password '"+password+"'");
  const credentials=join(dir,"browser-logins.json");
  writeFileSync(credentials,JSON.stringify(["owner","east-judge","west-judge","east-host","west-host"].map((label,i)=>({
    email:label+"."+tournament+"@stage.invalid",password:passwords[i]})),null,2),{flag:"wx",mode:0o600});
  const env={};
  for(const key of ["SystemRoot","ComSpec","Path","TEMP","TMP","USERPROFILE","LOCALAPPDATA","APPDATA","HOME","PATH"])
    if(process.env[key]) env[key]=process.env[key];
  const origin="http://127.0.0.1:3100";
  Object.assign(env,{NODE_ENV:"development",QT_VISUAL_PORT:String(port),QT_VISUAL_PASSWORD:password,APP_URL:origin,
    SESSION_SECRET:randomBytes(32).toString("hex"),HMAC_SECRET:randomBytes(32).toString("hex"),NEXT_TELEMETRY_DISABLED:"1"});
  console.log("Local browser sign-ins:",credentials,"\nOwner:",origin+"/host/"+tournament,"\nStaff:",origin+"/staff","\nSpectators:",origin+"/host/t/"+tournament);
  const child=spawn(process.execPath,[resolve("node_modules/next/dist/bin/next"),"dev","--turbopack","-H","127.0.0.1","-p","3100"],{env,stdio:"inherit",windowsHide:true});
  const stop=()=>child.kill("SIGTERM");
  process.once("SIGINT",stop);
  process.once("SIGTERM",stop);
  try {await new Promise((ok,fail)=>{child.once("error",fail);child.once("exit",(code,signal)=>code && !signal?fail(new Error("Local Next.js exited "+code)):ok());});}
  finally {process.off("SIGINT",stop);process.off("SIGTERM",stop);}
}
