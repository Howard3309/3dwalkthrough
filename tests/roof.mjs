// BROWSER_PATH=... node tests/roof.mjs after npm run preview:offline
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
const dir = "qa/terrace3d";
mkdirSync(dir, { recursive: true });
const faults = [];
p.on("console", (msg) => {
  if (msg.type() === "error") {
    faults.push(msg.text().slice(0, 180));
    console.log("Error", faults.at(-1));
  }
});
p.on("pageerror", (err) => {
  faults.push(err.message.slice(0, 180));
  console.log("Exception", faults.at(-1));
});
p.setDefaultTimeout(180000);
const snap = async (n) => {
  await p.waitForTimeout(800);
  await p.screenshot({ path: dir + "/" + n + ".jpg", quality: 93 });
  console.log(n);
};
try {
  await p.goto(
    (process.env.BASE_URL || pathToFileURL(resolve("preview/Serilingampally.html")).href) +
      "?quality=low&inspect=1",
    { waitUntil: "domcontentloaded" },
  );
  await p.waitForSelector("main[data-ready=true]");
  await p.waitForFunction(() => window.tower?.capture);
  const result = await p.evaluate(() => {
    const { scene, store, camera, gl } = window.tower;
    const terrace = scene.getObjectByName("Terrace"),
      deck = terrace.getObjectByName("Blender terrace");
    const pool = camera.position.clone().set(-5.6, 42.04, 18.5).project(camera);
    const m = [];
    deck.traverseVisible((o) => {
      if (o.isMesh) m.push(o.material.name);
    });
    return {
      height: terrace.position.y,
      level: store.getState().selectedFloor,
      hovered: store.getState().hoveredFloor,
      meshes: m,
      roofVisible: terrace.visible,
      point: [((pool.x + 1) * innerWidth) / 2, ((1 - pool.y) * innerHeight) / 2],
      camera: camera.position.toArray(),
      draws: gl.info.render.calls,
    };
  });
  console.log(JSON.stringify(result));
  assert.equal(result.level, null);
  assert.equal(result.hovered, null);
  assert.ok(result.roofVisible && result.meshes.length === 7 && Math.abs(result.height - 41.62) < 1e-5);
  await snap("01-opening");
  for (const [n, a, pitch, r, y, z] of [
    ["02-north", -0.36, 0.52, 77, 42, 0],
    ["03-south", 2.88, 0.66, 68, 42, -5],
  ]) {
    const img = await p.evaluate(
      ({ a, pitch, r, y, z }) => {
        const { camera, capture } = window.tower,
          view = camera.clone(),
          aim = view.position.clone().set(0, y, z);
        view.position.setFromSphericalCoords(r, pitch, a).add(aim);
        view.lookAt(aim);
        view.aspect = 1.6;
        view.updateProjectionMatrix();
        return capture(view, 1440, 900);
      },
      { a, pitch, r, y, z },
    );
    writeFileSync(dir + "/" + n + ".webp", Buffer.from(img, "base64"));
    console.log(n);
  }
  await p.mouse.move(...result.point);
  await p.waitForFunction(() => window.tower.store.getState().hoveredFloor === "terrace");
  await p.mouse.click(...result.point);
  await p.waitForSelector("#terrace-1");
  await snap("04-selected");
  await p.locator("#terrace-1").click();
  await p.waitForURL(/shot=2/);
  await snap("05-poolside");
  await p.keyboard.press("Escape");
  await p.waitForSelector("#terrace-1");
  await p.keyboard.press("Escape");
  await p.mouse.move(6, 6);
  await p.waitForFunction(
    () =>
      !window.tower.store.getState().selectedFloor && window.tower.scene.getObjectByName("Terrace").visible,
  );
  await p.locator("[aria-label=Night]").click();
  await p.waitForFunction(() => window.tower.scene.environmentIntensity < 0.041);
  await snap("06-night");
  assert.deepEqual(faults, []);
} finally {
  await browser.close();
}
