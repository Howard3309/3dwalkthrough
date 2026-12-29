import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: ["--no-sandbox", "--disable-webgl", "--disable-dev-shm-usage"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 704 },
    reducedMotion: "reduce",
    offline: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 180)));
  page.setDefaultTimeout(120000);
  await page.goto(
    pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href +
      "?level=1&flat=A3&view=3d&shot=2",
    { waitUntil: "domcontentloaded" },
  );
  await page.waitForFunction(() => {
    const img = document.querySelector(".photo-surface img[data-loaded=true]");
    return (
      img?.naturalWidth > 0 &&
      Number(getComputedStyle(img).opacity) > 0.99 &&
      Number(getComputedStyle(img.closest(".photo-surface")).opacity) > 0.99
    );
  });
  assert.equal(await page.locator(".photo-surface img").getAttribute("alt"), "Family living");
  await page
    .locator(".photo-surface img[data-loaded=true]")
    .last()
    .evaluate((img) => img.decode());
  await page.waitForTimeout(750);
  await page.screenshot({ path: "qa/step14/A3-fallback-gallery.jpg", quality: 90 });
  await page.keyboard.press("Escape");
  for (const [id, len] of [
    ["A3", 11],
    ["A1", 8],
    ["A2", 8],
    ["A4", 8],
  ]) {
    if (id !== "A3") await page.locator('.plan-tabs button[aria-label="Flat ' + id + '"]').click();
    await page.waitForFunction(
      (id) => document.getElementById("view-status")?.textContent.includes("Flat " + id + ", furnished plan"),
      id,
    );
    await page.waitForFunction(
      (n) =>
        document.querySelectorAll(".plan-paper .plan-pin").length === n &&
        document.querySelector(".plan-paper img[data-loaded=true]")?.naturalWidth > 0,
      len,
    );
    console.log(id, len, "furnished plan and photo count OK");
  }
  await page.keyboard.press("Escape");
  await page.locator('.level-rail [aria-label="Ground"]').click();
  await page.waitForFunction(() => document.querySelector("#angle-ground img")?.naturalWidth > 0);
  assert.equal(await page.locator(".ground-projection").count(), 1);
  await page.locator(".spaces-toggle").click();
  await page.locator('.directory [data-zone="reception"]').click();
  await page.locator(".zone-visual button").click();
  await page.waitForFunction(
    () => document.querySelector(".photo-surface img[data-loaded=true]")?.naturalWidth > 0,
  );
  assert.equal(new URL(page.url()).searchParams.get("zone"), "reception");
  console.log("Ground software overview and reception gallery OK");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  for (const label of ["Basement 01", "Basement 02"]) {
    await page.locator('.level-rail [aria-label="' + label + '"]').click();
    await page.waitForFunction(
      (label) => document.querySelector(".parking-card small")?.textContent.includes(label),
      label,
    );
    await page.waitForTimeout(700);
    await page.screenshot({ path: "qa/step14/" + label.slice(-2) + "-software.jpg", quality: 90 });
    await page.locator(".parking-photo").click();
    await page.waitForFunction(
      () => document.querySelector(".photo-surface img[data-loaded=true]")?.naturalWidth > 0,
    );
    await page.keyboard.press("Escape");
    console.log(label, "software view and shared photograph OK");
  }
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await browser.close();
}
