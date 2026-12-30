import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  offline: true,
  reducedMotion: "reduce",
});
page.setDefaultTimeout(420000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
try {
  await page.goto(
    pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href +
      "?level=terrace&inspect=1&quality=low",
    { waitUntil: "domcontentloaded" },
  );
  await page.waitForSelector("main[data-ready=true]");
  await page.waitForSelector("#spatial-roof-yoga");
  console.log("Mobile WebGL ready");
  await page.getByRole("button", { name: "Night", exact: true }).click();
  await page.waitForSelector("main[data-night=true]");
  await page.waitForFunction(() => window.tower.scene.environmentIntensity < 0.041);
  for (const [width, height, name] of [
    [390, 844, "mobile"],
    [1200, 760, "night"],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: "qa/step17/browser/touch-" + name + ".jpg", quality: 91 });
    const state = await page.evaluate(() => {
      const card = document.querySelector(".spatial-card");
      const targets = Array.from(document.querySelectorAll(".terrace-pin,.spatial-plan,.back-plans"));
      return {
        color: getComputedStyle(card).color,
        count: targets.length,
        blocked: targets
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          })
          .map((t) => t.id || t.className),
      };
    });
    console.log(width, "night", JSON.stringify(state));
    assert.equal(state.color, "rgb(249, 247, 239)");
    assert.equal(state.count, 13);
    assert.deepEqual(state.blocked, []);
    if (width === 390) {
      await page.locator("#spatial-roof-yoga").tap();
      await page.waitForFunction(
        () =>
          document.querySelector(".photo-surface img")?.naturalWidth === 2048 &&
          document.querySelector(".photo-surface img")?.src ===
            window.towerAssets["/terrace/night/B_C07_night.webp"],
      );
      await page.waitForTimeout(800);
      await page.screenshot({ path: "qa/step17/browser/touch-mobile-yoga.jpg", quality: 91 });
      console.log("Touch opened night C07");
      const mobileUrl = page.url();
      for (const lighting of ["morning", "night"]) {
        await page.locator(".terrace-light").tap();
        await page.waitForFunction(
          (key) => {
            const imgs = document.querySelectorAll(".photo-surface img");
            return (
              imgs.length === 1 && imgs[0].naturalWidth === 2048 && imgs[0].src === window.towerAssets[key]
            );
          },
          "/terrace/" + lighting + "/B_C07_" + lighting + ".webp",
        );
        assert.equal(page.url(), mobileUrl);
        console.log("Touch toggled to", lighting, "on C07");
      }
      await page.keyboard.press("Escape");
      await page.waitForSelector(".photo-viewer", { state: "detached" });
    }
  }
  assert.deepEqual(errors, []);
  console.log("Night and touch checks passed");
} finally {
  await browser.close();
}
