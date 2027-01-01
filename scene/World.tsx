"use client";
import {useDecks} from "./deckCache";
import {detailSurface,contactUrl} from "./surfaceDetail";
import { eveningLights, roofFinish } from "@/architecture/evening";
import { lowBatches } from "./lowBatches";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as T from "three";
import { asset } from "@/lib/asset";
import { MODEL_URL, roof } from "@/data/project";
import { floors } from "@/data/flats";
import { terraceAsset } from "@/architecture/podium";
import { buildArchitecture } from "@/architecture/tower";
import { ShapeLibrary } from "@/architecture/geometry";
import { mapNames, surfaces } from "@/architecture/materials";
import { buildSite } from "@/architecture/site";
import { Environment } from "./Environment";
import type { SpatialModels } from "./spatial";
import { Selection } from "./Selection";
import { useViewer } from "@/lib/viewer";
import { Performance } from "./Performance";
import { Finish, type Capture } from "./Finish";
import { deviceSettings, tiers, type Settings } from "./quality";
import { Camera, homePosition } from "./Camera";

function Model({ url, models }: { url: string; models: SpatialModels }) {
  const model = useGLTF(url);
  const gl = useThree((s) => s.gl);
  const copy = useMemo(() => {
    const root = model.scene.clone(true);
    root.traverse((node) => {
      if (node instanceof T.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    for (const floor of floors) {
      const part = root.getObjectByName(floor.name);
      if (part) part.userData = { ...part.userData, ...floor, kind: "floor" };
      else console.warn("Missing glTF level " + floor.name);
    }
    for (const id of ["Ground", "Basement_01", "Basement_02", "Terrace"]) {
      const part = root.getObjectByName(id);
      if (part)
        part.userData.kind =
          id === "Basement_01" ? "basement" : id === "Basement_02" ? "basement-2" : id.toLowerCase();
    }
    return root;
  }, [model]);
  useLayoutEffect(() => {
    gl.shadowMap.needsUpdate = true;
  }, [gl, copy]);
  return (
    <>
      <primitive object={copy} dispose={null} />
      <Selection root={copy} imported models={models} />
    </>
  );
}

const focus = new T.Vector3(0, roof / 2, 0);
const urls = mapNames.map((name) => asset("/maps/" + name));
function Scene({ onReady, settings }: { onReady: () => void; settings: Settings }) {
  const { quality, mobile } = settings;
  const moving = useRef(false);
  const capture = useRef<Capture | null>(null);
  // Load under the tower's initial Suspense boundary, independent of selection.
  const terrace = useGLTF(asset(terraceAsset), false, true);
  const contact=useLoader(T.TextureLoader,contactUrl("roof"));
  const decks=useDecks(s=>s.models);
  const maps = useLoader(T.TextureLoader, urls);
  const { materials, root, party } = useMemo(() => {
    const shapes = new ShapeLibrary(),
      materials = surfaces(maps);
    const root = new T.Group();
    root.add(buildSite(shapes, materials));
    if (!MODEL_URL) root.add(buildArchitecture(shapes, materials, terrace.scene));
    root.getObjectByName("Residences")?.children.forEach((level, index) => {
      level.traverse((node) => {
        if (node instanceof T.InstancedMesh) node.material.userData.panelLevel = Math.max(0, index - 2);
      });
    });
    const rooftop=root.getObjectByName("Blender terrace");
    const party=eveningLights();
    rooftop?.traverse(o=>{if(o instanceof T.Mesh)roofFinish(o.material,materials.dusk,materials.wind)});
    rooftop?.updateMatrixWorld(true);
    if(rooftop){
      const inverse=rooftop.matrixWorld.clone().invert();
      rooftop.traverse(o=>{
        if(o instanceof T.Mesh&&!o.material.name.endsWith("Pool")&&o.material.name!=="Overflow")
         detailSurface(o.material,"roof",contact,inverse.clone().multiply(o.matrixWorld));
      });
    }

    rooftop?.parent?.add(party);
    return { materials,root,party };
  }, [maps, terrace.scene, contact]);
  const models = useMemo(() => ({ ...decks, dusk: materials.dusk }), [decks, materials.dusk]);
  const sync = useMemo(
    () => (quality === "low" && !MODEL_URL ? lowBatches(root) : undefined),
    [root, quality],
  );
  useFrame(() => sync?.(), 0.5);
  const detail = useMemo(() => {
    const rails: T.Object3D[] = [],
      panels: T.Object3D[] = [];
    root.traverse((n) => {
      if (n.name === "Railings") rails.push(n);
      if (n.name === "Distant railings") panels.push(n);
    });
    return { rails, panels };
  }, [root]);
  useFrame(({ camera }, dt) => {
    materials.advanceWind(dt);
    party.material.opacity=materials.dusk.value*((party.parent?.position.y??0)>roof+.1?0:1);
    party.visible=party.material.opacity>.01;
    const near = camera.position.distanceTo(focus) < 82;
    for (const r of detail.rails) r.visible = near;
    for (const p of detail.panels) p.visible = !near;
  });
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    gl.shadowMap.needsUpdate = true;
    invalidate();
    const params = new URLSearchParams(window.location.search);
    if (params.has("inspect"))
      Object.assign(window, {
        tower: {
          scene,
          camera,
          gl,
          invalidate,
          store: useViewer,
          quality,
          mobile,
          get moving() {
            return moving.current;
          },
          capture: capture.current,
        },
      });
    const raf = requestAnimationFrame(onReady);
    return () => {
      cancelAnimationFrame(raf);
      if (params.has("inspect")) Reflect.deleteProperty(window, "tower");
      const mat = new Set<T.Material>();
      const geom = new Set<T.BufferGeometry>();
      root.traverse((node) => {
        if (node instanceof T.InstancedMesh) {
          geom.add(node.geometry);
          mat.add(node.material);
          node.dispose();
        }
      });
      geom.forEach((g) => g.dispose());
      mat.forEach((m) => m.dispose());
      party.geometry.dispose();party.material.dispose();
      materials.ribbon.map?.dispose();
    };
  }, [root, materials, gl, camera, scene, invalidate, onReady, quality, mobile]);
  return (
    <>
      <Environment materials={materials} shadowSize={tiers[quality].shadows} />
      <primitive object={root} dispose={null} />
      {MODEL_URL ? <Model url={MODEL_URL} models={models} /> : <Selection root={root} models={models} />}
      <Camera moving={moving} mobile={mobile} />
      <Finish moving={moving} quality={quality} capture={capture} />
      <Performance />
    </>
  );
}
export default function World({ onReady }: { onReady: () => void }) {
  const settings = useMemo(deviceSettings, []);
  return (
    <Canvas
      shadows={{ type: T.PCFShadowMap }}
      frameloop="demand"
      dpr={[1, tiers[settings.quality].dpr]}
      gl={{ alpha: false, antialias: true, powerPreference: "high-performance" }}
      camera={{ position: homePosition, near: 0.3, far: 650, fov: 30 }}
      aria-label="Interactive exterior of the Serilingampally residences"
      fallback={
        <div className="unavailable">
          WebGL 2 is required. Enable hardware acceleration to view the building.
        </div>
      }
    >
      <Suspense fallback={null}>
        <Scene onReady={onReady} settings={settings} />
      </Suspense>
    </Canvas>
  );
}
