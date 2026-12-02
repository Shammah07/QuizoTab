// Browser acceptance against the disposable visual-review launcher only.
import assert from "node:assert/strict";
import {readFileSync,mkdirSync} from "node:fs";
import {join,isAbsolute} from "node:path";
import {createRequire} from "node:module";
const [mode,logins,out]=process.argv.slice(2);
assert.ok(["quiz","rooms"].includes(mode) && isAbsolute(logins) && isAbsolute(out));
const accounts=JSON.parse(readFileSync(logins,"utf8"));
const id=accounts[0].email.match(/^owner\.([0-9a-f-]{36})@stage\.invalid$/)?.[1];
assert.ok(id && accounts.length===5);
const origin="http://127.0.0.1:3100";
const {chromium}=createRequire(import.meta.url)(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
const browser=await chromium.launch({channel:"chrome"});
mkdirSync(out,{recursive:true});
async function page(actor,width=390){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
  p.setDefaultTimeout(60000);
  await p.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  if(actor!==undefined){
    await p.goto(origin+"/login?next=/account");
    await p.locator("[type=email]").fill(accounts[actor].email);
    await p.locator("[type=password]").fill(accounts[actor].password);
    await p.locator("button[type=submit]").click();
    await p.waitForURL(origin+"/account");
  }
  return p;
}
async function shot(p,name){
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Horizontal overflow: "+name);
  await p.screenshot({path:join(out,name+".png"),style:"nextjs-portal{display:none!important}"});
}
const button=(p,name)=>p.getByRole("button",{name,exact:true});
try{
  if(mode==="rooms"){
    const owner=await page(0),judge=await page(1),host=await page(3,1100),guest=await page();
    await owner.goto(origin+"/host/"+id+"?lang=sw");
    await owner.getByText("Hali ya vyumba",{exact:true}).waitFor();
    await shot(owner,"organizer-mobile-sw");
    await owner.getByRole("combobox",{name:"Sehemu ya mashindano"}).selectOption("operations");
    await owner.getByRole("button",{name:"Edit competition plan"}).waitFor();
    for(const p of [judge,host]){
      await p.goto(origin+"/staff?lang=en");
      await p.locator('main a[href^="/staff/"]').first().click();
    }
    await button(judge,"Next question").click();
    const q=judge.getByLabel("Question",{exact:true});
    const question=await q.inputValue();
    await button(judge,"Previous question").click();
    assert.notEqual(await q.inputValue(),question);
    await button(judge,"Next question").click();
    await judge.locator("input[name=points]").fill("2");
    await shot(judge,"judge-mobile");
    await guest.goto(origin+"/host/t/"+id+"/standings");
    const standings=guest.locator("ol").filter({has:guest.locator("summary")});
    const before=await standings.innerText();
    await button(judge,"Submit for review").click();
    await button(judge,"Awaiting review").waitFor();
    await guest.reload();
    assert.equal(await standings.innerText(),before);
    await button(host,"Refresh room").click();
    const approve=button(host,"Approve");
    await approve.waitFor();assert.equal(await approve.count(),1);
    await shot(host,"room-host-review");
    await approve.click();await host.getByText("Saved.",{exact:true}).waitFor();
    await guest.reload();assert.notEqual(await standings.innerText(),before);
    await standings.locator("summary").first().click();
    await shot(guest,"spectator-official");
    console.log("Verified mobile organizer navigation, question selection, pending exclusion and independent approval on local PostgreSQL.");
  }else{
    const owner=await page(0,1200),player=await page();
    await owner.goto(origin+"/quiz/new");
    const name="Coastal knowledge "+Date.now().toString(36);
    await owner.getByPlaceholder("e.g. East African Geography").fill(name);
    for(const [i,q] of ["Which ocean borders Tanzania?","Which city is on the coast?"].entries()){
      if(i)await button(owner,"Add question").click();
      await owner.getByPlaceholder("Type the question").nth(i).fill(q);
      await owner.getByPlaceholder("Answer 1",{exact:true}).nth(i).fill(i?"Tanga":"Indian Ocean");
      await owner.getByPlaceholder("Answer 2",{exact:true}).nth(i).fill(i?"Dodoma":"Atlantic Ocean");
    }
    await button(owner,"Save quiz").click();await owner.waitForURL("**/edit");
    await owner.goto(origin+"/quiz");await owner.getByLabel("Find a quiz").fill(name);
    await button(owner,"Host live").click();await button(owner,"Open the big screen").click();
    const pin=await owner.locator("[aria-label^='Game PIN']").innerText();
    await button(owner,"Copy player link").waitFor();
    await owner.getByLabel("Move on automatically").uncheck();
    await shot(owner,"quiz-lobby");
    await player.goto(origin+"/play");await player.locator("[name=pin]").fill(pin.trim());
    await button(player,"Next").click();await player.locator("[name=nick]").fill("Coastal Owls");
    await button(player,"Join").click();await button(owner,"Start the quiz").click();
    for(const [i,answer] of ["Indian Ocean","Tanga"].entries()){
      await player.getByRole("button",{name:new RegExp(answer)}).click();
      await player.getByText("Correct!",{exact:true}).waitFor();
      if(!i){
        await shot(player,"quiz-reveal");
        await button(owner,"Show leaderboard").click();
        await owner.getByRole("heading",{name:"Leaderboard"}).waitFor();
        await button(owner,"Next question").click();
      }else await button(owner,"Final results").click();
    }
    await owner.getByRole("heading",{name:/Coastal Owls wins/}).waitFor();await shot(owner,"quiz-results");
    console.log("Verified two-question creation, PIN join, two answers, reveal, leaderboard and podium on local PostgreSQL.");
  }
}finally{await browser.close()}
