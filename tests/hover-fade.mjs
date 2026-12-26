import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const dest = "qa/terrace/motion/";
mkdirSync(dest, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.BROWSER_PATH, args: ["--disable-webgl"] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
const angle = () => p.locator("#compass-disc").evaluate((el) => parseFloat(el.style.transform.slice(7)));
try {
  await p.goto(
    (process.env.SHOWCASE_URL || pathToFileURL(resolve("preview/Serilingampally.html")).href) + "?level=11",
    { timeout: 80000 },
  );
  await p.waitForSelector("main[data-ready=true]");
  await p.waitForFunction(() => document.getElementById("angle-A1")?.style.opacity === "1");
  for (const [name, selector, x, y] of [
    ["Ground", "#ground-projection", 532, 326],
    ["Floor 1", "#angle-A1", 445, 560],
  ]) {
    await p.keyboard.press("Escape");
    await p.waitForSelector('main[data-level="all"]');
    await p.waitForTimeout(350);
    await p.locator('.level-rail [aria-label="' + name + '"]').click();
    await p.waitForFunction((s) => Number(document.querySelector(s)?.style.opacity) > 0, selector);
    const start = await angle();
    await p.mouse.move(x, y);
    const fade = await p.locator(selector).evaluate((el) => Number(el.style.opacity));
    await p.mouse.down();
    await p.mouse.move(x + 140, y - 62, { steps: 4 });
    await p.mouse.up();
    const end = await angle();
    assert.ok(Math.cos(start - end) < 0.98);
    await p.waitForFunction((s) => document.querySelector(s)?.style.opacity === "1", selector);
    assert.ok(Math.cos((await angle()) - end) > 0.9999);
    assert.equal(new URL(p.url()).searchParams.has("zone"), false);
    assert.equal(new URL(p.url()).searchParams.has("flat"), false);
    console.log("PASS", name, "starting opacity", fade, "drag retained after settling");
    await p.screenshot({ path: dest + name.replace(" ", "-") + ".jpg" });
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
