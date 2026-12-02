// Local Chrome + native PostgreSQL; all tournament mutations use visible application controls.
import assert from "node:assert/strict";
import {readFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {createRequire} from "node:module";
const [file,out,step="create",id,stage]=process.argv.slice(2);
const accounts=JSON.parse(readFileSync(file,"utf8"));
assert.deepEqual(accounts.map(a=>a.email),["organizer@organizer.invalid","judge@organizer.invalid","reviewer@organizer.invalid"]);
const origin="http://127.0.0.1:3101";
const {chromium}=createRequire(import.meta.url)(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
const browser=await chromium.launch({channel:"chrome"});
mkdirSync(out,{recursive:true});
const button=(p,name)=>p.getByRole("button",{name,exact:true});
async function page(actor,width=1200){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
  p.setDefaultTimeout(20000);
  await p.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  if(actor!==undefined){
    await p.goto(origin+"/login?next=/account");await p.locator("[type=email]").fill(accounts[actor].email);
    await p.locator("[type=password]").fill(accounts[actor].password);await p.locator("button[type=submit]").click();await p.waitForURL(origin+"/account");
  }
  return p;
}
async function screenshot(p,name){assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:join(out,name+".png"),style:"nextjs-portal{display:none!important}"});}
async function mutation(p,fn){
  const response=p.waitForResponse(r=>r.url().startsWith(origin+"/api/") && ["PATCH","POST","PUT"].includes(r.request().method()));
  await fn();const r=await response;assert.ok(r.ok(),r.status()+" "+new URL(r.url()).pathname+" "+(r.ok()?"":await r.text()));
}
try{
  const owner=await page(0);
  if(step==="create"){
    await owner.goto(origin+"/host/new");await owner.getByRole("button",{name:/Choose championship/i}).click();
    await owner.getByLabel("Tournament name").fill("R1 Coastal Schools Championship");
    await owner.getByLabel("Category",{exact:true}).fill("Synthetic school teams");
    await owner.getByLabel("Use independent room score review").check();
    await mutation(owner,()=>button(owner,"Create tournament").click());
    await owner.waitForURL(/\/host\/[0-9a-f-]{36}/);console.log("Created:",new URL(owner.url()).pathname);
  }else{
    assert.match(id,/^[a-f0-9-]{36}$/);const dashboard=origin+"/host/"+id;
    const tab=t=>owner.goto(dashboard+"?tab="+t);
    if(step==="setup"){
      await tab("settings");await owner.getByLabel("Teams that qualify").selectOption("2");
      await owner.getByLabel("Remove the last match").click();
      const remove=owner.locator('button[title="Remove this round"]:enabled');
      while(await remove.count())await remove.last().click();
      await mutation(owner,()=>button(owner,"Save settings").click());
      await tab("teams");
      for(const team of ["Amber","Cobalt","Jade","Ochre"]){
        await owner.getByLabel("Team name",{exact:true}).fill(team);await mutation(owner,()=>button(owner,"Add team").click());await owner.getByLabel("Edit "+team,{exact:true}).waitFor();
      }
      await tab("rooms");await owner.getByLabel("Room name",{exact:true}).fill("Assembly Hall");await mutation(owner,()=>button(owner,"Add room").click());
      for(const [actor,role] of [[1,"judge"],[2,"room_host"]]){
        await owner.getByLabel("Verified account email").fill(accounts[actor].email);await owner.getByLabel("Room staff role").selectOption(role);
        await mutation(owner,()=>button(owner,"Assign account").click());
      }
      await tab("operations");await button(owner,"Edit competition plan").click();
      const rounds=owner.getByLabel("Competition round");
      for(const value of await rounds.locator("option").evaluateAll(opts=>opts.map(o=>o.value))){
        await rounds.selectOption(value);await button(owner,"Add question").click();await owner.getByLabel("Maximum",{exact:true}).fill("5");
      }
      await mutation(owner,()=>button(owner,"Save plan").click());
      await owner.goto(dashboard+"?lang=sw");await screenshot(owner,"owner-sw");
    }else if(step==="draw"){
      await tab("draw");const section=owner.locator("section").filter({has:owner.getByRole("heading",{name:stage,exact:true})}).last();
      await mutation(owner,()=>button(section,"Generate").click());
      const rooms=section.getByLabel("Room",{exact:true});await rooms.first().waitFor();
      for(let i=0;i<await rooms.count();i++)await mutation(owner,()=>rooms.nth(i).selectOption({label:"Assembly Hall"}));
      await mutation(owner,()=>button(section,"Release to the audience").click());
    }else if(step==="score"){
      const judge=await page(1,390),host=await page(2,820);
      for(const p of [judge,host]){await p.goto(origin+"/staff");await p.locator('a[href^="/staff/'+id+'/"]').first().click();}
      const fixture=judge.getByLabel("Released competition"), reviewFixture=host.getByLabel("Released competition");
      await fixture.waitFor();const options=await fixture.locator("option").evaluateAll(opts=>opts.filter(o=>!o.textContent.includes("Complete")).map(o=>o.value));
      assert.ok(options.length);
      for(const value of options){
        await fixture.selectOption(value);await reviewFixture.selectOption(value);
        const teams=judge.getByLabel("Team",{exact:true});await teams.waitFor();
        const opts=await teams.locator("option").evaluateAll(list=>list.map(o=>({id:o.value,name:o.textContent.trim()})));
        for(const t of opts){
          await teams.selectOption(t.id);const points={Amber:5,Cobalt:4,Jade:3,Ochre:2}[t.name];assert.ok(points,t.name);
          await judge.locator("input[name=points]").fill(String(points));await screenshot(judge,"judge-mobile");
          await mutation(judge,()=>button(judge,"Submit for review").click());await button(judge,"Awaiting review").waitFor();
          await button(host,"Refresh room").click();await button(host,"Approve").waitFor();await screenshot(host,"room-host-tablet");
          await mutation(host,()=>button(host,"Approve").click());await host.getByText("Saved.",{exact:true}).waitFor();
        }
        await mutation(host,()=>host.getByRole("button",{name:/^Complete /}).click());await host.getByText("Saved.",{exact:true}).waitFor();
      }
    }else if(step==="accessibility"){
      const axePath=createRequire(import.meta.url).resolve("axe-core/axe.min.js",{paths:[process.env.QT_PLAYWRIGHT_CORE]});
      const screens=[[owner,"/host/new?lang=sw",390],[owner,"/host/"+id+"?tab=rooms&lang=sw",820],
        [await page(1,390),"/staff?lang=sw",390],[await page(2,820),"/staff?lang=sw",820],
        [await page(),"/host/t/"+id+"/standings?lang=en",1200]];
      for(const [p,path,width] of screens){
        await p.setViewportSize({width,height:900});await p.goto(origin+path);
        if(path.startsWith("/staff"))await p.locator('a[href^="/staff/'+id+'/"]').first().click();
        await p.locator("main h1").first().waitFor();await p.addScriptTag({path:axePath});
        const findings=await p.evaluate(async()=>{const r=await window.axe.run({exclude:["nextjs-portal"]},{runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]});return r.violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target.join(",")).slice(0,6),v.nodes.length]);});
        console.log(path,width,JSON.stringify(findings));
        assert.deepEqual(findings,[],path);
        if(path.includes("/new"))await screenshot(p,"creation-sw-mobile");
      }
    }else if(step==="access"){
      await tab("share");
      const code=(await owner.locator("p.wide").innerText()).trim();
      const guest=await page(undefined,390);await guest.goto(origin+"/host/t");await guest.getByLabel("Guest code").fill(code);
      await button(guest,"Open tournament").click();await guest.getByRole("link",{name:"Tournament standings"}).click();
      await guest.getByRole("heading",{name:"Official champion"}).waitFor();
      const display=button(guest,"Full screen");await display.focus();await guest.keyboard.press("Enter");
      await button(guest,"Exit full screen").click();
      const cdp=await guest.context().newCDPSession(guest);
      await cdp.send("Network.enable");await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:200,downloadThroughput:128000,uploadThroughput:64000});
      const times=[];const urls=[];
      guest.on("requestfinished",r=>{if(r.url().includes("/api/tournaments/")){const t=r.timing();times.push(Math.round(t.responseEnd));}urls.push(r.resourceType());});
      await guest.waitForTimeout(13500);assert.ok(times.length>0 && times.length<=3);
      assert.equal(urls.filter(t=>t==="media").length,0);
      console.log("Throttled 13.5 s sample, standings request milliseconds",times);
      const toggle=owner.getByRole("button",{name:/Live standings/});
      assert.equal(await toggle.getAttribute("aria-pressed"),"true");
      const save=()=>mutation(owner,()=>owner.getByRole("button",{name:/save/i}).last().click());
      await toggle.click();await save();
      try{await guest.getByText("This tournament view is unavailable.",{exact:true}).waitFor();assert.equal(await guest.getByRole("heading",{name:"Official champion"}).count(),0);}
      finally{await toggle.click();await save();}
      await guest.goto(origin+"/host/t/"+id+"/standings?lang=sw");await guest.getByRole("heading",{name:"Bingwa rasmi"}).waitFor();
      await screenshot(guest,"standings-sw-mobile");
    }else if(step==="dispute" || step==="neutral"){
      const judge=await page(1),host=await page(2);
      for(const p of [judge,host]){
        await p.goto(origin+"/staff");await p.locator('a[href^="/staff/'+id+'/"]').first().click();
        const fixtures=p.getByLabel("Released competition");await fixtures.waitFor();
        const final=await fixtures.locator("option").last().getAttribute("value");await fixtures.selectOption(final);
      }
      const neutral=step==="neutral";
      await judge.getByLabel("Team",{exact:true}).selectOption({label:neutral?"Cobalt":"Amber"});
      await judge.locator("input[name=points]").fill(neutral?"3":"0");await judge.getByLabel("Reason for change").fill("Recheck the final answer on the signed synthetic sheet.");
      await mutation(judge,()=>button(judge,"Propose correction").click());
      if(neutral){
        await button(host,"Refresh room").click();await mutation(host,()=>button(host,"Approve").click());
        await host.getByText("Saved.",{exact:true}).waitFor();
      }else{
      await tab("operations");await owner.getByLabel("Ruling").selectOption("uphold");
      await owner.locator('form:has(select[name=action]) input[name=reason]').fill("The signed synthetic record confirms the original award.");
      await mutation(owner,()=>button(owner,"Record ruling").click());
      await button(host,"Refresh room").click();await host.getByLabel("Reason for rejection").fill("Original final award upheld by the organizer.");
      await mutation(host,()=>button(host,"Reject").click());
      }
    }else if(step==="spectator"){
      await tab("share");let changed=false;
      for(const title of ["Live standings","Draw and rounds"]){const toggle=owner.getByRole("button",{name:new RegExp(title)});if(await toggle.getAttribute("aria-pressed")==="false"){await toggle.click();changed=true;}}
      if(changed)await mutation(owner,()=>owner.getByRole("button",{name:/save/i}).last().click());
      const guest=await page(undefined,390);await guest.goto(origin+"/host/t/"+id+"/standings");
      await guest.getByRole("heading",{name:"Official champion"}).waitFor();
      await screenshot(guest,"official-champion");console.log("Public champion:",await guest.getByRole("heading",{name:"Official champion"}).locator("..").innerText());
    }else throw Error("Unknown step");
  }
  console.log("Verified",step,stage??"");
}finally{await browser.close();}
