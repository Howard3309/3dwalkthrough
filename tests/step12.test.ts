import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { createCommon, commonFootprints } from "@/scene/commonModel";
import { zones, commonShots, groundXZ } from "@/data/common";
import { photosFor } from "@/data/gallery";
import { useViewer } from "@/lib/viewer";
import { fromURL, toURL, reduceRoute } from "@/lib/navigation";
import { applyFloorLens } from "@/scene/residentialView";
import { homePhoto } from "@/lib/photoView";
import { floorplates } from "@/data/flats";

async function load(path: string) {
  const b = readFileSync("public/" + path);
  return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(Uint8Array.from(b).buffer, ""))
    .scene;
}
test("A1 delivered cutaway and room geometry follow the original southwest slab", async () => {
  const f = floorplates.A1;
  assert.equal(f.quadrant, "SW");
  for (const variant of ["model", "interior"]) {
    const section = await load("a1-live/" + variant + ".glb");
    const box = new T.Box3().setFromObject(section, true);
    assert(Math.abs(box.max.x - f.width / 2) < 0.04 && Math.abs(box.min.x + f.width / 2) < 0.04);
    assert(Math.abs(box.max.z - f.depth / 2) < 0.04 && Math.abs(box.min.z + f.depth / 2) < 0.04);
    assert(box.max.y > (variant === "model" ? 1 : 1.35));
    assert(box.min.y < 0);
  }
});
test("Ground geometry, site and photo routes cover every stilt zone", async () => {
  const src = await load("common-live/model.glb");
  assert(existsSync("incoming/Serilingampally-Common.blend"));
  const m = createCommon(src);
  const saved = useViewer.getState();
  const level = { step: "level", level: "ground" } as const;
  try {
    useViewer.setState({ live3d: true });
    useViewer.getState().restore(level);
    m.update(3);
    m.group.updateMatrixWorld(true);
    assert(m.group.visible);
    assert.equal(commonFootprints.length, 31);
    assert.equal(new Set(zones.flatMap((z) => z.hotspots)).size, commonShots.length);
    for (const z of zones) {
      const layer = m.group.getObjectByName("Ground · " + z.id)!;
      assert(layer && layer.children.length === (z.id.startsWith("drive-") ? 1 : 2), z.id);
      const r = reduceRoute(level, { type: "zone", zone: z.id });
      assert.equal(r.step, "zone");
      assert(photosFor(z).length, z.id);
      for (const [index, photo] of photosFor(z).entries()) {
        assert(existsSync("public" + photo.src));
        const open = reduceRoute(r, { type: "shot", index });
        assert.equal(open.step, "zoneShot");
        assert.deepEqual(fromURL(toURL(open, new URL("https://test.local/"))), open);
        assert.deepEqual(reduceRoute(open, { type: "back" }), r);
      }
      assert.deepEqual(reduceRoute(r, { type: "back" }), level);
    }
    const camera = new T.PerspectiveCamera(36, 1.6, 0.1, 500);
    const [x, z] = groundXZ([646, 278]);
    for (let yaw = 0; yaw <= 360; yaw += 15) {
      camera.position.setFromSphericalCoords(129, Math.PI / 4, Math.PI + (yaw * Math.PI) / 180);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      applyFloorLens(camera, 1280, 800, { ...homePhoto, yaw, zoom: 1.4, x: 33, y: -16 }, false, true);
      const uv = new T.Vector3(x, 0.3048, z).project(camera);
      const a = new T.Vector3(uv.x, uv.y, -1).unproject(camera);
      const dir = new T.Vector3(uv.x, uv.y, 0.5).unproject(camera).sub(a).normalize();
      const ray = new T.Ray(a, dir);
      assert.equal(m.pick(ray), "reception", "heading " + yaw);
      useViewer.getState().hoverSpace("reception");
      m.update(3);
      m.group.updateMatrixWorld(true);
      assert(m.group.getObjectByName("Ground · reception")!.position.y > 0.4);
      assert.equal(m.pick(ray), "reception");
      useViewer.getState().hoverSpace(null);
      m.update(3);
      m.group.updateMatrixWorld(true);
    }
    useViewer.getState().setModelView(false);
    m.update(3);
    assert(!m.group.visible);
  } finally {
    m.dispose();
    useViewer.setState(saved, true);
  }
});
