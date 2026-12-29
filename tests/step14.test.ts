import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import survey from "@/data/parking-survey.json";
import { core, world } from "@/data/stilt";
import { findZone } from "@/data/common";
import { basementXZ, bays } from "@/data/basement";
const [ox, oy] = survey.origin;
function position([x, y]: number[]) {
  return [(ox - x) * survey.scale, (oy - y) * survey.scale];
}
test("One symbol per location in the website, Blender survey and software parking plan", () => {
  const evidence = JSON.parse(readFileSync("qa/step14/drawing-audit.json", "utf8"));
  assert.equal(evidence.paths, 39);
  assert.equal(evidence.duplicates.length, 2);
  assert.equal(evidence.groundOutlineMatches, 0);
  assert.equal(new Set(survey.bays.map((b) => b.join(","))).size, 37);
  evidence.duplicates.forEach((p: number[]) =>
    assert.equal(survey.bays.filter((b) => b.join(",") === p.join(",")).length, 1),
  );
  bays.forEach(([x, y, r, d], i) => {
    const b = survey.bays[i],
      [u, v] = position([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]);
    const [a, c] = basementXZ([(x + r) / 2, (y + d) / 2]);
    assert(Math.hypot(a - u, c - v) < 1e-6);
  });
});
async function read(file: string) {
  const buf = readFileSync("public/" + file);
  const { scene } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(Uint8Array.from(buf).buffer, "");
  scene.updateMatrixWorld(true);
  const points = new Map<string, T.Vector3[]>();
  scene.traverse((n) => {
    const m = n as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    if (!m.isMesh) return;
    const tag = m.material.name.split("__")[0].slice(2).replaceAll("_", "-");
    if (!/^(stair-|steps-|lift-[01]|passenger-lift|service-lift|entry|exit|ramp)/.test(tag)) return;
    const attr = m.geometry.attributes.position;
    const list = points.get(tag) ?? [];
    for (let j = 0; j < attr.count; j++)
      list.push(new T.Vector3().fromBufferAttribute(attr, j).applyMatrix4(m.matrixWorld));
    points.set(tag, list);
  });
  return points;
}
test("Shipped Meshopt files register at both lift interiors, 32 treads, landings and ramp edges", async () => {
  const ground = await read("common-live/model.glb");
  const [l, t, r, b] = core.rampClear[0];
  const tolerance = 0.003; // including vertex quantisation
  function verify(points: T.Vector3[] | undefined, box: number[], height: number, tag: string) {
    assert(points, tag);
    const vertices = points.filter((v) => Math.abs(v.y - height) < 0.0015);
    const [x, z] = position(box),
      [X, Z] = position(box.slice(2));
    for (const [a, c] of [
      [x, z],
      [X, z],
      [x, Z],
      [X, Z],
    ]) {
      assert(
        vertices.some((v) => Math.abs(v.x - a) < tolerance && Math.abs(v.z - c) < tolerance),
        tag + " corner " + a + "," + c,
      );
    }
  }
  for (const file of ["b01", "b02"]) {
    const deck = await read("parking-live/" + file + ".glb");
    for (const i of [0, 1]) {
      const cab = survey.core.cabs[i];
      verify(ground.get(i ? "service-lift" : "passenger-lift"), cab, 0.3498, "G cab " + i);
      verify(deck.get("lift-" + i), cab, 0.07, file + " cab " + i);
      const stair = ground.get("stair-" + (i + 1)),
        parked = deck.get("steps-" + i);
      verify(stair, survey.core.landings[i], 0.3048 + 0.88, "G landing " + i);
      verify(parked, survey.core.landings[i], 0.765, file + " landing " + i);
      for (const side of [0, 1]) {
        const [x, y, X, Y] = survey.core.flights[i * 2 + side];
        const dx = i ? 0 : (X - x) / 8,
          dy = i ? (Y - y) / 8 : 0;
        for (let j = 0; j < 8; j++) {
          const bounds = [x + j * dx, y + j * dy, X - (7 - j) * dx, Y - (7 - j) * dy];
          const n = side ? 15 - j : j;
          verify(parked, bounds, (n + 1) * 0.09, file + " stair " + i + " step " + n);
          // Ground treads have a 9 mm bevel, so check both outer edges.
          const vertices = stair!.filter((v) => Math.abs(v.y - (0.3448 + n * 0.105)) < 0.012);
          for (const [a, c] of [position(bounds), position(bounds.slice(2))]) {
            assert(
              vertices.some((v) => Math.abs(v.x - a) < 0.012 && Math.abs(v.z - c) < 0.012),
              "Ground stair " + i + " step " + n,
            );
          }
        }
      }
    }
    const [x, z] = world([l, t]),
      [X, Z] = world([r, b]);
    const end = position(survey.core.rampClear[0].slice(2))[1];
    assert(end < Z - 3.5);
    for (const [k, a] of [
      ["exit", x],
      ["entry", X],
    ] as const) {
      assert(findZone(k));
      for (const c of [z, Z])
        assert(
          ground
            .get(k)!
            .some((v) => Math.hypot(v.x - a, v.z - c) < tolerance && Math.abs(v.y - 0.024) < 0.0015),
        );
      for (const c of [z, end])
        assert(
          deck
            .get("ramp")!
            .some(
              (v) =>
                Math.hypot(v.x - a, v.z - c) < tolerance &&
                Math.abs(v.y - (c === z ? 0.827 : 0.027)) < 0.0015,
            ),
        );
    }
  }
});
