import survey from "../data/parking-survey.json" with { type: "json" };
import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: ["--enable-unsafe-swiftshader", "--no-sandbox", "--disable-dev-shm-usage"],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
  offline: true,
});
p.setDefaultTimeout(240000);
const errors = [];
p.on("pageerror", (e) => {
  console.log("Page error", e.message.slice(0, 180));
  errors.push(e.message.slice(0, 180));
});
p.on("console", (m) => {
  if (m.type() === "error") console.log("console", m.text().slice(0, 115));
});
const shot = async (name) => {
  await p.screenshot({ path: "qa/step17/browser/" + name + ".jpg", quality: 91 });
  console.log("captured", name);
};
const state = () => p.evaluate(() => window.tower.store.getState().route);

const position = (box, h) =>
  p.evaluate(
    ([x, y, z]) => {
      const { camera } = window.tower;
      const v = camera.position.clone().set(x, y, z).project(camera);
      return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
    },
    [
      (survey.origin[0] - (box[0] + box[2]) / 2) * survey.scale,
      h,
      (survey.origin[1] - (box[1] + box[3]) / 2) * survey.scale,
    ],
  );
try {
  const url = pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href;
  await p.goto(url + "?level=basement-2&quality=low&inspect=1", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("main[data-ready=true]");
  await p.waitForFunction(() => window.tower?.scene.getObjectByName("Basement 02 · Blender")?.visible);
  await shot("touch-02");
  const touch = await p.context().newCDPSession(p);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 95, y: 317 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 285, y: 330 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await p.waitForFunction(() => window.tower.store.getState().photo.yaw > 250);
  assert.equal((await state()).step, "level");
  await shot("touch-drag");
  await p.locator(".angle-reset").tap();
  await p.waitForFunction(() => window.tower.store.getState().photo.yaw === 0);
  await p.waitForTimeout(900);
  const xy = await position(survey.bays[1], 1.38);
  await p.touchscreen.tap(...xy);
  await p.waitForFunction(
    () =>
      window.tower.store.getState().route.step === "gallery" &&
      document.querySelector(".photo-surface img[data-loaded=true]")?.naturalWidth > 0,
  );
  await shot("touch-gallery");
  assert.deepEqual(errors, []);
  console.log("Touch viewport, swipe, reset and bay tap passed.");
} finally {
  await b.close();
}
