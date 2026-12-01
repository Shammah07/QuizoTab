// Optional browser regression. Run against the visual-review launcher only.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {join} from "node:path";
import {existsSync,mkdirSync} from "node:fs";

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
const chrome=[process.env.CHROME_BIN,join(process.env.ProgramFiles || "","Google/Chrome/Application/chrome.exe"),
  join(process.env["ProgramFiles(x86)"] || "","Microsoft/Edge/Application/msedge.exe")].find(p=>p && existsSync(p));
const browser=await chromium.launch({executablePath:chrome,headless:true});
try {
  const page=await browser.newPage(), origin="http://127.0.0.1:3100";
  const screenshots=process.env.QT_REVIEW_SCREENSHOTS;
  if(screenshots)mkdirSync(screenshots,{recursive:true});
  async function capture(name){if(screenshots)await page.screenshot({path:join(screenshots,name+".png")})}
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const width of [360,390,768,900,1024,1280,1440]) {
    await page.setViewportSize({width,height:844});
    await page.goto(origin+"/?lang=en");
    await page.getByRole("heading",{level:1}).last().waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await capture("homepage-en-"+width);
    const nav=page.getByRole("navigation",{name:"Main navigation"});
    if(width<800)await nav.getByRole("button",{name:"Product navigation"}).click();
    for(const category of ["Host","Features","Tournaments","Learning Institutions","For Business","Resources"]){
      const trigger=nav.getByRole("button",{name:category,exact:true});
      await trigger.focus();await page.keyboard.press("ArrowDown");
      const panel=page.locator("#"+await trigger.getAttribute("aria-controls"));
      await panel.locator("a").first().waitFor();
      assert.ok(await panel.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth+1}),category+" fits "+width);
      assert.equal(await trigger.getAttribute("aria-expanded"),"true");
      for(const href of await panel.locator("a").evaluateAll(links=>links.map(a=>a.getAttribute("href")))){
        if(href.startsWith("/#"))assert.equal(await page.locator(href.slice(1)).count(),1,href);
      }
      if(width===1440 || width===390)await capture(category.replaceAll(" ","-")+"-"+width);
      await page.keyboard.press("Escape");assert.equal(await trigger.getAttribute("aria-expanded"),"false");
    }
    await nav.getByRole("button",{name:"Tournaments",exact:true}).click();
    await nav.getByRole("link",{name:"See how it works"}).click();
    await page.waitForURL("**/#steps");assert.equal(await page.locator("#steps li").count(),6);
    await page.getByRole("link",{name:"Follow a tournament",exact:true}).click();
    await page.getByRole("heading",{name:"Watch a tournament"}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  }
  await page.getByRole("textbox",{name:"Guest code"}).fill("BAD");
  await page.getByRole("button",{name:"Open tournament"}).click();
  await page.getByText("Check the guest code and try again.").waitFor();
  assert.equal(await page.getByRole("textbox").getAttribute("aria-invalid"),"true");
  await page.goto(origin+"/host/t?lang=sw");
  await page.getByRole("heading",{name:"Tazama mashindano"}).waitFor();
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:844});await page.goto(origin+"/?lang=en");
    await page.getByRole("link",{name:"Badilisha kuwa Kiswahili"}).click();
    await page.getByRole("heading",{name:/Geuza maarifa/}).waitFor();
    await capture("homepage-sw-"+width);
    if(width===390)await page.getByRole("button",{name:"Menyu ya bidhaa"}).click();
    await page.getByRole("button",{name:"Taasisi za elimu",exact:true}).click();
    await capture("institutions-sw-"+width);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await page.setViewportSize({width:1440,height:900});
  await page.goto(origin+"/?lang=en");
  const trigger=page.locator("#product-trigger-1"), panel=page.locator("#product-panel-1");
  await trigger.hover();await panel.waitFor();
  await panel.locator("a").first().hover();await page.waitForTimeout(250);
  assert.equal(await trigger.getAttribute("aria-expanded"),"true");
  await page.mouse.move(5,850);await panel.waitFor({state:"hidden"});
  assert.equal(await page.locator("#sample-scene").count(),0);
  const film=page.locator("#showcase video");await film.scrollIntoViewIfNeeded();
  assert.equal(await film.evaluate(v=>v.paused),true);
  await film.evaluate(v=>v.play());await page.waitForFunction(()=>document.querySelector("video").currentTime>0.1);
  assert.equal(await film.evaluate(v=>v.videoWidth),2560);
  await film.evaluate(v=>v.pause());
  await film.evaluate(v=>{v.currentTime=60});
  await page.waitForFunction(()=>!document.querySelector("video").seeking);
  await film.evaluate(v=>v.play());
  await page.waitForFunction(()=>document.querySelector("video").currentTime>60.1);
  await film.evaluate(v=>v.pause());
  await page.emulateMedia({reducedMotion:"no-preference"});
  const pause=page.getByRole("button",{name:"Pause rotation"});
  assert.equal((await pause.textContent()).trim(),"");
  await pause.click();await page.getByRole("button",{name:"Resume rotation"}).click();
  for(const path of ["/quiz","/quiz/new","/host","/host/new"]){
    await page.goto(origin+path);await page.waitForURL("**/login?**");
    assert.equal(await page.locator("input[name=next]").inputValue(),path);
    await page.locator("a[href^='/register']").click();
    assert.equal(await page.locator("input[name=next]").inputValue(),path);
  }
  for(const path of ["/play","/quiz/explore","/host/t"]){
    const response=await page.goto(origin+path);assert.equal(response.status(),200);assert.equal(new URL(page.url()).pathname,path);
  }
  console.log("Passed product menus, public routes, login and signup destinations, guest access, anchor navigation and bilingual layouts.");
} finally { await browser.close(); }
