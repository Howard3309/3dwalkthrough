import {blendPose,progress} from "./cinema";
import { renderFit } from "./renderFit";
import { isCut, scenePose } from "./dollhouse";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import type { OrbitControls as Controls } from "three-stdlib";
import * as T from "three";
import { roof } from "@/data/project";
import { isBasement } from "@/data/levels";
import { applyFloorLens } from "./residentialView";
import { currentLevel, photoOverview, spatialFlat, liveRoof, useViewer } from "@/lib/viewer";

import { hasPlan } from "@/lib/navigation";
import { time, reduced } from "@/lib/motion";
import { sheetPose, unfoldCamera } from "./unfold";
import { motionDpr } from "./quality";
import { initial, selectionPose, openingAngle, type Pose } from "./viewpoints";
const { a: homeAngle, y: homeTarget, r: distance, p: homePolar } = initial;
const minDistance = 19,
  maxDistance = 151;
const selectedPose=(level: Parameters<typeof selectionPose>[0], aspect:number, azimuth:number) => liveRoof(useViewer.getState()) && level==="terrace" ? {...selectionPose(level,aspect,azimuth),r:aspect<.84?98:92,y:roof+.75}:selectionPose(level,aspect,azimuth);
const aim = new T.Vector3(0, homeTarget, 0);
export const homePosition = new T.Vector3().setFromSphericalCoords(distance, homePolar, homeAngle).add(aim);

export function Camera({ moving, mobile }: { moving: RefObject<boolean>; mobile: boolean }) {
  const controls = useRef<Controls>(null!);
  const { invalidate, size, gl, get } = useThree();
  const camera = useThree((s) => s.camera) as T.PerspectiveCamera;
  const approach=useRef<{from:Pose;start:number;ms:number;lens:T.Matrix4}|null>(null);
  const intro=useRef(false);
  function hideIntro(){
    intro.current=false;
    const el=document.getElementById("skip-reveal");
    if(el)el.hidden=true;
  }
  const photoControls = useRef(false);
  const roomOffset = useRef(false);
  const shift = useMemo(() => new T.Vector3(), []);
  const flight = useRef<{ start: number; target: T.Vector3; offset: T.Spherical; fraction: number } | null>(
    null,
  );
  const fly = useRef<Pose | null>(null);
  const before = useRef<Pose | null>(null);
  const first = useRef(false);
  const needle = useRef<HTMLElement | null>(null);
  const restore = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const scheduleRestore = useRef<() => void>(() => {});
  const samples = useRef<number[]>([]);
  const setDpr = useThree((s) => s.setDpr);
  const fullDpr = useThree((s) => s.viewport.initialDpr);
  const adaptive = useRef(fullDpr);
  const previousAspect = useRef<number | null>(null);
  useLayoutEffect(() => {
    const aspect = size.width / size.height;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.285, 0.239 / aspect)));
    camera.updateProjectionMatrix();
    const level = currentLevel(useViewer.getState()),
      c = controls.current;
    if (c && level !== null && previousAspect.current !== null && previousAspect.current !== aspect) {
      const flat = useViewer.getState().selectedFlat;
      const destination =
        scenePose(level, flat, aspect) ?? selectedPose(level, aspect, c.getAzimuthalAngle());
      const old =
        scenePose(level, flat, previousAspect.current) ??
        selectedPose(level, previousAspect.current, destination.a);
      if (fly.current) fly.current.r = destination.r;
      else if (Math.abs(c.getDistance() - old.r) < 0.5) {
        fly.current = { ...destination, a: c.getAzimuthalAngle(), p: c.getPolarAngle(), y: c.target.y };
        first.current = true;
      }
    }
    previousAspect.current = aspect;
    needle.current = document.getElementById("compass-disc");
    invalidate();
  }, [camera, invalidate, size]);
  useEffect(() => {
    const c = controls.current;
    const start = () => {
      hideIntro(); approach.current=null;
      fly.current = null;
      moving.current = true;
    };
    const end = () => {
      if (restore.current) clearTimeout(restore.current);
      restore.current = setTimeout(() => {
        if (fly.current) return;
        // A slow frame can outlive the debounce timer. Do not switch to the
        // full-resolution composer while the next orbit frame is pending.
        if (get().internal.frames > 0) {
          end();
          return;
        }
        moving.current = false;
        samples.current = [];
        if (gl.getPixelRatio() !== fullDpr) {
          setDpr(fullDpr);
        }
        invalidate();
      }, 240);
    };
    scheduleRestore.current = end;
    const change = () => {
      moving.current = true;
      if (needle.current) needle.current.style.transform = "rotate(" + c.getAzimuthalAngle() + "rad)";
      end();
    };
    c.addEventListener("start", start);
    c.addEventListener("end", end);
    c.addEventListener("change", change);
    if (needle.current) needle.current.style.transform = "rotate(" + c.getAzimuthalAngle() + "rad)";
    const pose = (): Pose => ({
      a: c.getAzimuthalAngle(),
      p: c.getPolarAngle(),
      r: c.getDistance(),
      y: c.target.y,
    });
    function transition(destination: Pose,ms=0) {
      hideIntro();
      approach.current=ms&&!reduced()?{from:{...pose(),x:c.target.x,z:c.target.z},lens:camera.projectionMatrix.clone(),start:performance.now(),ms}:null;
      first.current = !fly.current;
      fly.current = destination;
      moving.current = true;
      invalidate();
    }
    const selected = currentLevel(useViewer.getState());
    if (selected !== null) {
      before.current = { ...initial };
      transition(
        scenePose(selected, useViewer.getState().selectedFlat, camera.aspect) ??
          selectedPose(selected, camera.aspect, c.getAzimuthalAngle()),
      );
    }
    const skip=document.getElementById("skip-reveal");
    const finishIntro=()=>{if(intro.current)transition({...initial})};
    if(selected===null&&!new URLSearchParams(location.search).has("inspect")&&!reduced()&&skip)try{
      if(!sessionStorage.getItem("reveal17")){
        sessionStorage.setItem("reveal17","1");
        camera.position.setFromSphericalCoords(Math.min(maxDistance,initial.r*1.06),initial.p-.11,initial.a-.36).add(c.target);
        c.update();
        transition({...initial},2050);
        intro.current=true;
        skip.hidden=false;
      }
    }catch{/* Private browsing can disable storage. */}
    const cancel=(e:Event)=>{if(intro.current&&e.target!==skip){start();end();}};
    window.addEventListener("keydown",cancel,true);
    window.addEventListener("pointerdown",cancel,true);
    skip?.addEventListener("click",finishIntro);
    const unsubscribe = useViewer.subscribe((next, last) => {
      const { action, route } = next,
        selectedFloor = currentLevel(next);
      if (
        hasPlan(route) !== hasPlan(last.route) ||
        ("id" in route && "id" in last.route && route.id !== last.route.id)
      )
        invalidate();
      if (selectedFloor !== currentLevel(last) || next.selectedFlat !== last.selectedFlat) {
        if (selectedFloor === null) {
          transition(before.current ?? { ...initial },1050);
          before.current = null;
        } else {
          if (currentLevel(last) === null) before.current = pose();
          transition(
            scenePose(selectedFloor, next.selectedFlat, camera.aspect) ??
              selectedPose(selectedFloor, camera.aspect, c.getAzimuthalAngle()), next.selectedFlat?880:1120,
          );
        }
      }
      if(next.photo!==last.photo&&photoOverview(next)&&next.selectedFloor===last.selectedFloor&&!next.selectedFlat&&!last.selectedFlat)approach.current=null;
      if (next.photo !== last.photo || photoOverview(next) !== photoOverview(last)) invalidate();
      if (!action || last.action === action) return;
      const now = { x: c.target.x, z: c.target.z, ...(fly.current ?? pose()) };
      switch (action.type) {
        case "render":
          if (selectedFloor === null) return;
          transition(
            scenePose(selectedFloor, next.selectedFlat, camera.aspect) ??
              selectedPose(selectedFloor, camera.aspect, c.getAzimuthalAngle()), next.selectedFlat?880:1120,
          );
          return;
        case "closer":
          now.r = Math.max(minDistance, now.r * 0.805);
          break;
        case "farther":
          now.r = Math.min(maxDistance, now.r / 0.805);
          break;
        case "north":
          now.a = 0;
          break;
        case "left":
          now.a -= isCut(selectedFloor) ? Math.PI / 12 : 0.22;
          break;
        case "right":
          now.a += isCut(selectedFloor) ? Math.PI / 12 : 0.22;
          break;
        case "up":
          now.p = Math.max(0.19, now.p - 0.11);
          break;
        case "down":
          now.p = Math.min(1.704, now.p + 0.11);
          break;
        case "reset":
          Object.assign(now, { r: distance, a: homeAngle, p: homePolar, y: homeTarget });
          break;
      }
      if (isCut(selectedFloor) && !spatialFlat(next)) {
        if (action.type === "north") now.a = openingAngle(selectedFloor);
        now.p = T.MathUtils.clamp(now.p, Math.PI / 6, Math.PI / 3);
      }
      transition(now);
    });
    return () => {
      c.removeEventListener("start", start);
      c.removeEventListener("end", end);
      c.removeEventListener("change", change);
      window.removeEventListener("keydown",cancel,true);
      window.removeEventListener("pointerdown",cancel,true);
      skip?.removeEventListener("click",finishIntro);
      hideIntro();
      unsubscribe();
      clearTimeout(restore.current);
    };
  }, [camera, gl, invalidate, setDpr, fullDpr, moving, get]);
  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const state = useViewer.getState();
    // The shared gesture handler owns the photo camera. Apply both axes even while the tower is fading.
    if (photoOverview(state) && state.selectedFloor !== null) {
      const pose = selectionPose(state.selectedFloor, size.width / size.height, 0);
      pose.p = ((90 - state.photo.elevation) * Math.PI) / 180;
      if(state.live3d && state.selectedFloor==="ground")pose.a=-Math.PI;
      pose.a += (state.photo.yaw * Math.PI) / 180;
      if (!photoControls.current) {
        c.enabled = false;
        c.enableDamping = false;
        c.update(); // discard momentum left by a tower drag
        c.enableDamping = true;
        photoControls.current = true;
      }
      c.minPolarAngle = 0;
      c.maxPolarAngle = Math.PI / 2;
      c.minDistance = minDistance;
      const f=approach.current;
      const at=f?blendPose(f.from,pose,progress(f)):pose;
      c.target.set(at.x??0,at.y,at.z??0);
      camera.position.setFromSphericalCoords(at.r,at.p,at.a).add(c.target);
      c.update();
      if(f&&progress(f)<1){ moving.current=true;invalidate();return; }
      if (needle.current) needle.current.style.transform = "rotate(" + pose.a + "rad)";
      if (fly.current || flight.current) scheduleRestore.current();
      flight.current = null;
      fly.current = null;
      return;
    }
    if (photoControls.current) {
      photoControls.current = false;
      c.enabled = true;
      camera.clearViewOffset();
    }
    if (!spatialFlat(state) && hasPlan(state.route) && (state.route.step === "plan" || state.route.step === "shot")) {
      const plane = sheetPose(camera, state.route);
      if (!plane) {
        return;
      }
      if (!flight.current) {
        const target = c.target.clone();
        flight.current = {
          start: performance.now(),
          target,
          offset: new T.Spherical().setFromVector3(camera.position.clone().sub(target)),
          fraction: 1,
        };
      }
      const f = flight.current;
      c.enabled = false;
      f.fraction = reduced() || f.fraction === 1 ? 1 : Math.min(1, (performance.now() - f.start) / time.fly);
      unfoldCamera(camera, plane, f, f.fraction);
      if (f.fraction < 1) {
        moving.current = true;
        invalidate();
      } else {
        moving.current = false;
        fly.current = null;
      }
      return;
    }
    if (flight.current) {
      const f = flight.current;
      const selected = currentLevel(state);
      const dest =
        selected !== null
          ? (scenePose(selected, state.selectedFlat, camera.aspect) ??
            selectedPose(selected, camera.aspect, f.offset.theta))
          : (fly.current ?? initial);
      c.enabled = true;
      c.target.set(dest.x ?? 0, dest.y, dest.z ?? 0);
      camera.position.setFromSphericalCoords(dest.r, dest.p, dest.a).add(c.target);
      camera.lookAt(c.target);
      flight.current = null;
      fly.current = null;
      scheduleRestore.current();
      invalidate();
    }
    const cut = isCut(state.selectedFloor);
    const spatial=spatialFlat(state)||liveRoof(state);
    const limited = cut && !fly.current && !spatial;
    // OrbitControls defaults to infinite azimuth. Only limit elevation.
    c.minPolarAngle = limited ? Math.PI / 6 : 0.19;
    c.maxPolarAngle = spatial ? 1.44 : limited ? Math.PI / 3 : 1.704;
    c.enablePan = spatial || !cut;
    // OrbitControls damps per update, compensate for high refresh and slow frames.
    c.dampingFactor = T.MathUtils.clamp(1 - Math.exp(-7.4 * dt), 0.05, 0.84);
    // A low pan followed by a steep tilt must clear the terrace, even at full zoom.
    c.minDistance = spatial ? (liveRoof(state)?22:10) : cut
      ? minDistance
      : Math.max(
          43,
          Math.min(
            (roof + 5 - c.target.y) / Math.max(0.001, Math.cos(c.getPolarAngle())),
            32 / Math.max(0.001, Math.sin(c.getPolarAngle())),
          ),
        );
    const tween = fly.current;
    if (tween) {
      moving.current = true;
      const f=approach.current;
      if(f){
        const t=progress(f), at=blendPose(f.from,tween,t);
        c.target.set(at.x??0,at.y,at.z??0);
        camera.position.setFromSphericalCoords(at.r,at.p,at.a).add(c.target);
        c.update();
        if(t>=1){hideIntro();fly.current=null;scheduleRestore.current()}
        invalidate();
        return;
      }
      tween.r = Math.max(tween.r, c.minDistance);
      const d = c.getDistance(),
        a = c.getAzimuthalAngle(),
        p = c.getPolarAngle();
      const da = Math.atan2(Math.sin(tween.a - a), Math.cos(tween.a - a));
      tween.y = Math.max(tween.y, 1.51 - Math.cos(tween.p) * tween.r);
      const done =
        Math.abs(da) +
          Math.abs(p - tween.p) +
          Math.abs(d - tween.r) / 100 +
          (Math.abs(c.target.y - tween.y) +
            Math.abs(c.target.x - (tween.x ?? 0)) +
            Math.abs(c.target.z - (tween.z ?? 0))) /
            60 <
        0.001;
      const k = done || reduced() ? 1 : 1 - Math.exp(-8.4 * (first.current ? 1 / 60 : Math.min(0.23, dt)));
      first.current = false;
      c.target.y += (tween.y - c.target.y) * k;
      c.target.x += ((tween.x ?? 0) - c.target.x) * k;
      c.target.z += ((tween.z ?? 0) - c.target.z) * k;
      camera.position
        .setFromSphericalCoords(d + (tween.r - d) * k, p + (tween.p - p) * k, a + da * k)
        .add(c.target);
      if (done || reduced()) {
        fly.current = null;
        scheduleRestore.current();
      }
      invalidate();
    }
  }, -2);
  useFrame(() => {
    const c = controls.current;
    if (!c) return;
    const state = useViewer.getState();
    // Keep the flat between the floor selector and gallery, including after resize.
    if (spatialFlat(state) && size.width>800 && size.height>584) {
      const w=size.width,h=size.height;
      camera.zoom=Math.min(1,(w-410)/(.9*h));
      camera.setViewOffset(w,h,44,0,w,h);
      roomOffset.current=true;
      return;
    }
    if(liveRoof(state)&&size.height<=584){
      const w=size.width,h=size.height;
      camera.zoom=Math.max(.62,1-135/h);
      camera.setViewOffset(w,h,0,50,w,h);
      roomOffset.current=true;
      return;
    }
    if(roomOffset.current){
      camera.clearViewOffset();
      roomOffset.current=false;
    }
    if (photoOverview(state) && (state.selectedFloor !== "ground" || state.live3d)) {
      applyFloorLens(camera, size.width, size.height, state.photo, state.selectedFloor === "terrace", state.selectedFloor === "ground", isBasement(state.selectedFloor));
      return;
    }
    const fit = state.selectedFlat || liveRoof(state)
      ? 1
      : renderFit(state.selectedFloor, size.width, size.height, c.getAzimuthalAngle(), c.getPolarAngle());
    if (photoOverview(state)) {
      camera.zoom = fit * state.photo.zoom;
      camera.setViewOffset(size.width, size.height, -state.photo.x, -state.photo.y, size.width, size.height);
    } else if (Math.abs(camera.zoom - fit) > 1e-6) {
      camera.zoom = fit;
      camera.updateProjectionMatrix();
    }
  }, -0.4);
  // Match clip-space scale at the focus plane before interpolating
  // between the architectural lens and the orbit perspective.
  useFrame(()=>{
    const f=approach.current;
    if(!f||!controls.current)return;
    if(!photoOverview(useViewer.getState())) camera.updateProjectionMatrix();
    const t=progress(f);
    if(t>=1){approach.current=null;return}
    const a=f.lens.elements,b=camera.projectionMatrix.elements,r=controls.current.getDistance();
    const scale=(b[15]-b[11]*r)/(a[15]-a[11]*r);
    for(let i=0;i<16;i++) b[i]=T.MathUtils.lerp(a[i]*scale,b[i],t);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    invalidate();
  },-.35);
  // Sample after OrbitControls has reported the change for this frame.
  // Ignore the first delta after sleep, then respond quickly to overload.
  useFrame((_, dt) => {
    if (!moving.current) return;
    const buffer = samples.current;
    buffer.push(buffer.length ? Math.min(0.15, dt) : 0);
    const n = buffer.length - 1;
    if (n >= 3) {
      const avg = buffer.reduce((sum, t) => sum + t, 0) / n;
      if (avg > 0.042 || n >= 10) {
        adaptive.current = motionDpr(adaptive.current, fullDpr, avg);
        buffer.length = 1;
      }
    }
    const dpr = Math.min(mobile ? 1 : 1.25, adaptive.current);
    if (gl.getPixelRatio() !== dpr) setDpr(dpr);
  }, -0.25);
  useFrame(() => {
    const c = controls.current;
    if (!c || flight.current || fly.current || isCut(useViewer.getState().selectedFloor)||liveRoof(useViewer.getState())) return;
    // Keep the target on the building axis and all camera paths above the road.
    const height = T.MathUtils.clamp(
      c.target.y,
      Math.max(
        currentLevel(useViewer.getState()) === null ? 3 : -Infinity,
        c.target.y - camera.position.y + 1.5,
      ),
      roof,
    );
    shift.set(-c.target.x, height - c.target.y, -c.target.z);
    c.target.add(shift);
    camera.position.add(shift);
  }, -0.5);
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={aim}
      enableDamping
      dampingFactor={0.105}
      rotateSpeed={0.58}
      zoomSpeed={0.91}
      panSpeed={0.66}
      touches={{ ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN }}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={0.19}
      maxPolarAngle={1.704}
    />
  );
}
