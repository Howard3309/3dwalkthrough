import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { galleryFor } from "@/data/gallery";
import { terraceSpots, terraceViews } from "@/data/terrace";
import { fromURL, reduceRoute, toURL, announcement } from "@/lib/navigation";
import { changePhoto, homePhoto, turnPhoto } from "@/lib/photoView";
import { mapPoint } from "@/scene/angled";
import { roofRegistration } from "@/scene/terraceProjection";
import { centre, inside, roofZones } from "@/data/spatial";

test("Terrace plan and all fifteen Blender cameras round-trip in both lighting modes", async () => {
  const url = new URL("https://example.test/?level=terrace&quality=low");
  const r = fromURL(url);
  const day = galleryFor("terrace"),
    night = galleryFor("terrace", true);
  assert.equal(day.length, 16);
  assert.equal(night.length, day.length);
  assert.equal(new Set([...day, ...night].map((s) => s.id)).size, 32);
  assert.notEqual(day[0].src, night[0].src);
  for (const [index, view] of terraceViews.entries()) {
    const { id: dayId, src: daySrc, thumb: dayThumb, ...dayPose } = day[index];
    const { id: nightId, src: nightSrc, thumb: nightThumb, ...nightPose } = night[index];
    assert.deepEqual(dayPose, nightPose);
    assert.notEqual(dayId, nightId);
    assert.notEqual(daySrc, nightSrc);
    assert.notEqual(dayThumb, nightThumb);
    assert.equal(dayThumb, daySrc.replace(".webp", "-tn.webp"));
    assert.equal(nightThumb, nightSrc.replace(".webp", "-tn.webp"));
    assert.equal(
      nightSrc,
      index ? "/terrace/night/B_" + view.id + "_night.webp" : "/terrace/night/north-up.webp",
    );
    const gallery = reduceRoute(r, { type: "gallery", index });
    assert.equal(gallery.step, "gallery");
    assert.deepEqual(fromURL(toURL(gallery, url)), gallery);
    assert.equal(toURL(gallery, url).searchParams.get("quality"), "low");
    assert.match(announcement(gallery), new RegExp(view.title));
    assert.deepEqual(reduceRoute(gallery, { type: "back" }), r);
    if (index) {
      assert.equal(day[index].src, "/terrace/morning/B_C" + String(index).padStart(2, "0") + "_morning.webp");
      assert.ok([day[index].x, day[index].y].every((v) => v > 0 && v < 1));
    }
    for (const s of [day[index], night[index]]) {
      assert.ok((await sharp("public" + s.thumb).metadata()).width);
      const m = await sharp("public" + s.src).metadata();
      assert.deepEqual([m.width, m.height], index ? [2048, 1152] : [1536, 2048]);
    }
  }
  assert.equal(reduceRoute(r, { type: "gallery", index: 16 }), r);
});
test("Live roof amenity polygons and fallback plan pins agree at every anchor", () => {
  assert.equal(roofZones.length, 11);
  assert.equal(new Set(terraceSpots.map((s) => s.pin)).size, 11);
  for (const spot of terraceSpots) {
    const pos = mapPoint(roofRegistration, spot.x, spot.y);
    const zone = roofZones.find((z) => z.id === spot.id)!;
    const [x, y] = centre(zone);
    assert.ok(Math.hypot(x - pos.x, y - pos.y) < 1e-7, zone.id);
    assert.deepEqual(
      roofZones.filter((z) => inside([x, y], z.polygon)).map((z) => z.id),
      [zone.id],
    );
    assert.ok(spot.index > 0 && terraceViews[spot.index]);
  }
  for (let x = -17; x < 17; x += 0.125)
    for (let y = -22; y < 24; y += 0.125) {
      assert.ok(roofZones.filter((z) => inside([x, y], z.polygon)).length <= 1, "overlap at " + x + "," + y);
    }
});
test("Day and night fallback plans retain roof voids on both sides of the lift lobby", async () => {
  for (const light of ["day", "night"]) {
    const { data, info } = await sharp("public/terrace/" + light + "/cutout.webp")
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.channels], [1536, 2048, 4]);
    const alpha = (x: number, y: number) => data[4 * (Math.round(y) * info.width + Math.round(x)) + 3];
    for (const { x, y, id } of terraceSpots) assert.ok(alpha(x, y) > 0, id);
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

import { spaceRoofPins } from "@/scene/terraceProjection";
test("Closely projected amenity pins stay separate without disturbing a distant pin", () => {
  const points = [
    { x: 120, y: 99 },
    { x: 120, y: 100 },
    { x: 120, y: 101 },
    { x: 250, y: 300 },
  ];
  spaceRoofPins(points);
  for (const [i, p] of points.entries())
    for (const q of points.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 34);
  assert.deepEqual(points[3], { x: 250, y: 300 });
});
