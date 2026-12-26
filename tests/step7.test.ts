import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { flatIds, floorplates, floors, flatsForFloor } from "@/data/flats";
import { FLOOR_COUNT, roof, stilt } from "@/data/project";
import { zones } from "@/data/common";
import { bays, printedParking, basementXZ } from "@/data/basement";
import { loadFlat } from "@/architecture/flatLoader";
import { parking, parkingTargets, stiltRooms } from "@/architecture/sectionRooms";
import { roomPoints, scenePose, hitShared } from "@/scene/dollhouse";
import { selectionPose } from "@/scene/viewpoints";
import { targetFor } from "@/architecture/selection";
import { fromURL, toURL, reduceRoute } from "@/lib/navigation";

test("Eleven identical schedules with mock prices and an unchanged stilt", () => {
  assert.equal(FLOOR_COUNT, 11);
  assert.equal(stilt, 6.31);
  assert.equal(Math.round(roof * 1000), 41620);
  for (const { number } of floors) {
    const units = flatsForFloor(number);
    assert.deepEqual(
      units.map((f) => f.area),
      [2788, 2826, 3037, 2790],
    );
    assert.ok(units.every((f) => f.mock && Number.isFinite(f.price)));
    const url = new URL("https://example.test/?level=" + number + "&quality=low&inspect=1");
    const r = fromURL(url);
    assert.deepEqual(r, { step: "level", level: number });
    const flat = reduceRoute(r, { type: "flat", id: "A3" });
    const photo = reduceRoute(flat, { type: "shot", index: 2 });
    assert.deepEqual(reduceRoute(fromURL(toURL(photo, url)), { type: "back" }), flat);
  }
});
test("Cutaway poses match the apartment and Ground reference directions at 45 degrees", () => {
  for (const level of [1, 7, 11, "ground", "basement", "basement-2"] as const)
    for (const aspect of [0.48, 1.6]) {
      const p = selectionPose(level, aspect, 1.7);
      assert.equal(p.p, Math.PI / 4);
      assert.equal(p.a, level === "ground" ? Math.PI / 4 : -Math.PI);
      for (const id of flatIds)
        if (typeof level === "number") {
          const pose = scenePose(level, id, aspect)!;
          assert.equal(pose.p, Math.PI / 4);
          assert.equal(pose.x, floorplates[id].x);
          assert.equal(pose.z, floorplates[id].z);
        }
    }
});
test("Unused procedural builder retains its geometry. Legacy pin views have eight anchors", async () => {
  for (const id of flatIds) {
    const item = await loadFlat(id, {});
    assert.equal(item.type, "procedural");
    assert.ok(item.kit.parts.length > 100);
    assert.ok(item.kit.parts.some((p) => p.h >= 1.3));
    assert.ok(item.kit.parts.some((p) => p.kind === 1));
    const f = floorplates[id],
      pts = roomPoints(id);
    assert.equal(pts.length, 8);
    assert.ok(
      pts.every((p) => Math.abs(f.x - p.x) < f.width / 2 && Math.abs(f.z - p.z) < f.depth / 2 && p.y > 0),
    );
  }
});
test("The standalone GLB loader uses the matching world centre without changing scale", async () => {
  const geometry = new T.BoxGeometry(6, 1.4, 9);
  const obj = await loadFlat("A3", { A3: "/models/flats/A3.glb" }, async (url) => {
    assert.equal(url, "/models/flats/A3.glb");
    const mesh = new T.Mesh(geometry);
    mesh.position.set(4, 30, 2);
    return new T.Group().add(mesh);
  });
  assert.equal(obj.type, "glb");
  const box = new T.Box3().setFromObject(obj.group);
  const centre = box.getCenter(new T.Vector3());
  assert.ok(Math.abs(centre.x - floorplates.A3.x) < 1e-6 && Math.abs(centre.z - floorplates.A3.z) < 1e-6);
  assert.ok(Math.abs(box.min.y) < 1e-6);
  assert.equal(box.max.x - box.min.x, 6);
});
test("Both basements expose the recorded bays, stair and lift pairs and ramp", () => {
  const kit = parking();
  assert.equal(printedParking, 38);
  assert.equal(bays.length, 37);
  assert.equal(parkingTargets.length, 42);
  for (const id of ["basement", "basement-2"] as const) {
    assert.deepEqual(targetFor(id, id), { opacity: 1, lift: 0 });
    for (const level of ["ground", 1, 11, "terrace"] as const) {
      const m = targetFor(level, id);
      assert.equal(m.opacity, 0.15);
      assert.ok(m.lift >= 13);
    }
    for (const target of parkingTargets) {
      const [x, y, r, d] = target.box;
      assert.equal(hitShared(...basementXZ([(x + r) / 2, (y + d) / 2]), id), target.id);
      assert.ok(kit.parts.filter((p) => p.zone === target.id).length >= 6);
    }
  }
  assert.deepEqual(targetFor("basement", "basement-2"), { lift: 13, opacity: 0.15 });
  const deck = stiltRooms();
  for (const z of zones)
    assert.ok(
      deck.parts.some((p) => p.zone === z.id && p.kind === 11),
      z.id,
    );
  assert.ok(deck.parts.some((p) => p.zone === "banquet" && p.kind === 2 && p.w > 1.4));
});

import { changePhoto, homePhoto, photoWidth, liftPx } from "@/lib/photoView";
import { photoOverview, useViewer } from "@/lib/viewer";
import { liftedPhoto, imagePlane, insidePhoto, mapPoint, edges, viewPlane, artHeight } from "@/scene/angled";
import { applyFloorLens } from "@/scene/residentialView";
import { groundFrame } from "@/scene/groundProjection";
import { levelBase } from "@/architecture/selection";
import { groundRegions } from "@/data/angledGround";
import sharp from "sharp";

test("Every flat click has one step to its own furnished plan, photo and return", () => {
  for (const { number: level } of floors) {
    const url = new URL("https://example.test/?level=" + level + "&inspect=1");
    const route = fromURL(url);
    for (const id of flatIds) {
      const plan = reduceRoute(route, { type: "plan", id });
      assert.deepEqual(plan, { step:"plan", level, id });
      assert.deepEqual(fromURL(toURL(plan, url)), plan);
      for (let index = 0; index < 8; index++) {
        const shot = reduceRoute(plan, { type: "shot", index });
        assert.equal(shot.step, "shot");
        assert.deepEqual(reduceRoute(fromURL(toURL(shot, url)), { type: "back" }), plan);
      }
      assert.deepEqual(reduceRoute(plan, { type: "back" }), route);
    }
  }
});

test("Four calibrated outlines stay parallel, aligned to the actual passage and pickable through 360°", () => {
  for (const [w, h] of [
    [1280, 800],
    [2048, 1176],
    [390, 844],
  ]) {
    const camera = new T.PerspectiveCamera(30, w / h, 0.3, 650);
    const pose = selectionPose(6, w / h, 0);
    const target = new T.Vector3(0, pose.y, 0);
    for (const yaw of [0, 6, 15, 45, 90, 120, 180, 250, 270, 335, 360]) {
      camera.position.setFromSphericalCoords(pose.r, pose.p, pose.a + (yaw * Math.PI) / 180).add(target);
      camera.lookAt(target);
      camera.updateMatrixWorld();
      applyFloorLens(camera, w, h, { ...homePhoto, yaw });
      const plane = viewPlane(camera, w, h, levelBase(6) + artHeight);
      let across: T.Vector3 | undefined;
      for (const id of flatIds) {
        const f = floorplates[id],
          m = plane.clone().multiply(imagePlane(id));
        const [a, b, c, d, e, g] = edges[id];
        const corners = [
          [a, e],
          [b, e],
          [c, g],
          [d, g],
        ].map(([u, v], i) => {
          const p = mapPoint(m, u, v);
          const expected = mapPoint(
            plane,
            f.x + ((i % 2 ? -1 : 1) * f.width) / 2,
            f.z + ((i < 2 ? 1 : -1) * f.depth) / 2,
          );
          assert.ok(p.distanceTo(expected) < 1e-6);
          assert.ok(p.x > 0 && p.x < w && p.y > 0 && p.y < h);
          return p;
        });
        across ??= corners[1].clone().sub(corners[0]);
        assert.ok(corners[1].clone().sub(corners[0]).distanceTo(across) < 1e-6);
        assert.ok(corners[3].clone().sub(corners[2]).distanceTo(across) < 1e-6);
        const mid = mapPoint(plane, f.x, f.z);
        assert.ok(insidePhoto(id, m.clone().invert(), mid.x, mid.y));
      }
    }
  }
});

test("Photo zoom is anchored under the pointer and only zoom requests 4K", () => {
  assert.equal(photoWidth(homePhoto.zoom), 1440);
  const zoomed = changePhoto(homePhoto, 1280, 800, 2, 0, 0, 145, 300);
  assert.deepEqual(zoomed, { x: -145, y: -300, zoom: 2, elevation: 45, yaw: 0 });
  assert.equal(photoWidth(zoomed.zoom), 4096);
  assert.deepEqual(changePhoto(zoomed, 1280, 800, 0.5, 0, 0, 145, 300), homePhoto);
});
test("Photo orbit on residential, Ground and terrace preserves zoom and pan and 45° resets the view", () => {
  const { selectFloor, setModelView, setPhoto, request, clearSelection } = useViewer.getState();
  try {
    for (const level of [1, 7, 11, "ground", "terrace"] as const) {
      selectFloor(level);
      assert.ok(photoOverview(useViewer.getState()));
      const pan = { elevation: 45, yaw: 0, zoom: 1.8, x: 82, y: -17 };
      setPhoto(pan);
      const action = useViewer.getState().action;
      request("left");
      assert.equal(useViewer.getState().photo.yaw, 345);
      for (let i = 0; i < 24; i++) request("right");
      assert.equal(useViewer.getState().photo.yaw, 345);
      for (const key of ["right", "up", "down"] as const) request(key);
      assert.equal(useViewer.getState().action, action);
      assert.deepEqual(useViewer.getState().photo, pan);
      request("right");
      request("render");
      assert.deepEqual(useViewer.getState().photo, homePhoto);
      setModelView(false);
      assert.ok(!photoOverview(useViewer.getState()));
    }
    for (const level of ["basement", "basement-2"] as const) {
      selectFloor(level);
      assert.ok(!photoOverview(useViewer.getState()));
    }
  } finally {
    clearSelection();
  }
});
test("Panned photos, 18 px lifts and Ground polygons retain the capture viewpoint at every level", () => {
  for (const [w, h] of [
    [1280, 800],
    [390, 844],
  ]) {
    const aspect = w / h;
    const camera = new T.PerspectiveCamera(
      (2 * Math.atan(Math.max(0.285, 0.239 / aspect)) * 180) / Math.PI,
      aspect,
      0.3,
      650,
    );
    for (const level of [...floors.map((f) => f.number), "ground"] as const) {
      const pose = selectionPose(level, aspect, 0);
      for (const zoom of [1, 1.22, 3.6]) {
        for (const [dx, dy] of [
          [0, 0],
          [60, -42],
          [-31, 60],
        ]) {
          camera.zoom = zoom;
          camera.setViewOffset(w, h, -dx, -dy, w, h);
          camera.position.setFromSphericalCoords(pose.r, pose.p, pose.a);
          camera.position.y += pose.y;
          camera.lookAt(0, pose.y, 0);
          camera.updateMatrixWorld();
          if (level === "ground") {
            const mat = viewPlane(camera, w, h, levelBase(level) + 0.9).multiply(groundFrame(w, h).frame);
            for (const polygon of Object.values(groundRegions)) {
              const [x, y] = polygon[0];
              const pos = mapPoint(mat, (x * 1620) / 1200, (y * 2430) / 874);
              const src = mapPoint(mat.clone().invert(), pos.x, pos.y);
              assert.ok(Math.hypot(src.x - (x * 1620) / 1200, src.y - (y * 2430) / 874) < 1e-5);
            }
            continue;
          }
          applyFloorLens(camera, w, h, { x: dx, y: dy, zoom, elevation: 45, yaw: 0 });
          for (const id of flatIds) {
            const rest = viewPlane(camera, w, h, levelBase(level) + artHeight).multiply(
              imagePlane(id, aspect),
            );
            const mat = liftedPhoto(rest, liftPx);
            assert.ok(Math.abs(mapPoint(rest, 701, 561).y - mapPoint(mat, 701, 561).y - 18) < 1e-6);
            const inverse = mat.clone().invert();
            const centre = mapPoint(mat, 701, 561),
              outside = mapPoint(mat, 10, 561);
            assert.ok(insidePhoto(id, inverse, centre.x, centre.y));
            assert.ok(!insidePhoto(id, inverse, outside.x, outside.y));
            assert.ok(mapPoint(inverse, centre.x, centre.y).distanceTo(new T.Vector3(701, 561, 1)) < 1e-6);
          }
        }
      }
    }
  }
});

test("Five full-resolution cutouts, responsive copies, and a matching pick region for every Ground zone", async () => {
  for (const id of [...flatIds, "ground"]) {
    for (const w of [4096, 1440]) {
      const img = await sharp("public/flats/angled/" + id + "-" + w + ".webp").metadata();
      assert.equal(img.width, w);
      assert.equal(img.height, Math.round((w * (id === "ground" ? 2982 : 3278)) / 4096));
      assert.ok(img.hasAlpha);
    }
  }
  assert.deepEqual(Object.keys(groundRegions).sort(), zones.map((z) => z.id).sort());
  for (const vertices of Object.values(groundRegions)) {
    assert.ok(vertices.length >= 3 && vertices.every(([x, y]) => x >= 0 && y >= 0 && x <= 1200 && y <= 874));
  }
});

test("Live links use Blender sections for A2, A3 and A4 on all floors", () => {
  for (const { number: level } of floors)
    for (const id of flatIds) {
      for (const suffix of ["", "&view=3d", "&view=3d&shot=1"]) {
        const link = new URL(
          "https://example.org/?quality=low&level=" + level + "&flat=" + id + suffix + "#visit",
        );
        const plan = fromURL(link);
        const live = id!=="A1";
        if(live) assert.deepEqual(plan,suffix.includes("shot=1")?{step:"shot",level,id,index:0,spatial:true}:{step:"flat",level,id});
        else assert.deepEqual(plan, { step: "plan", level, id });
        const canonical = toURL(plan, link);
        assert.equal(canonical.searchParams.get("view"),live?"3d":"plan");
        assert.equal(canonical.searchParams.has("shot"), live&&suffix.includes("shot=1"));
        assert.equal(canonical.searchParams.get("quality"), "low");
        assert.equal(canonical.hash, "#visit");
      }
    }
});
