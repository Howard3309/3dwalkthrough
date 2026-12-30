import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Keep normal gallery motion on for this test. The full orbit tests use reduced motion.
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-webgl"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    offline: true,
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(45000);
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message.slice(0, 120)));
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) issues.push(r.url().slice(0, 100));
  });
  const base = pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href;
  await page.goto(base + "?level=terrace&view=gallery&shot=3&quality=low", { waitUntil: "domcontentloaded" });
  const toggle = page.locator(".terrace-light");
  async function ready(series) {
    await page.waitForFunction(
      (key) => {
        const photos = document.querySelectorAll(".photo-surface img");
        return (
          photos.length === 1 &&
          photos[0].naturalWidth === 2048 &&
          photos[0].src === window.towerAssets[key] &&
          Number(getComputedStyle(photos[0].closest(".photo-surface")).opacity) > 0.999
        );
      },
      "/terrace/" + series + "/B_C02_" + series + ".webp",
    );
  }
  await ready("morning");
  const href = page.url();
  await page.getByLabel("Zoom into photo").click();
  const bounds = await page.locator(".photo-area").boundingBox();
  const x = bounds.x + bounds.width * 0.5;
  const y = bounds.y + bounds.height * 0.5;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 64, y - 42, { steps: 8 });
  await page.mouse.up();
  const pose = () => page.locator(".photo-surface > div").evaluate((el) => el.style.transform);
  const pan = await pose();
  console.log("Deep link C02", pan);
  assert.match(pan, /translate\(64px, -42px\) scale\(1.4\)/);
  for (const series of ["night", "morning", "night"]) {
    await toggle.click();
    await ready(series);
    assert.equal(await pose(), pan);
    assert.equal(page.url(), href);
    console.log("One settled image", series, "with the same zoom, pan and URL");
  }
  await page.keyboard.press("Escape");
  await page.locator(".photo-viewer").waitFor({ state: "detached" });
  assert.equal(await page.locator("main").getAttribute("data-night"), "true");
  assert.deepEqual(issues, []);
  console.log("Motion, deep link and return passed offline");
} finally {
  await browser.close();
}
