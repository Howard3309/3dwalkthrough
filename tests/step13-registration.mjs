import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
try {
  const p = await b.newPage({ viewport: { width: 1070, height: 840 }, offline: true });
  await p.goto(pathToFileURL(resolve(process.env.COMPARE || "qa/step13/Compare.html")).href);
  for (const id of ["01", "02"]) {
    await p.selectOption("#level", id);
    await p.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())));
    assert(
      await p.evaluate(() =>
        Array.from(document.images).every((i) => i.naturalWidth === 1236 && i.naturalHeight === 1668),
      ),
    );
    for (const [text, value] of [
      ["Drawing", 100],
      ["Model", 0],
      ["Overlay", 65],
    ]) {
      await p.getByRole("button", { name: text, exact: true }).click();
      assert.equal(await p.locator("output").innerText(), value + "%");
    }
    await p.screenshot({ path: "qa/step13/register" + id + ".jpg", quality: 95 });
  }
} finally {
  await b.close();
}
