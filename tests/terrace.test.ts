import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { galleryFor } from "@/data/gallery";
import { terraceSpots, terraceViews } from "@/data/terrace";
import { fromURL, reduceRoute, toURL, announcement } from "@/lib/navigation";
import { changePhoto, homePhoto, turnPhoto } from "@/lib/photoView";
import { mapPoint } from "@/scene/angled";
import { roofRegistration } from "@/scene/terraceProjection";
import { halfX, halfZ } from "@/data/project";

test("Terrace has five paired views, identical gallery routes, and preserved full-size night masters", async () => {
  const url = new URL("https://example.test/?level=terrace&quality=low");
  const r = fromURL(url);
  const day = galleryFor("terrace"),
    night = galleryFor("terrace", true);
  assert.equal(day.length, 5);
  assert.deepEqual(
    day.map((s) => s.title),
    night.map((s) => s.title),
  );
  for (const [index, view] of terraceViews.entries()) {
    const gallery = reduceRoute(r, { type: "gallery", index });
    assert.equal(gallery.step, "gallery");
    assert.deepEqual(fromURL(toURL(gallery, url)), gallery);
    assert.equal(toURL(gallery, url).searchParams.get("quality"), "low");
    assert.match(announcement(gallery), new RegExp(view.title));
    assert.deepEqual(reduceRoute(gallery, { type: "back" }), r);
    for (const s of [day[index], night[index]]) {
      assert.ok((await sharp("public" + s.thumb).metadata()).width);
      const m = await sharp("public" + s.src).metadata();
      assert.equal(Math.max(m.width!, m.height!), s === day[index] ? 2048 : 3200);
    }
    const master = await sharp("public" + night[index].src.replace(".webp", ".jpg")).metadata();
    assert.equal(Math.max(master.width!, master.height!), 7680);
  }
  assert.equal(reduceRoute(r, { type: "gallery", index: 5 }), r);
});
test("Roof uses north-up coping, transparent voids and registered camera markers", async () => {
  const northwest = mapPoint(roofRegistration, 170, 194);
  assert.ok(Math.abs(northwest.x - halfX) < 1e-8 && Math.abs(northwest.y - halfZ) < 1e-8);
  for (const light of ["day", "night"]) {
    const { data, info } = await sharp("public/terrace/" + light + "/cutout.webp")
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.channels], [1597, 2048, 4]);
    const alpha = (x: number, y: number) => data[4 * (y * info.width + x) + 3];
    for (const { x, y, index } of terraceSpots) {
      assert.equal(alpha(x, y), 255);
      const p = mapPoint(roofRegistration, x, y);
      assert.equal(p.y > 0, index <= 2);
      assert.equal(p.x > 0, index === 2 || index === 3);
    }
    for (const x of [400, 1275]) assert.equal(alpha(x, 985), 0);
    assert.equal(alpha(795, 1000), 255);
  }
});
test("Unrestricted heading and tilt survive wrap, pinch and pan without snapping", () => {
  const v = turnPhoto(homePhoto, -1081, 16);
  assert.equal(v.yaw, 359);
  assert.equal(v.elevation, 61);
  const p = changePhoto(v, 1280, 800, 2.2, 32, -14);
  assert.equal(p.elevation, 61);
  assert.equal(p.yaw, 359);
  assert.equal(turnPhoto(p, 1442, -100).yaw, 1);
  assert.equal(turnPhoto(p, 0, -100).elevation, 5);
  assert.equal(turnPhoto(p, 0, 100).elevation, 85);
});
