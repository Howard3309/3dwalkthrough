const path = require("node:path");
const fs = require("node:fs");
const sharp = require("sharp");
const assert = require("node:assert/strict");
const target = "public/terrace/night";
const ids =
  process.argv.length > 2 ? process.argv.slice(2).map(Number) : Array.from({ length: 15 }, (_, i) => i + 1);
(async () => {
  fs.mkdirSync(target, { recursive: true });
  for (const i of ids) {
    assert(Number.isInteger(i) && i > 0 && i <= 15);
    const label = "B_C" + String(i).padStart(2, "0") + "_night";
    const master = sharp(path.join("preview/night", label + ".png"));
    const meta = await master.metadata();
    assert.deepEqual([meta.width, meta.height], [2048, 1152]);
    for (const [width, suffix, quality] of [
      [2048, "", 94],
      [336, "-tn", 85],
    ]) {
      const file = path.join(target, label + suffix + ".webp");
      const info = await master
        .clone()
        .resize({ width })
        .webp({ quality, effort: 4, smartSubsample: true })
        .toFile(file);
      assert.equal(info.width, width);
      assert.equal(info.height * 16, info.width * 9);
      console.log(path.basename(file), info.width, info.height, info.size);
    }
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
