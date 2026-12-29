import survey from "../data/parking-survey.json" with { type: "json" };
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
  await p.screenshot({ path: "qa/step14/" + name + ".jpg", quality: 91 });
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
const hover = async (id, box, h = 1.3) => {
  const xy = await position(box, h);
  console.log("hovering", id, xy);
  await p.mouse.move(...xy);
  await p.waitForFunction((id) => window.tower.store.getState().hoveredSpace === id, id, { timeout: 30000 });
  return xy;
};
try {
  const url = pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href;
  await p.goto(url + "?level=basement&inspect=1&quality=low", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("main[data-ready=true]");
  console.log("ready", await state());
  await p.waitForFunction(() => window.tower.scene.getObjectByName("Basement 01 · Blender")?.visible);
  await shot("b01");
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
  for (const key of ["basement", "basement-2"]) {
    const two = key === "basement-2",
      name = two ? "b02" : "b01";
    if (two) {
      await p.locator('.level-rail [aria-label="Basement 02"]').click();
      await p.waitForFunction(() => window.tower.scene.getObjectByName("Basement 02 · Blender")?.visible);
      const upper = await p.evaluate(() => {
        const n = window.tower.scene.getObjectByName("Basement 01 · lifted");
        return [n.visible, n.position.y, n.material.opacity];
      });
      console.log("Upper deck", upper);
      assert.deepEqual(upper, [true, 13, 0.15]);
      await shot(name);
    }
    assert.equal((await state()).level, key);
    assert.equal(new URL(p.url()).searchParams.get("level"), key);
    const bay = two ? 34 : 0;
    const xy = await hover("bay-" + (bay + 1), survey.bays[bay]);
    await shot(name + "-hover");
    await p.mouse.click(...xy);
    await expectStep("gallery");
    await waitShot();
    await shot(name + "-gallery");
    await p.keyboard.press("Escape");
    await expectStep("level");
    await p.waitForTimeout(650);
    await p.mouse.move(290, 173);
    await fullTurn(name);
    await hover("steps-" + Number(two), survey.stairs[Number(two)], 0.85);
    await hover("lift-" + Number(two), survey.lifts[Number(two)], 0.2);
    await hover("ramp", survey.ramp, 0.43);
    await shot(name + "-ramp");
    await p.mouse.down();
    await p.mouse.move(382, 436, { steps: 3 });
    await p.mouse.up();
    const pose = await store(() => window.tower.store.getState().photo);
    console.log("drag", pose);
    assert(pose.yaw > 10 && pose.yaw < 350);
    await expectStep("level");
    await shot(name + "-drag");
    await p.locator(".angle-reset").click();
    await p.waitForFunction(() => window.tower.store.getState().photo.yaw === 0);
    await p.locator(".parking-card .open-drawing").first().click();
    await expectStep("drawing");
    await p.waitForTimeout(600);
    await shot(name + "-drawing");
    await p.keyboard.press("Escape");
    await expectStep("level");
    await p.waitForTimeout(600);
  }
  await p.locator('.level-rail [aria-label="Ground"]').click({ timeout: 60000 });
  await p.waitForFunction(() => window.tower.scene.getObjectByName("Common areas · Blender").visible, null, {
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
  for (const [id, box, h] of [
    ["passenger-lift", survey.ground.cabs[0], 0.38],
    ["service-lift", survey.ground.cabs[1], 0.38],
    ["stair-1", survey.ground.landings[0], 1.18],
    ["stair-2", survey.ground.landings[1], 1.18],
  ]) {
    await pick(id, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2, h);
  }
  await shot("ground-south-stair");
  await pick("entry", 889, 317, 0.04);
  await pick("exit", 800, 317, 0.04);
  await shot("ground-ramp");
  await p.locator('.level-rail [aria-label="Basement 02"]').click();
  await p.waitForFunction(() => window.tower.scene.getObjectByName("Basement 02 · Blender")?.visible);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForFunction(() => window.tower.camera.aspect < 0.5);
  await p.waitForTimeout(1100);
  await shot("b02-mobile");
  assert(
    await p.evaluate(() =>
      [...document.querySelectorAll(".selection-bar button,.parking-card button,.tools button")].every(
        (button) => {
          const r = button.getBoundingClientRect();
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            r.bottom <= innerHeight &&
            button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          );
        },
      ),
    ),
    "Mobile parking and orbit buttons should be unobstructed",
  );
  await hover("bay-2", survey.bays[1]);
  await shot("b02-mobile-hover");
  await p.locator(".selection-bar [aria-label='Back to tower']").click();
  await p.waitForFunction(() => !window.tower.scene.getObjectByName("Parking sections")?.visible);
  await shot("tower-return");
  assert.deepEqual(errors, []);
  console.log("Basement interaction checks passed.");
} catch (e) {
  console.log(
    "State at failure",
    await p.evaluate(() => {
      const s = window.tower?.store.getState();
      return [s?.route, s?.hoveredSpace];
    }),
  );
  await shot("failure");
  throw e;
} finally {
  await b.close();
}
