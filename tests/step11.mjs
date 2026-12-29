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
  await p.screenshot({ path: "qa/step11/" + name + ".jpg", quality: 91 });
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
    () => document.querySelectorAll(".angled-flats picture img[data-decoded]").length === 0 && window.tower.scene.getObjectByName("A1 authored cutaway")?.visible,
  );
  await shot("floor-1");
  for (const id of ["A3", "A2", "A4"]) {
    const [x, y, visible] = await point(id);
    console.log(id, x, y, visible);
    assert(visible);
    await p.mouse.move(x, y);
    await p.waitForFunction((id) => window.tower.store.getState().hoveredFlat === id, id, {
      timeout: 120000,
    });
    if (id === "A2") await shot("hover-A2");
    await p.mouse.click(x, y);
    await p.waitForFunction((id) => {
      const s = window.tower.store.getState();
      return s.route.step === "flat" && s.selectedFlat === id;
    }, id);
    await p.waitForSelector("#spatial-" + id.toLowerCase() + "-living", { state: "visible" });
    assert.equal(await p.locator(".spatial-list button").count(), id === "A3" ? 11 : 8);
    assert.equal(await p.locator('a[download="A3-dimensioned-plan.webp"]').count(), id === "A3" ? 1 : 0);
    const card = await p.locator(".spatial-card").boundingBox(),
      controls = await p.locator(".tools").boundingBox();
    assert(card.y + card.height <= controls.y, "Room controls must stay clear of zoom");
    assert(
      await p.evaluate((id) => {
        const find = (name) => window.tower.scene.getObjectByName(name);
        const flat = find(id + " authored cutaway");
        return (
          flat.visible &&
          (id === "A3"
            ? find("A3 overview").visible
            : find(id + " interior").visible && !find(id + " overview").visible)
        );
      }, id),
    );
    await shot(id);
    const start = await p.evaluate(() => window.tower.camera.position.toArray());
    await p.keyboard.press("ArrowRight");
    await p.waitForFunction(
      (a) => window.tower.camera.position.distanceTo({ x: a[0], y: a[1], z: a[2] }) > 0.1,
      start,
    );
    if (id === "A4") await shot("A4-orbit");
    await p.locator("#spatial-" + id.toLowerCase() + "-living").click({ timeout: 120000 });
    await p.waitForFunction(
      () => document.querySelector(".photo-surface img[data-loaded=true]")?.naturalWidth > 0,
    );
    await p
      .locator(".photo-surface img[data-loaded=true]")
      .last()
      .evaluate((img) => img.decode());
    await p.waitForTimeout(750);
    const s = await state();
    console.log("gallery", s);
    assert.equal(s.id, id);
    assert.equal(s.index, id === "A3" ? 1 : 0);
    assert(s.spatial);
    if (id === "A3") await shot("A3-first-floor-gallery");
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => window.tower.store.getState().route.step === "flat");
    await p.locator(".spatial-card").getByText("Back to floor", { exact: true }).click({ timeout: 120000 });
    await p.waitForFunction(
      () =>
        window.tower.scene.getObjectByName("A3 authored cutaway")?.visible &&
        window.tower.store.getState().route.step === "level",
    );
  }
  await level(11);
  await shot("floor-11");
  await p.keyboard.press("3");
  await p.waitForSelector("#spatial-a3-drawing", { state: "visible" });
  assert.equal(await p.locator(".spatial-list button").count(), 11);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForFunction(() => innerWidth === 390 && window.tower.camera.aspect < 0.5);
  await shot("A3-mobile");
  await p.locator(".spatial-card").getByText("Furnished plan", { exact: true }).click();
  await p.waitForFunction(() => window.tower.store.getState().route.step === "plan");
  await p.waitForFunction(() =>
    Array.from(document.querySelectorAll(".adaptive-image img")).some((img) => img.naturalWidth > 0),
  );
  await p.waitForTimeout(750);
  await shot("plan-mobile");
  assert.deepEqual(errors, []);
  console.log("PASS");
} catch (e) {
  console.log(await state().catch(() => null));
  await shot("failure").catch(() => {});
  throw e;
} finally {
  await b.close();
}
