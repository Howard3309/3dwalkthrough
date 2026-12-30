import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: ["--enable-unsafe-swiftshader", "--no-sandbox", "--disable-dev-shm-usage"],
});
const p = await b.newPage({ viewport: { width: 1080, height: 710 }, reducedMotion: "reduce", offline: true });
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
const point = (id) =>
  p.evaluate((id) => {
    const { scene, camera } = window.tower,
      n = scene.getObjectByName(id + " authored cutaway");
    const pos = n.position.clone().project(camera);
    return [((pos.x + 1) * innerWidth) / 2, ((1 - pos.y) * innerHeight) / 2, n.visible];
  }, id);
const level = async (n) => {
  await p.locator('.level-rail [aria-label="Floor ' + n + '"]').click();
  await p.waitForFunction((n) => window.tower.store.getState().selectedFloor === n, n);
};
try {
  const url = pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href;
  await p.goto(url + "?level=1&inspect=1&quality=low", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("main[data-ready=true]");
  await p.waitForFunction(() => window.tower.scene.getObjectByName("A3 authored cutaway")?.visible);
  console.log("ready", await state());
  await p.waitForFunction(
    () =>
      document.querySelectorAll(".angled-flats picture img[data-decoded]").length === 0 &&
      window.tower.scene.getObjectByName("A1 authored cutaway")?.visible,
  );
  await shot("floor-1");
  const store = (fn) => p.evaluate(fn);
  const expectStep = (step) =>
    p.waitForFunction((step) => window.tower.store.getState().route.step === step, step, { timeout: 45000 });
  const waitShot = async () => {
    await p.waitForFunction(
      () => document.querySelector(".photo-surface img[data-loaded=true]")?.naturalWidth > 0,
      null,
      { timeout: 45000 },
    );
    await p
      .locator(".photo-surface img[data-loaded=true]")
      .last()
      .evaluate((img) => img.decode());
    await p.waitForTimeout(650);
  };
  const fullTurn = async (name) => {
    const start = await store(() => {
      const camera = window.tower.camera;
      const d = camera.getWorldDirection(camera.position.clone());
      return Math.atan2(-d.x, -d.z);
    });
    for (let i = 1; i <= 4; i++) {
      await p.evaluate(() => {
        for (let n = 0; n < 6; n++) window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
      });
      await p.waitForFunction(
        (angle) => {
          const camera = window.tower.camera;
          const d = camera.getWorldDirection(camera.position.clone());
          return Math.cos(Math.atan2(-d.x, -d.z) - angle) > 0.9999;
        },
        start + (i * Math.PI) / 2,
        { timeout: 60000 },
      );
      console.log(name, "heading checked", 90 * i);
      if (i === 2) await shot(name + "-opposite");
    }
  };
  const [x, y] = await point("A1");
  console.log("A1 point", x, y);
  await p.mouse.move(x, y);
  await p.waitForFunction(() => window.tower.store.getState().hoveredFlat === "A1", null, { timeout: 60000 });
  await shot("hover-a1");
  await p.mouse.click(x, y);
  await expectStep("flat");
  await p.waitForSelector("#spatial-a1-living", { state: "visible", timeout: 45000 });
  assert.equal(await p.locator(".spatial-list button").count(), 8);
  await shot("a1-interior");
  await fullTurn("a1");
  const before = await store(() => window.tower.camera.position.toArray());
  await p.keyboard.press("ArrowRight");
  await p.waitForFunction(
    (a) => window.tower.camera.position.distanceTo({ x: a[0], y: a[1], z: a[2] }) > 0.1,
    before,
    { timeout: 60000 },
  );
  await shot("a1-orbit");
  await p.locator("#spatial-a1-living").click({ timeout: 60000 });
  await waitShot();
  assert.equal((await state()).index, 0);
  await shot("a1-gallery");
  await p.keyboard.press("Escape");
  await expectStep("flat");
  await p.locator(".spatial-card").getByText("Back to floor", { exact: true }).click();
  await expectStep("level");
  await p.locator('.level-rail [aria-label="Ground"]').click({ timeout: 60000 });
  await p.waitForFunction(() => window.tower.scene.getObjectByName("Common areas · Blender")?.visible, null, {
    timeout: 60000,
  });
  assert.equal(await p.locator(".ground-projection").count(), 0);
  await shot("ground");
  await fullTurn("ground");
  const pick = async (id, u, v, h = 0.3048) => {
    const [x, y] = await p.evaluate(
      ([u, v, h]) => {
        const c = window.tower.camera,
          a = c.position
            .clone()
            .set(((493 - u) * 8) / 261.5, h, ((790 - v) * 8) / 261.5)
            .project(c);
        return [((1 + a.x) * innerWidth) / 2, ((1 - a.y) * innerHeight) / 2];
      },
      [u, v, h],
    );
    await p.mouse.move(x, y);
    await p.waitForTimeout(300);
    console.log("Picking", id, x, y, await store(() => window.tower.store.getState().hoveredSpace));
    await p.waitForFunction((id) => window.tower.store.getState().hoveredSpace === id, id, {
      timeout: 50000,
    });
    return [x, y];
  };
  const target = await pick("reception", 646, 278);
  await shot("ground-reception");
  await p.mouse.click(...target);
  await expectStep("zone");
  assert.equal((await state()).zone, "reception");
  assert.equal(await p.locator(".zone-thumbs button").count(), 3);
  await p.locator(".zone-visual button").click({ timeout: 60000 });
  await waitShot();
  await shot("reception-gallery");
  await p.keyboard.press("Escape");
  await expectStep("zone");
  await p.keyboard.press("Escape");
  await expectStep("level");
  await pick("indoor-games", 210, 490);
  await pick("tot-lot-02", 220, 770, 0.018);
  await pick("banquet", 180, 1248);
  await p.mouse.move(720, 360);
  await p.mouse.down();
  await p.mouse.move(329, 360, { steps: 3 });
  await p.mouse.up();
  await p.waitForFunction(() => window.tower.store.getState().photo.yaw > 90, null, { timeout: 50000 });
  await shot("ground-orbit");
  await pick("dining", 711, 1132);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForFunction(() => window.tower.camera.aspect < 0.5);
  await shot("ground-mobile");
  await p.evaluate(() => window.tower.store.getState().selectFloor(11));
  await p.waitForFunction(() => window.tower.scene.getObjectByName("A1 authored cutaway").visible);
  await p.keyboard.press("1");
  await expectStep("flat");
  await p.waitForSelector("#spatial-a1-living", { state: "visible", timeout: 60000 });
  await shot("a1-mobile");
  assert.equal((await state()).id, "A1");
  assert.deepEqual(errors, []);
  console.log("PASS");
} catch (e) {
  console.log(await state().catch(() => null));
  await shot("failure").catch(() => {});
  throw e;
} finally {
  await b.close();
}
