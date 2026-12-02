// Invoked only by the native runner on its freshly initialized loopback cluster.
import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {readFileSync,rmSync,writeFileSync} from "node:fs";
import {join,resolve} from "node:path";
import {spawn} from "node:child_process";
import {setTimeout as sleep} from "node:timers/promises";
import {preparePilotSchema} from "./pilot-migration.ts";
import {pilotAdmission} from "./pilot-upgrade.ts";
import {pilotScorePermissions} from "./pilot-score-permissions.ts";
import {pilotHostAdmission,readHostApproval} from "./pilot-host-admission.ts";
import {hashPassword} from "../lib/auth/password.ts";

export async function organizerReview({admin,bootstrap,pins,db,port,dir}) {
  await preparePilotSchema(db,pins,"drizzle",true);
  await admin.query(readFileSync("PILOT_PERMISSION_AUDIT.md","utf8").split("```sql")[1].split("```")[0]);
  await pilotAdmission(db,pins,"admission-upgrade");
  await pilotScorePermissions(db,pins,"scoring-apply");
  const accounts=[];
  for(const [name,role] of [["Organizer","host"],["Judge","judge"],["Reviewer","host"]]){
    const email=name.toLowerCase()+"@organizer.invalid",password=randomBytes(24).toString("hex");
    const {rows:[row]}=await admin.query("insert into users(name,email,password,role,email_verified_at) values($1,$2,$3,$4,now()) returning id,to_char(created_at at time zone 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') as stamp",[name,email,await hashPassword(password),role]);
    accounts.push({...row,email,password});
  }
  const owner=accounts[0];
  const approval=readHostApproval(String(owner.id),{purpose:"synthetic-room-admission",hostId:owner.id,email:owner.email,createdAtUtc:owner.stamp});
  const password=randomBytes(32).toString("hex");
  await bootstrap.query("alter role quizotab_pilot_app password '"+password+"'");
  for(const [setting,value] of [["project_id",pins.projectId],["branch_id",pins.branchId],["endpoint_id",pins.endpointId]]){
    assert.match(value,/^[a-z0-9-]+$/);
    await bootstrap.query("alter role quizotab_pilot_app set neon."+setting+"='"+value+"'");
  }
  const logins=join(dir,"browser-logins.json");
  writeFileSync(logins,JSON.stringify(accounts),{mode:0o600,flag:"wx"});
  const marker=join(dir,"creation-open");
  const env={};for(const key of ["SystemRoot","ComSpec","Path","TEMP","TMP","USERPROFILE","LOCALAPPDATA","APPDATA","HOME","PATH"])if(process.env[key])env[key]=process.env[key];
  Object.assign(env,{NODE_ENV:"development",QT_VISUAL_PORT:String(port),QT_VISUAL_PASSWORD:password,QT_VISUAL_CREATOR_ID:String(owner.id),QT_VISUAL_ADMISSION_MARKER:marker,
    QT_VISUAL_ADMISSION_MANIFEST:JSON.stringify(pins),APP_URL:"http://127.0.0.1:3101",SESSION_SECRET:randomBytes(32).toString("hex"),HMAC_SECRET:randomBytes(32).toString("hex"),NEXT_TELEMETRY_DISABLED:"1"});
  await pilotHostAdmission(db,pins,"host-add",approval);
  const child=spawn(process.execPath,[resolve("node_modules/next/dist/bin/next"),"dev","--turbopack","-H","127.0.0.1","-p","3101"],{env,stdio:"inherit",windowsHide:true});
  const exited=new Promise((ok,fail)=>{child.once("error",fail);child.once("exit",ok);});
  try{
    await pilotHostAdmission(db,pins,"host-open",approval);
    console.log("Organizer rehearsal credentials:",logins);
    const deadline=Date.now()+10*60*1000;
    try{
      writeFileSync(marker,"open",{flag:"wx"});
      while(Date.now()<deadline && child.exitCode===null){
        const {rows}=await admin.query("select id from tournaments where owner_id=$1 and scoring_engine_version='room_v1'",[owner.id]);
        if(rows.length){assert.equal(rows.length,1);console.log("UI-created tournament:",rows[0].id);break;}
        await sleep(500);
      }
    }finally{rmSync(marker,{force:true});await pilotHostAdmission(db,pins,"host-close");await pilotHostAdmission(db,pins,"host-verify-closed");}
    await exited;
  }finally{child.kill();}
}
