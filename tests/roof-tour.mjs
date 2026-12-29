// Verify live orbit and level motion separately from the photo gallery flow.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 660 }, reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 250)));
  p.setDefaultTimeout(180000);
  const url = process.env.BASE_URL || pathToFileURL(resolve("preview/Serilingampally.html")).href;
  await p.goto(url + "?inspect=1&quality=low", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("main[data-ready=true]");
  const roofState = () =>
    p.evaluate(() => {
      const { scene, camera, store } = window.tower;
      const deck = scene.getObjectByName("Blender terrace");
      let water;
      deck.traverse((part) => {
        if (part.material?.name === "SwimmingPool") water = part.material;
      });
      return {
        visible: deck.visible && deck.parent.visible,
        alpha: water.opacity,
        level: store.getState().selectedFloor,
        y: deck.parent.position.y,
        azimuth: Math.atan2(camera.position.x, camera.position.z),
      };
    });
  const home = await roofState();
  console.log("home", home);
  assert.equal(home.level, null);
  assert.ok(home.visible && Math.abs(home.y - 41.62) < 1e-5);
  await p.mouse.move(707, 385);
  await p.mouse.down();
  await p.mouse.move(428, 449, { steps: 3 });
  await p.mouse.up();
  await p.waitForFunction(
    (a) => Math.abs(Math.atan2(window.tower.camera.position.x, window.tower.camera.position.z) - a) > 0.06,
    home.azimuth,
  );
  const turned = await roofState();
  console.log("turned", turned);
  assert.ok(turned.visible && turned.alpha === 1 && turned.level === null);
  await p.locator('.level-rail [aria-label="Floor 11"]').click();
  await p.waitForFunction(
    () => document.querySelectorAll(".angled-flats picture img[data-decoded]").length === 0 && window.tower.scene.getObjectByName("A1 authored cutaway")?.visible,
  );
  const selected = await roofState();
  console.log("selected", selected);
  assert.ok(selected.y > home.y && selected.alpha === 0.15 && selected.level === 11);
  await p.keyboard.press("Escape");
  await p.waitForFunction(
    () =>
      window.tower.store.getState().selectedFloor === null &&
      window.tower.scene.getObjectByName("Terrace").position.y < 41.63,
  );
  const returned = await roofState();
  console.log("returned", returned);
  assert.ok(returned.visible && returned.alpha === 1);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
