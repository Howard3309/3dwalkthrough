import { useViewer,liveFlats } from "@/lib/viewer";
import { artHeight, loadedArt } from "./angled";
import * as T from "three";
import { flatCentre } from "@/architecture/selection";
import { floorplates, flatIds, flatsForFloor, hasModel } from "@/data/flats";
import { wing, storey } from "@/data/project";

// Invisible boxes keep ray hits on all four residences without a draw call.
export function createVolumes() {
  const group = new T.Group();
  group.visible = false;
  group.name = "Flat overlays";
  group.renderOrder = 1000;
  const geometry = new T.BoxGeometry(wing.width + 0.14, storey + 0.02, wing.depth + 0.14);
  const meshes = flatIds.map((id) => {
    const mat = new T.MeshBasicMaterial({ visible: false });
    const mesh = new T.Mesh(geometry, mat);
    mesh.position.copy(flatCentre(id));
    mesh.scale.z = (floorplates[id].depth + 0.14) / (wing.depth + 0.14);
    mesh.name = "Unit_" + id;
    mesh.userData = { kind: "flat", id };
    group.add(mesh);
    return mesh;
  });
  let floor = -1;
  function show(number: number, alpha: number, _hover?: string | null, _selected?: string | null) {
    group.visible = alpha > 0.0001;
    if (!group.visible || floor === number) return;
    const flats = flatsForFloor(number);
    meshes.forEach((mesh, index) => {
      mesh.userData = { kind: "flat", ...flats[index] };
    });
    floor = number;
  }
  return {
    group,
    meshes,
    show,
    dispose() {
      geometry.dispose();
      meshes.forEach((n) => n.material.dispose());
    },
  };
}

const point = new T.Vector3();
export function positionLabels(camera: T.Camera, width: number, height: number, base: number, alpha: number) {
  const p = flatIds.map((id) => {
    const node = document.querySelector<HTMLElement>(".marker-anchor#anchor-" + id);
    point.copy(flatCentre(id));
    const f = floorplates[id];
    point.set(f.x, base + artHeight, f.z - Math.sign(f.z) * (f.depth / 2 - 0.45));
    point.project(camera);
    return {
      node,
      image: loadedArt(id),
      live: liveFlats(useViewer.getState()) && hasModel(id,useViewer.getState().selectedFloor),
      x: (point.x + 1) * width * 0.5,
      y: (1 - point.y) * height * 0.5,
      z: point.z,
    };
  });
  // At street level, two labels can project onto the same point. Space
  // them vertically without changing their 3D pick areas.
  const mobile = width <= 800 || height < 584;
  const minW = mobile ? 56 : 114,
    minH = mobile ? 42 : 44;
  for (let pass = 0; pass < 4; pass++)
    for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 4; j++) {
        const a = p[i],
          b = p[j],
          dy = b.y - a.y;
        if (Math.abs(a.x - b.x) < minW && Math.abs(dy) < minH) {
          const diff = (minH - Math.abs(dy)) * 0.51 * (dy >= 0 ? 1 : -1);
          a.y -= diff;
          b.y += diff;
        }
      }
  for (const { node, image, live, x, y, z } of p) {
    if (!node) continue;
    const visible = (live||!!image) && z > -1 && z < 1 && x > 0 && x < width && y > 0 && y < height && alpha > 0.02;
    node.style.visibility = visible ? "visible" : "hidden";
    node.style.opacity = String(alpha);
    node.style.transform =
      "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) translate(-50%,-50%)";
    node.style.setProperty("--unit-offset", -(Number(image?.dataset.lift) || 0) + "px");
  }
}
