import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const fallback = process.env.FALLBACK === "1";
const base = pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href;
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    fallback ? "--disable-webgl" : "--enable-unsafe-swiftshader",
  ],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 760 },
  reducedMotion: "reduce",
  offline: true,
});
const errors = [];
page.setDefaultTimeout(180000);
page.on("pageerror", (e) => {
  errors.push(e.message.slice(0, 140));
  console.log(errors.at(-1));
});
page.on("request", (r) => {
  if (/^https?:/.test(r.url())) errors.push("Network request " + r.url().slice(0, 110));
});
const capture = async (name) => {
  await page.waitForTimeout(550);
  await page.screenshot({ path: "qa/step15/" + name + ".jpg", quality: 91 });
  console.log("Captured", name);
};
const pinNames = [
  "splash",
  "pool",
  "sun",
  "cafe",
  "fitness",
  "yoga",
  "dining",
  "lawn",
  "lounge",
  "lobby",
  "west",
];
const indices = [1, 2, 3, 4, 5, 7, 9, 10, 12, 13, 1];
const pin = (i) => page.locator(fallback ? "#terrace-" + (i + 1) : "#spatial-roof-" + pinNames[i]);
async function photo(i, mode = "day") {
  const asset = i
    ? "/terrace/morning/B_C" + String(i).padStart(2, "0") + "_morning.webp"
    : "/terrace/" + mode + "/north-up.webp";
  await page.waitForFunction(
    ({ asset, i }) => {
      const img = document.querySelector(".photo-surface img[data-loaded=true]");
      return (
        img?.naturalWidth === (i ? 2048 : 1536) &&
        img.src === window.towerAssets[asset] &&
        Number(new URL(location.href).searchParams.get("shot")) === i + 1
      );
    },
    { asset, i },
  );
  await page
    .locator(".photo-surface img")
    .last()
    .evaluate((el) => el.decode());
  console.log("Decoded", asset);
}
async function closeGallery() {
  await page.keyboard.press("Escape");
  await page.waitForSelector(".photo-viewer", { state: "detached" });
  await pin(1).waitFor({ state: "visible" });
}
async function pins() {
  const result = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".terrace-pin"), (el) => {
      const r = el.getBoundingClientRect(),
        x = r.x + r.width / 2,
        y = r.y + r.height / 2;
      return {
        id: el.id,
        x: Math.round(x),
        y: Math.round(y),
        hit: el.contains(document.elementFromPoint(x, y)),
      };
    }),
  );
  console.log(
    "Pin checks",
    result.map((p) => p.id + "(" + p.x + "," + p.y + ")" + (p.hit ? "" : " blocked")).join(" "),
  );
  assert.equal(result.length, 11);
  assert.ok(
    result.every((p) => p.hit),
    "Unreachable pin",
  );
}
try {
  await page.goto(base + "?level=terrace&inspect=1&quality=low", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("main[data-ready=true]");
  await pin(1).waitFor({ state: "visible" });
  await page.waitForTimeout(1300);
  if (!fallback) {
    const meshes = await page.evaluate(() => {
      const root = window.tower.scene.getObjectByName("Blender terrace"),
        parts = [];
      root.traverseVisible((o) => {
        if (o.isMesh) parts.push(o.material.name);
      });
      return parts;
    });
    assert.ok(meshes.includes("GymGlass") && meshes.includes("GymFrame") && meshes.includes("Planting"));
    console.log("Live Blender mesh batches", meshes.join(", "));
  }
  await capture(fallback ? "fallback" : "terrace");
  await pins();
  if (!fallback) {
    const gym = pin(4);
    await page.mouse.move(610,375);
    await gym.hover();
    console.log("Gym hover",await page.locator(".spatial-card small").textContent());
    await page.waitForFunction(()=>document.querySelector(".spatial-card small")?.textContent==="Glass gym",null,{timeout:30000});
    await capture("gym-hover");
    await page.mouse.move(305,150);
    const angle = () =>
      page.evaluate(() => Math.atan2(window.tower.camera.position.x, window.tower.camera.position.z));
    let last = await angle(),
      total = 0;
    for (const steps of [7, 7, 7, 7, 1]) {
      await page.evaluate((n) => {
        for (let k = 0; k < n; k++) window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
      }, steps);
      await page.waitForFunction(
        ([a, n]) => {
          const p = window.tower.camera.position,
            angle = Math.atan2(p.x, p.z) - a;
          return Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)) - n * 0.22) < 0.01;
        },
        [last, steps],
        { timeout: 75000 },
      );
      const cur = await angle();
      total += Math.atan2(Math.sin(cur - last), Math.cos(cur - last));
      last = cur;
      console.log("Running azimuth", (total * 180) / Math.PI);
      if (Math.abs(total - 1.54) < 0.05) await capture("terrace-orbit");
    }
    console.log("Measured turn", (total * 180) / Math.PI);
    assert.ok(total > 2 * Math.PI);
    await pin(4).hover();
    console.log("Gym after orbit",await page.locator(".spatial-card small").textContent());
    await page.waitForFunction(
      () => document.querySelector(".spatial-card small")?.textContent === "Glass gym",
    );
    await capture("gym-orbit-hover");
  }
  for (const i of (fallback ? pinNames.map((_, i) => i) : [4,1,9])) {
    await pin(i).click({ timeout: 95000 });
    await photo(indices[i]);
    if (!fallback && i === 4) await capture("glass-gym");
    await closeGallery();
  }
  {
    if (fallback) await page.keyboard.press("1");
    else await page.locator(".spatial-plan").first().click();
    for (let i = 1; i <= 15; i++) {
      if (i > 1) await page.locator(".photo-strip button").nth(i).click();
      await photo(i);
    }
    await capture(fallback ? "fallback-infinity-edge" : "infinity-edge");
    await closeGallery();
  }
  await page.locator('[aria-label="Open terrace plan and photos"]').click();
  await photo(0);
  await page.locator(".terrace-light").click();
  await photo(0, "night");
  await page.keyboard.press("ArrowRight");
  await photo(1);
  await closeGallery();
  await page.waitForTimeout(1300);
  await capture(fallback ? "fallback-night" : "night");
  if (!fallback) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(1300);
    await capture("mobile");
    await pins();
    await pin(5).click();
    await photo(7);
    await capture("mobile-yoga");
  }
  assert.deepEqual(errors, []);
  console.log(fallback ? "Fallback" : "WebGL", "passed offline, no page errors or network requests");
} catch (e) {
  console.error(e.message.slice(0, 480));
  console.error(
    await page.evaluate(() => [location.search, document.body.innerText.slice(0, 420)]).catch(() => []),
  );
  await page
    .screenshot({ path: "qa/step15/failure-" + (fallback ? "fallback" : "live") + ".jpg", timeout: 25000 })
    .catch(() => {});
  process.exitCode = 1;
} finally {
  await browser.close();
}
