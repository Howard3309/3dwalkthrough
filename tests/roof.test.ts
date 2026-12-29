import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { roofFixture } from "./roofFixture";
import { ShapeLibrary } from "@/architecture/geometry";
import { surfaces, mapNames } from "@/architecture/materials";
import { buildArchitecture } from "@/architecture/tower";
import { roof, FLOOR_COUNT } from "@/data/project";
import { initial } from "@/scene/viewpoints";
import { LevelMotion, ownerOf, fadedOpacity } from "@/architecture/selection";

test("Blender roof is visible at rest, aligned, pickable and follows the level fade", async () => {
  const asset = await roofFixture();
  const materials = surfaces(mapNames.map(() => new T.Texture()));
  const building = buildArchitecture(new ShapeLibrary(), materials, asset);
  building.updateMatrixWorld(true);
  const level = building.getObjectByName("Terrace")!;
  const deck = level.getObjectByName("Blender terrace")!;
  assert.equal(deck.parent, level);
  assert.equal(asset.parent, null);
  assert.equal(level.position.y, roof);
  const parts = new Map<string, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>>();
  deck.traverseVisible((node) => {
    if (node instanceof T.Mesh) {
      assert.equal(ownerOf(node), "terrace");
      parts.set(node.material.name, node);
    }
  });
  assert.deepEqual([...parts.keys()].sort(), [
    "Balustrades",
    "Furnishings",
    "GymFrame",
    "GymGlass",
    "Overflow",
    "Planting",
    "RoofTurf",
    "SplashPool",
    "SwimmingPool",
    "TerraceFabric",
  ]);
  const glass = parts.get("GymGlass")!;
  assert.ok(glass.material.transparent && glass.material.opacity < 0.6 && glass.material.opacity > 0);
  assert.ok(new T.Box3().setFromObject(glass).max.y > roof + 3.4);
  assert.ok(new T.Box3().setFromObject(parts.get("Planting")!).max.y < roof + 1.4);
  const pool = parts.get("SwimmingPool")!;
  const bounds = new T.Box3().setFromObject(pool);
  const center = bounds.getCenter(new T.Vector3());
  assert.ok(Math.abs(center.y - (roof + 0.42)) < 0.01);
  assert.ok(Math.abs(bounds.max.x - bounds.min.x - 21.336) < 0.01);
  assert.ok(Math.abs(bounds.max.z - bounds.min.z - 9.144) < 0.01);
  assert.ok(new T.Box3().setFromObject(parts.get("RoofTurf")!).max.z < 0);
  assert.ok(new T.Box3().setFromObject(parts.get("SplashPool")!).min.y > bounds.max.y);
  const aim = new T.Vector3(0, initial.y, 0);
  const camera = new T.PerspectiveCamera(30, 1.6, 0.3, 650);
  camera.position.setFromSphericalCoords(initial.r, initial.p, initial.a).add(aim);
  camera.lookAt(aim);
  camera.updateMatrixWorld();
  assert.ok(camera.position.y > bounds.max.y);
  const screen = center.project(camera);
  assert.ok([screen.x, screen.y, screen.z].every((v) => Math.abs(v) < 1));

  // Fins and spindles belong to the existing tower. Keep them out of the basin.
  const above = bounds.clone();
  above.max.y += 6;
  level.traverse((mesh) => {
    if (!(mesh instanceof T.InstancedMesh)) return;
    mesh.geometry.computeBoundingBox();
    for (let i = 0; i < mesh.count; i++) {
      const mat = new T.Matrix4();
      mesh.getMatrixAt(i, mat);
      const box = mesh.geometry.boundingBox!.clone().applyMatrix4(mat.premultiply(mesh.matrixWorld));
      assert.ok(!box.intersectsBox(above), mesh.name + " crosses pool water");
    }
  });
  const motion = new LevelMotion(level, "terrace");
  motion.update(null, null, 3);
  assert.equal(pool.material.opacity, 1);
  motion.update(null, "terrace", 3);
  assert.ok(pool.material.emissive.r > 0);
  motion.update(FLOOR_COUNT, null, 3);
  assert.ok(level.position.y > roof);
  assert.equal(pool.material.opacity, fadedOpacity);
  materials.setLight(1);
  motion.update(null, null, 3);
  assert.equal(level.position.y, roof);
  assert.equal(pool.material.opacity, 1);
  assert.ok(pool.material.emissiveIntensity > 0.3);
});
