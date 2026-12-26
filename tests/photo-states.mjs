// Run against an HTTP build so each image can be delayed or failed independently.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const root = process.env.SHOWCASE_URL || "http://127.0.0.1:3399/";
const dir = "qa/rotate/states/";
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
  headless: true,
  args: ["--disable-webgl"],
});
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
p.setDefaultTimeout(50000);
const errors = [],
  requests = [];
p.on("pageerror", (e) => errors.push(e.message.slice(0, 140)));
const snap = (name) => p.screenshot({ path: dir + name + ".jpg", quality: 91 });
const files = new Set(["A1-1440.webp", "A4-4096.webp", "ground-1440.webp"]);
let release;
const pause = new Promise((r) => (release = r));
await p.route("**/flats/angled/*", async (route) => {
  const name = route.request().url().split("/").at(-1);
  requests.push(name);
  if (files.delete(name)) {
    if (name === "A1-1440.webp") await pause;
    await route.abort("failed");
  } else await route.continue();
});
const point = async (id) =>
  p.locator("#angle-" + id).evaluate((e) => {
    const box = e.getBoundingClientRect();
    return [box.x + box.width * 0.48, box.y + box.height * 0.5];
  });
const width = async (id, w) =>
  p.waitForFunction(
    ([id, w]) => document.querySelector("#angle-" + id + " img[data-decoded]")?.naturalWidth === w,
    [id, w],
  );
const capture = async (name) => p.locator('[aria-label="Retry ' + name + '"]').tap();
const choose = async (name) => {
  await p.locator(".sheet-trigger").tap();
  await p.locator('dialog [aria-label="' + name + '"]').tap();
};
const esc = async () => p.keyboard.press("Escape");
const touch = await p.context().newCDPSession(p);
const send = async (type, coords = []) =>
  touch.send("Input.dispatchTouchEvent", { type, touchPoints: coords.map(([x, y], id) => ({ x, y, id })) });
try {
  await p.goto(root + "?level=7&quality=low");
  await p.waitForSelector("main[data-ready=true]");
  await width("A3", 1440);
  await p.getByText("Loading Flat A1").waitFor();
  await snap("loading");
  release();
  await p.getByRole("alert").filter({ hasText: "Flat A1" }).waitFor();
  await snap("retry");
  assert.ok(!requests.some((path) => path.includes("4096")));
  assert.equal(await p.locator("#anchor-A1 button").isVisible(), false);
  await capture("Flat A1");
  await width("A1", 1440);
  await p.locator("#photo-status .photo-notice").first().waitFor({ state: "detached" });
  console.log("PASS delayed image, independent failure, retry and no 4K at rest");
  const before = await point("A2");
  await send("touchStart", [[133, 370]]);
  await send("touchMove", [[150, 382]]);
  await send("touchMove", [[169, 395]]);
  await send("touchEnd");
  await p.waitForTimeout(350);
  const after = await point("A2");
  assert.ok(
    Math.hypot(after[0] - before[0], after[1] - before[1]) > 8 &&
      Math.cos(
        parseFloat(await p.locator("#compass-disc").evaluate((el) => el.style.transform.slice(7))) +
          Math.PI +
          (36 * 2 * Math.PI * 0.58) / 844,
      ) > 0.9999,
    JSON.stringify({ before, after }),
  );
  await p.locator(".angle-reset").tap();
  await send("touchStart", [
    [125, 370],
    [245, 370],
  ]);
  await send("touchMove", [
    [100, 370],
    [270, 370],
  ]);
  await send("touchEnd");
  await p.getByRole("alert").filter({ hasText: "Flat A4" }).waitFor();
  await width("A4", 1440);
  await width("A3", 4096);
  assert.equal(await p.locator(".angled-flats img").count(), 4);
  await snap("upgrade-retry");
  await capture("Flat A4");
  await width("A4", 4096);
  await p.locator(".angle-reset").tap();
  await width("A4", 1440);
  await p.touchscreen.tap(...(await point("A2")));
  await p.waitForSelector("#plan-A2 img[data-loaded=true]");
  // This tap overlaps pin 5 once the plan is mounted.
  assert.equal(new URL(p.url()).searchParams.has("shot"), false);
  assert.equal(await p.locator(".photo-surface").count(), 0);
  await esc();
  await p.waitForSelector("#showcase", { state: "detached" });
  await p.locator(".back-plans").tap();
  await p.waitForSelector(".overhead-floor");
  await p.locator(".model-toggle").tap();
  await width("A2", 1440);
  console.log(
    "PASS single-finger rotation, pinch, failed upgrade retains 1440, retry, tap, Esc, Full plan and return",
  );
  await choose("Ground");
  await p.getByRole("alert").filter({ hasText: "Ground" }).waitFor();
  await capture("Ground");
  await width("ground", 1440);
  await p.locator("#foot-banquet").tap();
  await p.waitForSelector(".zone-visual img[data-loaded=true]");
  await esc();
  await width("ground", 1440);
  await p.locator("#foot-banquet").hover();
  assert.equal(await p.locator(".ground-projection img").count(), 1);
  await p.mouse.wheel(0, -180);
  await width("ground", 4096);
  await p.locator(".angle-reset").tap();
  await width("ground", 1440);
  console.log("PASS Ground retry, room tap and return, wheel, no duplicate region");
  for (const level of ["Basement 01", "Basement 02"]) {
    await choose(level);
    await p.waitForSelector(".parking-card");
    const getAngle = () => p.locator("#compass-disc").evaluate((el) => el.style.transform);
    const a = await getAngle();
    await p.keyboard.press("ArrowRight");
    assert.notEqual(a, await getAngle());
    assert.equal(await p.locator(".angle-art").count(), 0);
  }
  await esc();
  await p.waitForSelector('main[data-level="all"]');
  const compass = () => p.locator("#compass-disc").evaluate((el) => el.style.transform);
  const tower = await compass();
  await p.keyboard.press("ArrowRight");
  assert.notEqual(tower, await compass());
  console.log("PASS both basement and tower rotations");
  for (const suffix of ["", "&view=3d&shot=1"]) {
    await p.goto(root + "?level=7&flat=A3" + suffix + "&campaign=qa");
    await p.waitForSelector("#plan-A3 img[data-loaded=true]");
    assert.equal(await p.locator(".plan-pin").count(), 8);
    assert.equal(await p.locator(".space-pin,.photo-surface").count(), 0);
    const params = new URL(p.url()).searchParams;
    assert.equal(params.get("view"), "plan");
    assert.equal(params.get("campaign"), "qa");
    assert.equal(params.has("shot"), false);
  }
  await p.locator(".plan-pin").first().tap();
  await p.waitForSelector(".photo-surface img[data-loaded=true]");
  await esc();
  await p.waitForSelector("#plan-A3 img[data-loaded=true]");
  await p.goto(root + "?level=7&flat=A3&view=plan&shot=3");
  await p.waitForSelector(".photo-surface img[data-loaded=true]");
  await esc();
  await p.waitForSelector("#plan-A3 img[data-loaded=true]");
  console.log("PASS legacy links open the furnished plan, eight pins, ordinary gallery link and return");
  assert.deepEqual(errors, []);
} catch (e) {
  console.log(p.url(), await p.locator("#photo-status").textContent(), errors, requests.slice(-8));
  await snap("debug");
  throw e;
} finally {
  await b.close();
}
