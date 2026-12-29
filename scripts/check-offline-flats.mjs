import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const file = readFileSync(process.argv[2] || "preview/Serilingampally.html");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const gallery = JSON.parse(readFileSync("data/flats/a3.step10.json","utf8"));
const parking = JSON.parse(readFileSync("data/flats/basement.generated.json","utf8"));
const entries = [
  "/parking-live/b01.glb", "/parking-live/b02.glb", parking.plan.src, ...parking.shots.map(s=>s.src),
  "/a1-live/model.glb", "/a1-live/interior.glb", "/common-live/model.glb",
  "/a2-live/model.glb", "/a2-live/interior.glb",
  "/a3-live/model.glb", "/a4-live/model.glb", "/a4-live/interior.glb",
  gallery.plan.src, "/flats/a3/step10-drawing-2048.webp",
  ...gallery.shots.map(s=>s.src),
  ...["a1","a2","a4","common"].flatMap(id=>JSON.parse(readFileSync("data/flats/"+id+".generated.json","utf8")).shots.map(s=>s.src))
];
for (const path of entries) {
 const data=readFileSync("public"+path);
 assert(file.includes(Buffer.from(data.toString("base64"))),"Missing embedded data for "+path);
 console.log(sha256(data),path);
}
console.log(sha256(file),"offline HTML");
console.log("Verified",entries.length,"embedded assets against their originals.");
