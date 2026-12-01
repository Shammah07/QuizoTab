import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({ reducedMotion:"reduce" });
  await page.goto("http://127.0.0.1:3100/?lang=en");
  const workflow = page.locator(".workflow");
  for (const width of [360,390,768,900,940,1024,1100,1280,1440]) {
    await page.setViewportSize({width,height:900});
    const layout = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      return {
        overflow:document.documentElement.scrollWidth > innerWidth,
        audience:rect("#uses [role=tablist]").right <= rect("#panel-uses").left,
        inner:rect("#panel-uses > div").right <= rect("#panel-uses > div:last-child").left,
        screens:rect("#demo-view-judge").right <= rect("#demo-view-admin").left &&
          rect("#demo-view-admin").right <= rect("#demo-view-room").left
      };
    });
    assert.deepEqual(layout,{overflow:false,audience:width>=740,inner:width>=740,screens:width>=740},String(width));
    console.log(width,layout);
  }
  await workflow.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1400);
  assert.equal(await workflow.getAttribute("data-tick"),"0");
  await page.emulateMedia({reducedMotion:"no-preference"});
  const wait = tick => page.waitForFunction(n=>document.querySelector(".workflow").dataset.tick===n,String(tick));
  const official = page.locator("#demo-view-room ol");
  const baseline = await official.innerText();
  const bottom = () => page.locator("#steps").evaluate(el=>el.offsetTop);
  const start = await bottom();
  for(let cycle=0;cycle<2;cycle++) {
    await wait(4);
    assert.equal(await official.innerText(),baseline);
    assert.equal(await bottom(),start);
    await wait(6);
    assert.notEqual(await official.innerText(),baseline);
    assert.equal(await bottom(),start);
    await wait(0);
    assert.equal(await official.innerText(),baseline);
  }
  await page.getByRole("button",{name:"Pause demonstration"}).click();
  await page.getByRole("button",{name:/raise Kilimanjaro/i}).click();
  await page.waitForTimeout(1450);
  assert.equal(await workflow.getAttribute("data-tick"),"0");
  await page.getByRole("button",{name:"Submit score",exact:true}).click();
  assert.equal(await official.innerText(),baseline);
  await page.getByRole("button",{name:"Approve score",exact:true}).click();
  assert.notEqual(await official.innerText(),baseline);
  await page.getByRole("button",{name:"Resume demonstration"}).click();
  await wait(0);await wait(1);
  await page.goto("http://127.0.0.1:3100/?lang=sw");
  await page.getByRole("button",{name:"Sitisha",exact:true}).waitFor();
  console.log("Two automatic cycles, manual score and review, pause, restart, resume and Kiswahili controls passed.");
} finally {
  await browser.close();
}
