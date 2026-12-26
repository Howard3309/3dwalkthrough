import * as T from "three";
import { Batch, ShapeLibrary } from "./geometry";
import { corridor, halfZ, project, northGallery, northScreen } from "@/data/project";
import { wingIds } from "@/data/facade";
import { buildCrown } from "./facade";
import type { Surfaces } from "./materials";

export const terraceAsset = "/terrace/roof.glb";

// The GLB is authored in the tower's local metres at roof datum. The four
// structural slabs, fascia, fins and landing screen stay part of the facade.
export function buildTerrace(g: ShapeLibrary, m: Surfaces, source?: T.Object3D) {
  const b = new Batch(g, new T.Group());
  b.root.name = project.levels.top;
  for (const id of wingIds) buildCrown(b, m, id);
  const rear = halfZ - 1.8;
  b.box(m.chalk, [0, 0.025, (northGallery - rear) / 2], [corridor, 0.31, northGallery + rear], 0xb4ada5);
  // The gallery closes below the main pool. Continue the screen only to the slab.
  for (let j = -13; j <= 13; j++)
    b.box(m.chalk, [j * 0.108, -0.115, northScreen], [0.071, 0.83, 0.092], 0xbfc0c5, 0, false);
  b.box(m.chalk, [0, 0.32, northScreen], [corridor, 0.055, 0.13], 0xcecfd3, 0, false);
  const deck = b.finish();
  if (source) {
    // isolateLevel will clone materials. Do not modify the cached loader scene.
    const model = source.clone(true);
    model.name = "Blender terrace";
    model.traverse((object) => {
      if (!(object instanceof T.Mesh)) return;
      object.material = object.material.clone();
      m.roofSurfaces.add(object.material);
      if (object.material.name === "RoofTurf") {
        object.material.map = m.lawn.map;
        object.material.color.setRGB(1.45, 1.35, 1.06);
      }
      object.receiveShadow = true;
      object.castShadow = !object.material.transparent && !object.material.name.endsWith("Pool");
    });
    deck.add(model);
  }
  return deck;
}
