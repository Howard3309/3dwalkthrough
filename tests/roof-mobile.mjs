import { chromium } from "playwright-core";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.BROWSER_PATH, args: ["--disable-webgl"] });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => console.log(e.message.slice(0, 160)));
  p.setDefaultTimeout(150000);
  await p.goto(process.env.TEST_FILE || "file://" + resolve("preview/Serilingampally.html"), {
    waitUntil: "domcontentloaded",
  });
  await p.waitForSelector("main[data-ready=true]");
  await p.waitForTimeout(600);
  const state = await p.evaluate(() => [
    document.querySelector("canvas").ariaLabel,
    !!window.towerAssets["/terrace/roof.glb"],
    Object.keys(window.towerAssets).filter((s) => s.startsWith("/orbit/")).length,
  ]);
  console.log(state);
  assert.equal(state[1], true);
  assert.equal(state[2], 96);
  await p.screenshot({ path: "qa/terrace3d/07-cached-mobile.jpg", quality: 92 });
  await p.locator(".sheet-trigger").tap();
  await p.locator(".level-sheet [aria-label=Terrace]").tap();
  await p.waitForSelector("#terrace-1");
  await p.waitForTimeout(450);
  await p.screenshot({ path: "qa/terrace3d/08-mobile-terrace.jpg", quality: 92 });
  await p.locator("#terrace-1").tap();
  await p.waitForURL(/shot=2/);
  console.log("mobile gallery pass");
} finally {
  await b.close();
}
