import { createParking } from "./parkingModel";
import { createDollhouse } from "./dollhouse";
import { section } from "./cutaway";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as T from "three";
import { LevelMotion, ownerOf, Spring, rank, levelBase } from "@/architecture/selection";
import { isBasement } from "@/data/levels";
import { reduced } from "@/lib/motion";
import { currentLevel, liveRoof, useViewer } from "@/lib/viewer";
import { attachPicking } from "./picking";
import { createVolumes } from "./volumes";

import { createSpatial, type SpatialModels } from "./spatial";
export function Selection({ root, imported = false, models }: { root: T.Object3D; imported?: boolean; models?:SpatialModels }) {
  const { gl, camera, invalidate } = useThree();
  const structure = useMemo(() => {
    const motions: LevelMotion[] = [];
    root.traverse((group) => {
      if (!["floor", "basement", "basement-2", "ground", "terrace"].includes(group.userData.kind)) return;
      const id = ownerOf(group);
      if (id !== null) motions.push(new LevelMotion(group, id));
    });
    return {motions,cut:section(root)};
  },[root]);
  const system=useMemo(()=>{
    const {motions}=structure;
    const overlays = new T.Group();
    overlays.name = "Flat overlays";
    // Retain outgoing overlays until they fade to zero. Reversing a selection
    // reuses both the current position and the spring velocity for each storey.
    const layers = motions.flatMap((motion) => {
      if (typeof motion.level !== "number") return [];
      const volumes = createVolumes();
      volumes.group.name = "Flats " + motion.group.name;
      overlays.add(volumes.group);
      return [{ motion, number: motion.level, volumes, fade: new Spring(0) }];
    });
    const model = createDollhouse(root,models?.dusk);
    overlays.add(model.group);
    const spatial = createSpatial(models);
    overlays.add(spatial.group);
    const parking = createParking(models?.parking,models?.maps,models?.dusk);
    overlays.add(parking.group);
    return { model, parking, spatial, lastShadow:0,section: structure.cut, motions, layers, overlays, first: true, animating: false };
  }, [root,models,structure]);
  useLayoutEffect(() => {
    const detach = attachPicking(
      gl.domElement,
      camera,
      system.motions.map((m) => m.group),
      () => system.layers.find((layer) => layer.number === currentLevel(useViewer.getState()))?.volumes.group,
      imported,
      system.spatial.pickFlat,
      system.spatial.pickGround,
      system.parking.pick,
    );
    const unsubscribe = useViewer.subscribe((next, prev) => {
      if (next.selectedFloor !== prev.selectedFloor || next.hoveredFloor !== prev.hoveredFloor)
        system.first = !system.animating;
      if (
        next.artRevision !== prev.artRevision ||
        next.selectedFloor !== prev.selectedFloor ||
        next.hoveredFloor !== prev.hoveredFloor ||
        next.hoveredFlat !== prev.hoveredFlat ||
        next.hoveredSpace !== prev.hoveredSpace ||
        next.selectedFlat !== prev.selectedFlat ||
        next.modelView !== prev.modelView ||
        next.route !== prev.route
      )
        invalidate();
    });
    invalidate();
    return () => {
      unsubscribe();
      detach();
      system.model.dispose();
      system.spatial.dispose();
      system.parking.dispose();
      system.layers.forEach((layer) => layer.volumes.dispose());
    };
  }, [system, camera, gl, imported, invalidate]);
  useFrame(({ size }, elapsed) => {
    const state = useViewer.getState();
    const selected = currentLevel(state);
    // The first frame can include minutes of idle time in demand mode.
    const dt =
      reduced() || state.route.step === "shot" || state.route.step === "plan"
        ? 3
        : system.first
          ? 1 / 60
          : Math.min(elapsed, 0.24);
    system.first = false;
    let more = system.section(selected, dt, camera, size.width, size.height),
      moved = false;
    for (const m of system.motions) {
      const old = m.group.position.y;
      const changing = m.update(selected, state.hoveredFloor, dt);
      const active = m.level === selected;
      // Keep original floor packets intact. The section replaces their closed envelope.
      m.group.visible = (!active || (m.level === "terrace" && liveRoof(state))) && !isBasement(m.level);
      more = more || changing;
      moved = moved || old !== m.group.position.y;
    }
    for (const { motion, number, volumes, fade } of system.layers) {
      const current = number === selected;
      if (!current && fade.value === 0) continue;
      const fading = fade.advance(current ? 1 : 0, dt, 17);
      const base = levelBase(number) + motion.lift.value;
      volumes.group.position.y = base;
      volumes.show(number, fade.value);

      more = more || fading;
    }
    camera.updateMatrixWorld();
    const base = system.motions.find((m) => m.level === selected)?.group.position.y;
    more = system.model.update(camera, size.width, size.height, dt, base) || more;
    more = system.spatial.update(camera,size.width,size.height,dt,base) || more;
    const upperDeck = system.motions.find((m) => m.level === "basement");
    more = system.parking.update(dt, upperDeck?.group.position.y ?? 0) || more;
    const unsettled = more;
    const now=performance.now();
    if ((moved&&(!unsettled||now-system.lastShadow>185)) || (system.animating&&!unsettled)){
      gl.shadowMap.needsUpdate=true;
      system.lastShadow=now;
    }
    system.animating = unsettled;
    if (unsettled) invalidate();
  });
  return <primitive object={system.overlays} dispose={null} />;
}
