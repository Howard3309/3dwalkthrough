import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
const html = readFileSync(process.argv[2] || "preview/Serilingampally.html");
const sum = (b) => createHash("sha256").update(b).digest("hex");
const files = readdirSync("public/terrace", { recursive: true })
  .filter((f) => /\.(webp|glb|jpg)$/.test(f))
  .map((f) => "/terrace/" + f);
const orbit = readdirSync("public/orbit")
  .filter((f) => f.endsWith(".webp"))
  .map((f) => "/orbit/" + f);
assert.equal(orbit.length, 96);
assert.equal(files.length, 67);
const photos = new Set();
for (const series of ["morning", "night"]) {
  for (let i = 1; i <= 15; i++) {
    const path = "/terrace/" + series + "/B_C" + String(i).padStart(2,"0") + "_" + series;
    for (const suffix of [".webp", "-tn.webp"]) {
      assert.ok(files.includes(path + suffix), "Missing " + path + suffix);
      photos.add(sum(readFileSync("public" + path + suffix)));
    }
  }
}
assert.equal(photos.size, 60, "All morning and night photos and thumbnails must be unique");
const expected = Array.from(
  { length: 15 },
  (_, i) => "/terrace/morning/B_C" + String(i + 1).padStart(2, "0") + "_morning.webp",
);
assert.deepEqual(files.filter((f) => f.endsWith("_morning.webp")).sort(), expected);
for (const entry of files.concat(orbit)) {
  const bytes = readFileSync("public" + entry);
  const prefix =
    '"' +
    entry +
    '":"data:' +
    (entry.endsWith(".glb") ? "application/octet-stream" : "image/webp") +
    ";base64,";
  const encoded = Buffer.from(prefix + bytes.toString("base64") + '"');
  assert.ok(html.includes(encoded), "Mismatch for " + entry);
  if (files.includes(entry)) console.log(sum(bytes), entry);
}
for (const mode of ["day", "night"])
  for (const old of ["poolside", "western-deck", "private-dining", "yoga-garden"]) {
    assert.ok(!html.includes("/terrace/" + mode + "/" + old));
  }
console.log("Verified", files.length, "terrace assets and", orbit.length, "orbit frames.");
console.log(sum(html), "offline HTML");
