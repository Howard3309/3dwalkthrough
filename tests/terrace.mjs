// Default: self-contained HTML and software renderer. Set LIVE=1 for WebGL.
// SHOWCASE_URL also tests switching from the web derivative to the night master.
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const live = !!process.env.LIVE,
  online = !!process.env.SHOWCASE_URL;
const base = process.env.SHOWCASE_URL || pathToFileURL(resolve("preview/Serilingampally.html")).href;
const folder = "qa/terrace/" + (live ? "webgl" : online ? "production" : "offline") + "/";
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
  headless: true,
  args: [live ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
});
const p = await browser.newPage({
  viewport: { width: 1280, height: 800 },
  hasTouch: true,
  reducedMotion: "reduce",
});
p.setDefaultTimeout(live ? 130000 : 40000);
const errors = [];
p.on("pageerror", (err) => errors.push(err.message.slice(0, 120)));
const snap = async (name) => p.screenshot({ path: folder + name + ".jpg", quality: 90 });
const heading = () => p.locator("#compass-disc").evaluate((el) => parseFloat(el.style.transform.slice(7)));
const visible = async () => {
  await p.locator(".terrace-layer[data-ready=true] #terrace-1").waitFor();
};
const choose = async (name) => {
  const sheet = p.locator(".sheet-trigger");
  if (await sheet.isVisible()) await sheet.click();
  await p.locator('.level-button[aria-label="' + name + '"]:visible').click();
};
const back = async () => {
  await p.keyboard.press("Escape");
  await p.locator(".photo-viewer").waitFor({ state: "detached" });
  await visible();
};
const relative = (selector, x = 0.5, y = 0.5) =>
  p.locator(selector).evaluate(
    (el, [x, y]) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width * x, r.top + r.height * y];
    },
    [x, y],
  );
const photo = async (i, night = false) => {
  await p.waitForFunction(
    ({ i, night }) => {
      const gallery = document.querySelector(".photo-viewer");
      if (
        !gallery ||
        gallery.querySelectorAll(".photo-surface").length !== 1 ||
        !gallery.querySelectorAll(".photo-strip button")[i]?.matches("[aria-current=true]")
      )
        return false;
      const img = gallery.querySelector(".photo-surface img");
      return img?.complete && Math.max(img.naturalWidth, img.naturalHeight) === (night ? 3200 : 2048);
    },
    { i, night },
  );
  assert.equal(new URL(p.url()).searchParams.get("shot"), String(i + 1));
  assert.equal(
    await p.locator(".photo-meta strong").innerText(),
    ["Terrace plan", "Poolside", "Western deck", "Yoga garden", "Private dining"][i],
  );
};
async function drag(start, selector, touch = false) {
  const before = await heading(),
    transform = await p.locator(selector).evaluate((el) => el.style.transform);
  const [x, y] = start;
  const dx = x > 380 ? -155 : 68,
    dy = touch ? -54 : 55;
  if (touch) {
    const c = await p.context().newCDPSession(p);
    for (const step of [0, 0.5, 1, 2])
      await c.send("Input.dispatchTouchEvent", {
        type: step === 0 ? "touchStart" : step === 2 ? "touchEnd" : "touchMove",
        touchPoints: step === 2 ? [] : [{ x: x + dx * step, y: y + dy * step }],
      });
    await c.detach();
  } else {
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + dx, y + dy, { steps: live ? 2 : 5 });
    await p.mouse.up();
  }
  const expected = before - (dx * 0.58 * Math.PI * 2) / p.viewportSize().height;
  await p.waitForFunction(
    ({ expected, selector, transform }) =>
      Math.cos(parseFloat(document.querySelector("#compass-disc").style.transform.slice(7)) - expected) >
        0.9999 && document.querySelector(selector)?.style.transform !== transform,
    { expected, selector, transform },
  );
  const elevation = 45 + (dy * 360 * 0.58) / p.viewportSize().height;
  if (live)
    await p.waitForFunction((a) => {
      const c = window.tower.camera;
      return Math.abs(-c.getWorldDirection(c.position.clone()).y - Math.sin((a * Math.PI) / 180)) < 0.001;
    }, elevation);
  if (selector === "#terrace-projection") {
    const angle = await p.locator(selector).evaluate((el) => {
      const m = new DOMMatrix(el.style.transform);
      return (Math.asin(Math.sqrt(Math.abs((m.b * m.d) / (m.a * m.c)))) * 180) / Math.PI;
    });
    assert.ok(Math.abs(angle - elevation) < 1, JSON.stringify({ angle, elevation }));
  }
  assert.equal(new URL(p.url()).searchParams.has("zone"), false);
  assert.equal(new URL(p.url()).searchParams.has("view"), false);
}
try {
  await p.goto(base + "?level=terrace&quality=low&inspect=1", {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await p.waitForSelector("main[data-ready=true]");
  await visible();
  assert.equal(await p.locator("[data-renderer=cached]").count(), live ? 0 : 1);
  await snap("01-terrace-day");
  await drag(await relative("#terrace-2"), "#terrace-projection");
  await snap("02-orbit");
  await p.locator(".angle-reset").click();
  await p.locator('[aria-label="Open terrace plan and photos"]').click();
  await photo(0);
  await snap("03-north-up");
  await p.locator(".terrace-light").click();
  await photo(0, true);
  await back();
  await snap("04-terrace-night");
  console.log("PASS terrace orbit from pin, full plan, mode switch and return");
  for (const i of [1, 2, 3, 4]) {
    await p.locator("#terrace-" + i).click();
    await photo(i, true);
    if (online && i === 1) {
      await p.getByLabel("Zoom into photo").click();
      await p.waitForFunction(() => document.querySelector(".photo-surface img")?.naturalWidth === 7680);
      await p.getByLabel("Reset photo zoom").click();
    }
    await snap("05-night-" + i);
    await p.locator(".terrace-light").click();
    await photo(i);
    await snap("06-day-" + i);
    await p.locator(".terrace-light").click();
    await photo(i, true);
    await back();
  }
  console.log(
    "PASS all four registered views in both modes" + (online ? " and original 7680 px on zoom" : ""),
  );
  await p.locator('[aria-label="Day"]').click();
  await visible();
  await choose("Ground");
  await p.waitForSelector("#foot-tot-lot-01");
  await drag(await relative("#foot-tot-lot-01"), "#ground-projection");
  await snap("07-ground-orbit");
  await p.locator(".angle-reset").click();
  await p.locator("#foot-tot-lot-01").click();
  assert.equal(new URL(p.url()).searchParams.get("zone"), "tot-lot-01");
  await p.keyboard.press("Escape");
  await choose("Floor 6");
  await p.waitForFunction(() => document.querySelector("#angle-A1")?.style.opacity === "1");
  await drag(await relative("#anchor-A1 button"), "#angle-A1");
  assert.equal(await p.locator(".angled-flats img").count(), 4);
  await snap("08-floor-orbit");
  console.log("PASS Ground drag from a courtyard followed by click, Floor 6 orbit from a label");
  await choose("Terrace");
  await visible();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(500);
  await snap("09-mobile");
  await drag(await relative("#terrace-3"), "#terrace-projection", true);
  await snap("10-mobile-orbit");
  await p.locator("#terrace-4").tap();
  await photo(4);
  await snap("11-mobile-dining");
  await p.locator(".terrace-light").tap();
  await photo(4, true);
  await back();
  console.log("PASS 390 px touch drag, tap and night switch");
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(p.url(), errors);
  await snap("failure");
  throw e;
} finally {
  await browser.close();
}
