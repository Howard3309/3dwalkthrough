import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";

const dir = "qa/step18/release";
const load = tag => JSON.parse(readFileSync(dir + "/" + tag + "/metrics.json", "utf8"));
const before = load("pilot"), after = load("final");
assert.deepEqual(before.errors, []);
assert.deepEqual(after.errors, []);
const results = {};
for (const area of ["A1", "A2", "A3", "A4", "Ground", "reception", "B01", "B02"]) {
  for (const mode of ["night", "day"]) {
    const id = area + "-" + mode;
    const { textures: previous, ...a } = before[id];
    const { textures: current, ...b } = after[id];
    assert.deepEqual(b, a, id + " camera / crop / draw count / triangles");
    assert.equal(b.night, mode === "night");
    assert(current <= previous, id + " textures increased");
    const [p, f] = await Promise.all(["pilot", "final"].map(tag =>
      sharp(dir + "/" + tag + "/" + id + ".webp").removeAlpha().raw().toBuffer()));
    assert.equal(f.length, 1080 * 960 * 3);
    assert.equal(p.length, f.length);
    let change = 0, white = 0, delta = 0;
    for (let i = 0; i < f.length; i += 3) {
      if (f[i] > 249 && f[i + 1] > 249 && f[i + 2] > 249) white++;
      for (let j = i; j < i + 3; j++) {
        change += Math.abs(f[j] - p[j]);
        delta += f[j] - p[j];
      }
    }
    const row = results[id] = {
      calls: b.calls, triangles: b.triangles, textures: [previous, current],
      meanAbsoluteChange: +(change / f.length).toFixed(4),
      meanChange: +(delta / f.length).toFixed(4),
      percentNearWhite: +(300 * white / f.length).toFixed(6)
    };
    console.log(id, row.meanAbsoluteChange, row.meanChange, row.percentNearWhite);
    if (mode === "day") assert(row.meanAbsoluteChange < 2, id + " day changed");
    if (mode === "night" && ["A2", "A3", "A4", "Ground", "B02"].includes(area))
      assert(row.meanChange > 5, id + " missing lighting");
    if (mode === "night") assert(row.percentNearWhite < 1, id + " excessive highlights");
  }
}
writeFileSync(dir + "/comparison.json", JSON.stringify(results, null, 2) + "\n");
console.log("PASS 16 matching camera poses, geometry counts, calls, texture budget and day/night checks");
