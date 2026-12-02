// Browser acceptance for the installed web edition, against the disposable launcher.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
const browser=await chromium.launch({channel:"chrome"});
try {
  for(const [width,height,lang] of [[1440,900,"en"],[390,844,"sw"]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
    const requests=[];
    page.on("request",r=>{if(new URL(r.url()).pathname.endsWith(".mp4"))requests.push(r)});
    await page.goto("http://127.0.0.1:3100/?lang="+lang,{waitUntil:"load"});
    const film=page.locator("#showcase video");
    assert.equal(await film.count(),1);
    assert.equal(await film.getAttribute("src"),"/media/create-compete-connect-v3.mp4");
    assert.equal(await page.locator("#sample-scene").count(),0);
    assert.equal(requests.length,0);
    await film.scrollIntoViewIfNeeded();
    assert.ok(await film.evaluate(v=>v.paused && v.muted && v.playsInline));
    const poster=await page.request.get(await film.evaluate(v=>v.poster));
    assert.ok(poster.ok());
    await film.evaluate(v=>v.play());
    await page.waitForFunction(()=>document.querySelector("#showcase video").currentTime>.1);
    await film.evaluate(v=>v.pause());
    const metadata=await film.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration]);
    assert.deepEqual(metadata,[2560,1440,116]);
    await film.evaluate(v=>{v.currentTime=83});
    await page.waitForFunction(()=>!document.querySelector("#showcase video").seeking);
    await film.evaluate(v=>v.play());
    await page.waitForFunction(()=>document.querySelector("#showcase video").currentTime>83.1);
    assert.ok(await film.evaluate(v=>v.getBoundingClientRect().right<=innerWidth));
    assert.equal(await film.locator("track").count(),2);
    const captions=film.locator('track[srclang="'+lang+'"]');
    const cueFile=await page.request.get(await captions.evaluate(track=>track.src));
    assert.ok(cueFile.ok());
    assert.match(await cueFile.text(),/^WEBVTT/);
    const transcript=page.locator("#showcase figcaption a");
    const transcriptFile=await page.request.get(await transcript.evaluate(link=>link.href));
    assert.ok(transcriptFile.ok());
    assert.ok((await transcriptFile.text()).includes(lang==="en"?"Corporate training":"wasilisho"));
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.reload({waitUntil:"domcontentloaded"});
    await film.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>!document.querySelector("#showcase video").paused && document.querySelector("#showcase video").currentTime>.1);
    console.log(width,lang,"initial MP4 requests 0, poster bytes",(await poster.body()).length,"metadata",metadata,"autoplay, controls and seeking passed");
    await page.close();
  }
} finally {await browser.close()}
