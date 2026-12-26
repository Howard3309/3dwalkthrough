// Regression for tilted photos on the user's Floor 6 in both renderer paths.
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const live = !!process.env.LIVE;
const base = process.env.SHOWCASE_URL || pathToFileURL(resolve("preview/Serilingampally.html")).href;
const b = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
  headless: true,
  args: live ? ["--enable-unsafe-swiftshader"] : ["--disable-webgl"],
});
const p = await b.newPage({
  viewport: live ? { width: 1280, height: 800 } : { width: 2048, height: 1176 },
  reducedMotion: "reduce",
  hasTouch: true,
});
const folder = "qa/rotate/" + (live ? "webgl" : "fallback") + "/";
mkdirSync(folder, { recursive: true });
const shot = async (name) => p.screenshot({ path: folder + name + ".jpg", quality: 94 });
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message.slice(0, 200));
  console.log(errors.at(-1));
});
p.setDefaultTimeout(live ? 155000 : 60000);
const check = async (turn) => {
  await p.waitForFunction(
    ({ turn, live }) => {
      const heading = parseFloat(document.querySelector("#compass-disc")?.style.transform.slice(7) || "");
      if (!(Math.cos(heading + Math.PI - (turn * Math.PI) / 180) > 0.99999)) return false;
      if (live) {
        const c = window.tower?.camera;
        if (!c || c.projectionMatrix.elements[15] !== 1) return false;
        const v = c.getWorldDirection(c.position.clone());
        if (Math.abs(v.y + Math.SQRT1_2) > 0.001 || Math.cos(Math.atan2(-v.x, -v.z) - heading) < 0.99999)
          return false;
      }
      const photos = [...document.querySelectorAll(".angled-flats picture")];
      return (
        photos.length === 4 &&
        photos.every(
          (el) =>
            el.querySelector("img").naturalWidth >= 1440 &&
            el.style.visibility !== "hidden" &&
            el.style.transform,
        )
      );
    },
    { turn, live },
  );
  const labels = await p.evaluate(() =>
    [1, 2, 3, 4].map((id) => {
      const a = document.querySelector("#anchor-A" + id);
      const r = a.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2, getComputedStyle(a).visibility];
    }),
  );
  assert(
    labels.every(([x, y, vis]) => x > 0 && y > 0 && vis === "visible"),
    JSON.stringify(labels),
  );
  if (turn === 0) {
    const [a, b, c, d] = labels;
    assert(a[0] < d[0] && b[0] < c[0] && a[1] > b[1] && d[1] > c[1]);
    assert(Math.abs(a[1] - d[1]) < 1 && Math.abs(b[1] - c[1]) < 1);
  }
  console.log(
    "Floor 6",
    turn,
    labels.map((pt) => pt.slice(0, 2).map(Math.round)),
  );
};
try {
  await p.goto(base + "?level=6&inspect=1&quality=low");
  await p.waitForSelector("main[data-ready=true]");
  assert.equal(await p.locator("[data-renderer=cached]").count(), live ? 0 : 1);
  await check(0);
  await shot("north");
  const clearance = await p.evaluate(() => {
    const bar = document.querySelector(".selection-bar").getBoundingClientRect();
    return ["A1", "A4"].map((id) => {
      const mat = new DOMMatrix(getComputedStyle(document.querySelector("#angle-" + id)).transform);
      const edge = mat.transformPoint(new DOMPoint(700, 1079));
      return bar.top - edge.y / edge.w;
    });
  });
  assert.ok(
    clearance.every((h) => h > 0),
    "Toolbar overlap " + clearance,
  );
  for (const a of [90, 180, 270, 0]) {
    await p.locator('[aria-label="Rotate floor right"]').click();
    await check(a);
    if (a === 90 || a === 180) await shot("turn-" + a);
  }
  await p.keyboard.press("ArrowLeft");
  await check(-15);
  await shot("left-15");
  await p.locator(".angle-reset").click();
  await check(0);
  const width = p.viewportSize().width,
    x = Math.round(width * 0.36),
    y = p.viewportSize().height / 2;
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x - p.viewportSize().height / (8 * 0.58), y, { steps: live ? 3 : 10 });
  await p.mouse.up();
  await check(45);
  await shot("drag-45");
  await p.locator(".angle-reset").click();
  await check(0);
  if (!live) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForFunction(() => {
      const anchor = document.querySelector("#anchor-A4");
      return anchor && anchor.getBoundingClientRect().right < innerWidth;
    });
    await check(0);
    await shot("mobile");
    const c = await p.context().newCDPSession(p);
    for (const [type, points] of [
      ["touchStart", [260]],
      ["touchMove", [205]],
      ["touchMove", [147.5]],
      ["touchEnd", []],
    ])
      await c.send("Input.dispatchTouchEvent", { type, touchPoints: points.map((x) => ({ x, y: 360 })) });
    await check((112.5 * 360 * 0.58) / 844);
    await shot("mobile-turn");
  }
  assert.deepEqual(errors, []);
} catch (err) {
  await shot("failure").catch(() => {});
  throw err;
} finally {
  await b.close();
}
