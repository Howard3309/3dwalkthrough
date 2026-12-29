import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import {pathToFileURL} from "node:url";
const browser=await chromium.launch({ executablePath:process.env.BROWSER_PATH||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"] });
try{
 const p=await browser.newPage({viewport:{width:1250,height:810},offline:true});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message.slice(0,80)));
 const shot=async name=>{
  await p.evaluate(()=>Promise.all([...document.querySelectorAll("image")].map(el=>{const im=new Image();im.src=el.href.baseVal;return im.decode()})));
  await p.screenshot({path:"qa/step14/check-"+name+".jpg",quality:90});
 };
 await p.goto(pathToFileURL(resolve("qa/step14/Alignment.html")).href);
 assert.equal(await p.locator("circle").count(),37);
 assert.equal(await p.locator('circle[fill="#ae4a16"]').count(),2);
 await shot("overview");
 await p.getByText("Bays 12 & 14",{exact:true}).click();
 await shot("west");
 await p.getByText("Ground",{exact:true}).click();
 assert.equal(await p.locator("circle").count(),0);
 await p.getByText("Ramp & lifts",{exact:true}).click();
 await shot("ground");
 await p.selectOption("#sheet","basement");
 await shot("cross");
 await p.getByText("B02",{exact:true}).click();
 await p.getByText("South stair",{exact:true}).click();
 await p.selectOption("#sheet","common");
 await p.locator("#fade").fill("60");
 assert.equal(await p.locator("#trace").evaluate(n=>n.style.opacity),"0.6");
 await shot("stair");
 await p.setViewportSize({width:390,height:844});
 await p.getByText("Full site",{exact:true}).click();
 await p.getByText("B01",{exact:true}).click();
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390));
 await shot("mobile");
 assert.deepEqual(errors,[]);
 console.log("PASS · all three models, both drawings, 37 distinct markers, 2 duplicated symbols, opacity and mobile width");
}finally{await browser.close()}
