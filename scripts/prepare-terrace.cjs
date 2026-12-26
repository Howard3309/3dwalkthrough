// Derive small gallery thumbnails, offline night photos and cutouts from the
// two supplied north-up images. Keep the photographic masters unmodified.
const sharp = require("sharp");
const fs = require("node:fs");
const root = process.argv[2] || "public/terrace";
const keys = ["north-up", "poolside", "western-deck", "yoga-garden", "private-dining"];
const clamp = (v) => Math.max(0, Math.min(v, 1));
async function prepare(mode) {
  const base = root + "/" + mode + "/";
  const night = mode === "night";
  for (const key of keys) {
    const input = base + key + (night ? ".jpg" : ".webp");
    if (!fs.existsSync(input)) throw Error("Missing original " + input);
    await sharp(input)
      .resize(336, 210, { fit: "cover" })
      .webp({ quality: 82 })
      .toFile(base + key + "-tn.webp");
    if (night)
      await sharp(input)
        .resize(3200, 3200, { fit: "inside" })
        .webp({ quality: 90 })
        .toFile(base + key + ".webp");
  }
  const raw = await sharp(base + "north-up.webp")
    .resize(1597, 2048)
    .ensureAlpha()
    .raw()
    .toBuffer();
  // In the north-up frame the raised pool wing, central core and two
  // garden slabs share an outline. Key only the planting outside it.
  for (let y = 0; y < 2048; ++y)
    for (let x = 0; x < 1597; ++x) {
      const i = (y * 1597 + x) * 4;
      const rect = (l, t, r, b) => x >= l && x <= r && y >= t && y <= b;
      const solid =
        rect(171, 194, 1390, 815) ||
        rect(716, 806, 919, 1241) ||
        rect(918, 926, 1045, 1051) ||
        rect(919, 1048, 959, 1235) ||
        rect(166, 1234, 1393, 1676) ||
        rect(166, 1675, 723, 1845) ||
        rect(837, 1675, 1393, 1845);
      const plant =
        rect(761, 30, 1460, 204) ||
        rect(1382, 160, 1471, 828) ||
        rect(88, 1140, 233, 1930) ||
        rect(1384, 1218, 1460, 1924) ||
        rect(161, 1839, 733, 1924) ||
        rect(786, 1838, 1395, 1924);
      let a = solid ? 1 : 0;
      if (!a && plant) {
        const [r, g, b] = [raw[i], raw[i + 1], raw[i + 2]];
        a = night
          ? clamp((Math.max(r - 15, g - 21, b - 32) - 3) / 25)
          : clamp((Math.max(r - b, g - b, 188 - g) - 11) / 26);
      }
      raw[i + 3] = Math.round(255 * a);
    }
  await sharp(raw, { raw: { width: 1597, height: 2048, channels: 4 } })
    .webp({ quality: 94, alphaQuality: 95 })
    .toFile(base + "cutout.webp");
}
(async () => {
  for (const mode of ["day", "night"]) await prepare(mode);
})();
