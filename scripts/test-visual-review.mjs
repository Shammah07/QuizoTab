// Optional browser regression. Run against the visual-review launcher only.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {join} from "node:path";
import {existsSync} from "node:fs";

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
const chrome=[process.env.CHROME_BIN,join(process.env.ProgramFiles || "","Google/Chrome/Application/chrome.exe"),
  join(process.env["ProgramFiles(x86)"] || "","Microsoft/Edge/Application/msedge.exe")].find(p=>p && existsSync(p));
const browser=await chromium.launch({executablePath:chrome,headless:true});
try {
  const page=await browser.newPage(), origin="http://127.0.0.1:3100";
  for(const width of [360,390,768,1024,1440]) {
    await page.setViewportSize({width,height:844});
    await page.goto(origin);
    const nav=page.getByRole("navigation",{name:"Main navigation"}).filter({visible:true});
    await nav.getByRole("link",{name:"Watch",exact:true}).click();
    await page.getByRole("heading",{name:"Watch a tournament"}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  }
  await page.getByRole("textbox",{name:"Guest code"}).fill("BAD");
  await page.getByRole("button",{name:"Open tournament"}).click();
  await page.getByText("Check the guest code and try again.").waitFor();
  assert.equal(await page.getByRole("textbox").getAttribute("aria-invalid"),"true");
  await page.goto(origin+"/host/t?lang=sw");
  await page.getByRole("heading",{name:"Tazama mashindano"}).waitFor();
  console.log("Passed public navigation, directory layout, invalid code and Kiswahili checks.");
} finally { await browser.close(); }
