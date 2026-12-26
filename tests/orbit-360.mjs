// Keep the historical npm entry point. Exercise photo-only floor rotation and free Ground.
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const live = !!process.env.LIVE;
const base = process.env.SHOWCASE_URL || pathToFileURL(resolve("preview/Serilingampally.html")).href;
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
  headless: true,
  args: live ? ["--enable-unsafe-swiftshader"] : ["--disable-webgl"],
});
const sizes = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };
const p = await browser.newPage({ viewport: sizes.desktop, reducedMotion: "reduce" });
const folder = "qa/rotate/interaction-" + (live ? "webgl" : "software") + "/";
mkdirSync(folder, { recursive: true });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
p.setDefaultTimeout(90000);
const ids = ["A1", "A2", "A3", "A4"];
const shot = async (name) => p.screenshot({ path: folder + name + ".jpg", quality: 93 });
const rest = async () => {
  await p.mouse.move(4, 4);
  await p.waitForFunction(() => !document.querySelector('[data-raised="true"]'));
};
const ready = async (ground = false, width = 1440) =>
  p.waitForFunction(
    ({ ground, width }) => {
      const pics = [...document.querySelectorAll(ground ? "#angle-ground" : ".angled-flats picture")];
      return (
        pics.length === (ground ? 1 : 4) &&
        pics.every(
          (el) => el.style.opacity === "1" && el.querySelector("img[data-decoded]")?.naturalWidth === width,
        ) &&
        !document.querySelector(".photo-notice")
      );
    },
    { ground, width },
  );
const check = async (ground = false, turn = 0, elevation = 45) => {
  const info = await p.evaluate(
    ({ live, ground, turn, elevation }) => {
      const disc = parseFloat(document.querySelector("#compass-disc").style.transform.slice(7)),
        angle = (ground ? Math.PI / 4 : -Math.PI) + (turn * Math.PI) / 180;
      if (Math.cos(disc - angle) < 0.99999) return "compass changed " + disc;
      if (live) {
        const { camera, scene } = window.tower;
        const d = camera.getWorldDirection(camera.position.clone());
        if (
          Math.abs(d.y + Math.sin((elevation * Math.PI) / 180)) > 0.0001 ||
          Math.cos(Math.atan2(-d.x, -d.z) - angle) < 0.99999
        )
          return "camera drift";
        const group = scene.getObjectByName("Selected cutaway");
        if (group.children.some((o) => o.visible && !["Passage", "Section depth"].includes(o.name)))
          return "interior mesh";
      }
      if (
        document.querySelectorAll(ground ? ".ground-projection img" : ".angled-flats img").length !==
        (ground ? 1 : 4)
      )
        return "duplicate image";
      return "";
    },
    { live, ground, turn, elevation },
  );
  assert.equal(info, "");
};
const target = async (id, u = 690, v = 560) =>
  p.locator("#angle-" + id).evaluate(
    (el, [x, y]) => {
      const m = new DOMMatrix(getComputedStyle(el).transform),
        a = m.transformPoint(new DOMPoint(x, y));
      return [a.x / a.w, a.y / a.w];
    },
    [u, v],
  );
const near = (a, b, tol = 1) => assert.ok(Math.abs(a - b) < tol, a + " vs " + b);
const drag = async (x, y, dx, dy, ground = false, turn = 0) => {
  await p.mouse.move(x, y);
  await p.keyboard.down("Shift");
  await p.mouse.down();
  for (let i = 1; i <= 4; i++) {
    await p.mouse.move(x + (dx * i) / 4, y + (dy * i) / 4);
    await check(ground, turn);
  }
  await p.mouse.up();
  await p.keyboard.up("Shift");
  await rest();
  assert.ok(!new URL(p.url()).searchParams.has("flat") && !new URL(p.url()).searchParams.has("zone"));
};
const zoom = async (ground = false) => {
  if (p.viewportSize().width === 390) await p.keyboard.press("+");
  else await p.locator('.tools [aria-label="Zoom in"]').click();
  await ready(ground, 4096);
};
const reset = async (ground = false) => {
  await p.locator(".angle-reset").click();
  await ready(ground);
  await check(ground);
};
const choose = async (name) => {
  if (p.viewportSize().width === 390) {
    await p.locator(".sheet-trigger").click();
    await p.locator('dialog [aria-label="' + name + '"]').click();
  } else await p.locator('.level-rail [aria-label="' + name + '"]').click();
  await p.mouse.move(4, 4);
};
try {
  await p.goto(base + "?quality=low&inspect=1&level=7&campaign=review");
  await p.waitForSelector("main[data-ready=true]");
  assert.equal(await p.locator("[data-renderer=cached]").count(), live ? 0 : 1);
  await ready();
  for (const [kind, viewport] of Object.entries(sizes)) {
    const mobile = kind === "mobile";
    await p.setViewportSize(viewport);
    await p.waitForTimeout(live ? 1400 : 350);
    await rest();
    await ready();
    await check();
    await shot(kind + "-rest");
    const start = await target("A1");
    for (const key of ["ArrowLeft", "ArrowRight", "Shift+ArrowUp", "Shift+ArrowDown"]) {
      await p.keyboard.press(key);
      const turn = key === "ArrowLeft" ? -15 : 0;
      await p.waitForFunction(
        (turn) =>
          Math.cos(
            parseFloat(document.querySelector("#compass-disc").style.transform.slice(7)) +
              Math.PI -
              (turn * Math.PI) / 180,
          ) > 0.99999,
        turn,
      );
      await check(false, turn, key === "Shift+ArrowUp" ? 55 : 45);
    }
    for (const id of ids) {
      await rest();
      const xy = await target(id);
      await p.mouse.move(...xy);
      await p.waitForFunction((id) => document.querySelector("#angle-" + id).dataset.lift === "18", id);
      near((await target(id))[1], xy[1] - 18, 0.1);
      const data = await p.evaluate((id) => {
        const card = document.querySelector(".unit-tip").getBoundingClientRect();
        const pics = [...document.querySelectorAll(".angled-flats picture")];
        return pics.every((el) => {
          const dose = Number(el.style.getPropertyValue("--exposure"));
          const box = el.getBoundingClientRect();
          return (
            dose === (el.id === "angle-" + id ? 1 : 0.6) &&
            (innerWidth <= 800
              ? box.top + box.height * 0.991 < card.top
              : box.left + box.width * 0.941 < card.left)
          );
        });
      }, id);
      assert.ok(data, id + " brightness and unobstructed photo");
      await shot(kind + "-hover-" + id);
      console.log("PASS", kind, id, "18px lift, 0.60 dim and separate card");
    }
    await rest();
    const edge = await target("A1", 700, 1072);
    await p.mouse.move(...edge);
    await p.waitForSelector("#angle-A1[data-raised=true]");
    for (const dy of [0, -1, 0, -2]) {
      await p.mouse.move(edge[0] + dy, edge[1]);
      await p.waitForTimeout(70);
      assert.equal(await p.locator("#angle-A1").getAttribute("data-active"), "true");
    }
    await rest();
    await zoom();
    await check();
    const before = await target("A1");
    await shot(kind + "-zoom");
    const dx = mobile ? -26 : 66,
      dy = mobile ? 36 : -38;
    await drag(viewport.width * 0.47, viewport.height * 0.52, dx, dy);
    await p.waitForFunction((y) => {
      const el = document.querySelector("#angle-A1");
      const a = new DOMMatrix(getComputedStyle(el).transform).transformPoint(new DOMPoint(690, 560));
      return Math.abs(a.y / a.w - y) < 0.8;
    }, before[1] + dy);
    const after = await target("A1");
    near(after[0] - before[0], dx);
    near(after[1] - before[1], dy);
    await shot(kind + "-pan");
    await reset();
    const resetPoint = await target("A1");
    near(start[0], resetPoint[0]);
    near(start[1], resetPoint[1]);
    console.log("PASS", kind, "turns, edge retention, 4K zoom, drag and reset");
  }
  for (const [kind, viewport] of Object.entries(sizes)) {
    await p.setViewportSize(viewport);
    await p.waitForTimeout(350);
    if (kind === "desktop") await choose("Ground");
    await ready(true);
    await check(true);
    await shot(kind + "-ground");
    await p.keyboard.press("ArrowRight");
    await check(true, 15);
    await p.keyboard.press("ArrowLeft");
    await check(true);
    await zoom(true);
    await shot(kind + "-ground-zoom");
    const old = await p.locator("#ground-projection").boundingBox();
    await drag(viewport.width * 0.5, viewport.height * 0.5, -32, 33, true);
    await p.waitForFunction(
      (y) => Math.abs(document.querySelector("#ground-projection").getBoundingClientRect().y - y) < 1,
      old.y + 33,
    );
    await shot(kind + "-ground-pan");
    await reset(true);
    console.log("PASS", kind, "Ground orbit, zoom, pan, single image and reset");
  }
  if (!live) {
    await p.setViewportSize(sizes.desktop);
    for (let n = 1; n <= 11; n++) {
      await choose("Floor " + n);
      await ready();
      assert.equal(new URL(p.url()).searchParams.get("level"), String(n));
      assert.equal(await p.locator("#view-status").textContent(), "Floor " + n + ", select a flat");
    }
    for (const id of ids) {
      await p.locator('[aria-label="Rotate floor right"]').click();
      await check(false, 90);
      await zoom();
      await drag(620, 392, 32, -12, false, 90);
      await p.mouse.click(...(await target(id)));
      await p.waitForSelector("#plan-" + id + " img[data-loaded=true]");
      assert.equal(await p.locator(".plan-pin").count(), 8);
      await p.locator(".plan-pin").first().click();
      await p.waitForSelector(".photo-surface img[data-loaded=true]");
      await p.keyboard.press("Escape");
      await p.locator(".photo-surface").waitFor({ state: "detached" });
      await p.keyboard.press("Escape");
      await p.locator("#showcase").waitFor({ state: "detached" });
      await ready();
      await reset();
      await p.keyboard.press(id[1]);
      await p.waitForSelector("#plan-" + id + " img[data-loaded=true]");
      await p.keyboard.press("Escape");
      await p.locator("#showcase").waitFor({ state: "detached" });
      await ready();
    }
    console.log("PASS all 11 floors, panned flat hits, room photos, shortcuts and Esc");
    assert.equal(new URL(p.url()).searchParams.get("campaign"), "review");
  }
  assert.deepEqual(errors, []);
} catch (e) {
  console.log(
    await p.evaluate(() => ({
      tray: document.querySelector("#photo-status")?.textContent,
      images: [...document.querySelectorAll(".angle-art")].map((el) => [
        el.id,
        el.style.opacity,
        el.querySelector("img").naturalWidth,
        el.dataset.lift,
      ]),
      label: document.querySelector("#view-status")?.textContent,
    })),
    errors,
  );
  await shot("debug");
  throw e;
} finally {
  await browser.close();
}
