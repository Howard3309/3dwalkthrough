// Derive navigation thumbnails only. Full-size morning WebPs remain byte-identical.
const sharp = require("sharp");
const { mkdirSync } = require("node:fs");
const path = require("node:path");
const root = path.resolve("public/terrace/morning");
mkdirSync(root, { recursive: true });
(async () => {
  for (let i = 1; i <= 15; i++) {
    const name = "B_C" + String(i).padStart(2, "0") + "_morning";
    const file = sharp(path.join(root, name + ".webp"));
    const info = await file.metadata();
    if (!info.width || !info.height) throw new Error("Invalid image " + name);
    console.log(name, info.width, info.height);
    await file
      .resize({ width: 336 })
      .webp({ quality: 85 })
      .toFile(path.join(root, name + "-tn.webp"));
  }
  for (const mode of ["day", "night"]) {
    const base = path.join(root, "..", mode);
    const paper = sharp(path.join(base, "cutout.webp")).flatten({
      background: mode === "day" ? "#e5e2da" : "#15201e",
    });
    await paper.clone().webp({ quality: 95 }).toFile(path.join(base, "north-up.webp"));
    await paper
      .clone()
      .resize({ height: 216 })
      .webp({ quality: 86 })
      .toFile(path.join(base, "north-up-tn.webp"));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
