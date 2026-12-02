// Run against the disposable visual-review launcher only. Inputs and frames stay outside Git.
import sharp from "sharp";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve, isAbsolute } from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const [mode, logins, output] = process.argv.slice(2);
assert.ok(["champion","public","quiz","organizer","draw","score","business","spectator","edit-fields","progression"].includes(mode) && isAbsolute(output) && isAbsolute(logins));
const root=process.cwd(), dir=resolve(output);
assert.ok(!dir.toLowerCase().startsWith(root.toLowerCase()));
mkdirSync(dir,{recursive:true});
const commit=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
const accounts=JSON.parse(readFileSync(logins,"utf8"));
const id=accounts[0].email.match(/^owner\.([0-9a-f-]{36})@stage\.invalid$/)?.[1];
assert.ok(id && accounts.length===5);
const origin="http://127.0.0.1:3100";
const { chromium }=createRequire(import.meta.url)(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
const browser=await chromium.launch({channel:"chrome"});
async function screen(actor) {
  const win=await browser.newPage({viewport:{width:1024,height:840},deviceScaleFactor:4,reducedMotion:"reduce"});
  win.setDefaultTimeout(60000);
  await win.route("**/*",route=>{
    const url=new URL(route.request().url());
    return url.origin===origin || ["blob:","data:"].includes(url.protocol)?route.continue():route.abort();
  });
  if(actor!==undefined){
    await go(win,"/login?next=/account");
    await win.locator("[type=email]").fill(accounts[actor].email);
    await win.locator("[type=password]").fill(accounts[actor].password);
    await win.locator("button[type=submit]").click();
    await win.waitForURL(origin+"/account");
  }
  return win;
}
async function go(win,path){
  const r=await win.goto(origin+path,{waitUntil:"domcontentloaded"});
  assert.equal(r.status(),200);
  await win.addStyleTag({content:"html{scroll-behavior:auto!important}nextjs-portal{display:none!important}"});
}
async function take(win,name,element,height=520){
  console.log("Preparing",name);
  await element.waitFor({state:"visible"});
  await win.evaluate(()=>document.fonts.ready);
  await element.evaluate(el=>{
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const n=walker.currentNode;
      if(n.parentElement?.matches("script,style"))continue;
      if(/@stage\.invalid|[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}/i.test(n.textContent))
        n.textContent=n.textContent.replace(/[^\s()]*@stage\.invalid/gi,"synthetic account").replace(/[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}/gi,"sample");
    }

  });
  const data=await element.screenshot({type:"jpeg",quality:98,animations:"disabled",style:"nextjs-portal, .fixed.bottom-0:has(button){visibility:hidden!important}"});
  const shot=sharp(data);
  const info=await shot.metadata();
  const framed=await shot.extract({left:0,top:0,width:info.width,height:Math.min(info.height,height*4)}).jpeg({quality:97}).toBuffer();
  writeFileSync(join(dir,name+".jpg"),framed);
  console.log("Captured",name);
}
// End a shot between controls, even when a form is taller than the viewport.
async function takeThrough(win,name,parent,last){
  const [container,field]=await Promise.all([parent.boundingBox(),last.boundingBox()]);
  assert.ok(container && field);
  await take(win,name,parent,Math.ceil(field.y+field.height-container.y)+4);
}
async function api(win,path,data){
  const r=await win.request.fetch(origin+path,{method:data?"POST":"GET",maxRedirects:0,headers:{origin},...(data?{data}:{})});
  assert.ok(r.ok(),"Local application returned "+r.status());return r.json();
}
try {
  if(mode==="champion"){
    const owner=await screen(0);
    await go(owner,"/host/"+id);
    await take(owner,"champion",owner.getByRole("heading",{name:"Official final result"}).locator(".."));
    await go(owner,"/host/t/"+id+"/standings");
    const rows=owner.locator("ol").filter({has:owner.locator("details")}).first();
    await rows.locator("summary").first().click();
    await take(owner,"standings",rows);

  }
  if(mode==="public"){
    const win=await screen();
    await go(win,"/?lang=en");await take(win,"home",win.locator(".product-home > section").first(),540);
    await win.evaluate(()=>scrollTo(0,0));
    await win.locator("#product-trigger-0").hover();
    await win.locator("#product-panel-0 a").first().hover();
    await take(win,"nav",win.locator("#product-panel-0"));await win.keyboard.press("Escape");
    const tabs=win.locator("#uses [role=tab]");
    for(const i of [0,1,2,3]){await tabs.nth(i).click();await take(win,"audience-"+i,win.locator("#panel-uses"))}
    for(const path of ["/login","/register"]){await go(win,path);await take(win,path.slice(1),win.locator("form").first())}
  }
  if(mode==="organizer"){
    const owner=await screen(0);
    await go(owner,"/host/new");
    const format=owner.getByRole("button",{name:/Choose championship/i});
    await take(owner,"formats",format.locator(".."));
    await format.click();
    const name=owner.locator("form input").first();
    await name.fill("Staging championship");
    await takeThrough(owner,"configure",owner.locator("main form").first(),name);
    await go(owner,"/host/"+id);
    await take(owner,"guide",owner.getByRole("heading",{name:"Organizer setup guide"}).locator(".."));

    await go(owner,"/host/"+id+"?tab=teams");
    const roster=owner.getByRole("textbox",{name:"Search teams"}).locator("../..");
    await take(owner,"teams",roster.locator("ul").first());
    await go(owner,"/host/"+id+"?tab=rooms");
    const east=owner.getByRole("heading",{name:"East",exact:true}).locator("xpath=ancestor::li[1]");
    await take(owner,"rooms",east.locator("form").first());
    await take(owner,"assign",east.locator("form").filter({has:owner.locator("input[type=email]")}));
    await go(owner,"/host/"+id+"?tab=operations");
    await owner.getByRole("button",{name:"Edit competition plan"}).click();
    const plan=owner.getByRole("heading",{name:"Question plan"}).locator("..");
    await takeThrough(owner,"plan",plan,plan.locator("fieldset > div").nth(1));
    const operations=owner.getByRole("heading",{name:"East",exact:true}).first().locator("..");
    await takeThrough(owner,"readiness",operations,operations.locator("p").nth(1));
    await take(owner,"fixtures",operations.locator("article").first());
  }
  if(mode==="progression"){
    const owner=await screen(0);
    await go(owner,"/host/"+id+"?tab=draw");
    const final=owner.getByRole("heading",{name:"Grand finale",exact:true}).locator("xpath=ancestor::section[1]");
    await take(owner,"final-draw",final);
  }
  if(mode==="spectator"){
    const guest=await screen();
    await go(guest,"/host/t");
    await take(guest,"guest-entry",guest.locator("main form"));
    await go(guest,"/host/t/"+id+"/standings");
    const rows=guest.locator("ol").filter({has:guest.locator("details")}).first();
    await rows.locator("summary").first().click();
    await take(guest,"current-breakdown",rows);
  }
  if(mode==="business"){
    const editor=await screen(0);await go(editor,"/quiz/new");
    const q=editor.getByPlaceholder("Type the question");
    const card=q.locator('xpath=ancestor::*[.//input[@placeholder="Answer 1"]][1]');
    for(const [key,question,a,b] of [
      ["training","What should you do before lifting a heavy box?","Check the weight","Start lifting"],
      ["onboarding","Where can new colleagues find the leave policy?","Staff handbook","Events calendar"],
      ["assessment","Which handover includes enough detail?","Owner and next action","A ticket number only"],
      ["lesson","What causes the tides along our coast?","The Moon’s gravity","The afternoon breeze"],
      ["community","Which instrument belongs to a taarab ensemble?","Oud","Bagpipes"]
    ]){
      await q.fill(question);
      await editor.getByPlaceholder("Answer 1",{exact:true}).fill(a);await editor.getByPlaceholder("Answer 2",{exact:true}).fill(b);
      await take(editor,key,card);
    }
  }
  if(mode==="quiz" || mode==="edit-fields"){
    const owner=await screen(0);
    await go(owner,"/quiz/new");
    const title=owner.getByPlaceholder("e.g. East African Geography"),question=owner.getByPlaceholder("Type the question");
    await title.fill("Coastal geography");
    await title.blur();
    await takeThrough(owner,"editor",title.locator(".."),title);
    const card=question.locator('xpath=ancestor::*[.//input[@placeholder="Answer 1"]][1]');
    await card.locator("select").first().selectOption("60");
    for(let i=0;i<=12;i++){
      await question.fill("Which ocean borders Tanzania?".slice(0,i*4));
      if(i>=7){await owner.getByPlaceholder("Answer 1",{exact:true}).fill("Indian Ocean".slice(0,(i-6)*3));await owner.getByPlaceholder("Answer 2",{exact:true}).fill("Atlantic Ocean".slice(0,(i-6)*3))}
      await take(owner,"question-"+i,card,460);
    }
    if(mode==="quiz"){
      const player=await screen();
      const quiz=await api(owner,"/api/quizzes",{title:"Coastal geography",questions:[{text:"Which ocean borders Tanzania?",answers:["Indian Ocean","Atlantic Ocean"],correct:0,time:60,points:1}]});
      const game=await api(owner,"/api/host/games",{quiz_id:quiz.id}),path="/api/host/games/"+game.game_id;
      const {pin}=await api(owner,path);
      await go(owner,"/quiz/host/"+game.game_id);
      await take(owner,"lobby",owner.locator("[aria-label^='Game PIN']"));
      await go(player,"/play");const form=player.locator("form");
      for(let n=0;n<=6;n++){await form.locator("input").fill(pin.slice(0,n));await take(player,"pin-"+n,form)}
      await form.getByRole("button",{name:"Next",exact:true}).click();
      await player.locator("[name=nick]").fill("Mwanza Owls");await take(player,"nickname",form);
      await form.getByRole("button",{name:"Join",exact:true}).click();await player.getByText("You're in!",{exact:true}).waitFor();
      await api(owner,path+"/advance",{to:"start"});
      const answer=player.getByRole("button",{name:/Indian Ocean/});await answer.waitFor();
      await take(player,"answer",answer.locator("xpath=ancestor::div[.//p[contains(.,'Question 1 of')]][1]"),900);
      const receipt=player.waitForResponse(r=>new URL(r.url()).pathname==="/api/games/answer");
      await answer.click();assert.ok((await receipt).ok());await api(owner,path+"/advance",{to:"reveal"});
      const result=player.getByText("Correct!",{exact:true}).locator("../..");
      await result.waitFor();
      const award=(await result.locator(".wide").innerText()).trim().match(/^\+([\d,]+)$/)?.[1];
      assert.ok(award && Number(award.replaceAll(",",""))>0);
      await result.getByText("You're 1st of 1 with "+award+" points",{exact:true}).waitFor();
      console.log("Verified reveal and rank total",award);
      await take(player,"reveal",result);
      await api(owner,path+"/advance",{to:"end"});
    }
  }
  if(mode==="draw"){
    const owner=await screen(0);
    await go(owner,"/host/"+id+"?tab=teams");
    const name=owner.getByPlaceholder("e.g. The Quiz Wizards");
    await name.fill("Staging East A");
    await take(owner,"register-team",name.locator("xpath=ancestor::form"));
    await go(owner,"/host/"+id+"?tab=draw");
    const round=owner.getByRole("heading",{name:/Preliminary.*Match 1/i}).locator("xpath=ancestor::section[1]");
    await take(owner,"draw-released",round);
  }
  if(mode==="score"){
    const judge=await screen(1),host=await screen(3),guest=await screen();
    for(const win of [judge,host]){
      await go(win,"/staff");
      await win.locator("main a[href^='/staff/']").first().click();
    }
    const scoring=judge.getByRole("heading",{name:"Question scoring"}).locator("..");
    const board="/host/t/"+id+"/standings";
    await go(guest,board);
    const list=guest.locator("ol").filter({has:guest.locator("details")}).first();
    await list.waitFor();
    const before=await list.innerText();
    await take(guest,"before-score",list);
    const submit=scoring.getByRole("button",{name:"Submit for review",exact:true});
    assert.ok(await submit.isEnabled(),"An unused, authorized question slot is required");
    await scoring.locator("input[name=points]").fill("2");
    await take(judge,"judge",scoring);
    const submitted=judge.waitForResponse(r=>r.request().method()==="POST" && r.url().endsWith("/scores"));
    await submit.click();
    assert.equal((await submitted).status(),201);
    await scoring.getByRole("button",{name:"Awaiting review"}).waitFor();
    await take(judge,"submitted",scoring);
    await go(guest,board);await list.waitFor();assert.equal(await list.innerText(),before);
    await host.reload({waitUntil:"domcontentloaded"});
    const approve=host.getByRole("button",{name:"Approve",exact:true});
    await approve.waitFor();assert.equal(await approve.count(),1);
    await take(host,"review",approve.locator("xpath=ancestor::form"));
    const decision=host.waitForResponse(r=>r.request().method()==="POST" && r.url().endsWith("/decisions"));
    await approve.click();assert.equal((await decision).status(),200);
    await go(guest,board);await list.waitFor();assert.notEqual(await list.innerText(),before);
    await take(guest,"official",list);
  }
  writeFileSync(join(dir,mode+"-source.txt"),commit+"\n");
} catch(error){console.error(String(error.message).split("Call log:")[0]);process.exitCode=1} finally {await browser.close()}
