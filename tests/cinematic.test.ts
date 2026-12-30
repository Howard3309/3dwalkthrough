import {test} from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {readFileSync,existsSync} from "node:fs";
import {mapNames,surfaces} from "@/architecture/materials";
const kit=()=>surfaces(mapNames.map(()=>new T.Texture()));
test("Distinct mineral finishes, brushed trim and pane variation",()=>{
 const m=kit();
 assert.ok(m.metal.metalness>m.glass.metalness);
 assert.notEqual(m.clay.customProgramCacheKey(),m.white.customProgramCacheKey());
 for(const pane of [m.lit,m.glass]){
   const shader={vertexShader:"#include <begin_vertex>",fragmentShader:"#include <opaque_fragment>"};
   pane.onBeforeCompile(shader as never,{} as T.WebGLRenderer);
   assert.match(shader.fragmentShader,/vCurtain/);
 }
});
test("Street and tyre shaders keep different responses",()=>{
 const m=kit();
 for(const [mat,pattern] of [[m.paint,/rubber/],[m.asphalt,/tyre/]] as const){
 const shader={vertexShader:"#include <project_vertex>",fragmentShader:"#include <roughnessmap_fragment>"};
 mat.onBeforeCompile(shader as never,{} as T.WebGLRenderer);
 assert.match(shader.fragmentShader,pattern)
 }
})
import {eveningLights} from "@/architecture/evening";
test("Terrace festoons and pool lights share one evening batch",()=>{
 const m=kit(),l=eveningLights();
 assert.equal(l.material.opacity,0);m.setLight(1);
 assert.equal(m.dusk.value,1);
 assert.ok(l.geometry.attributes.position.count>5000);
 assert.equal(l.geometry.attributes.position.count,l.geometry.attributes.color.count);
});
import boxes from "@/data/contact.json";
test("Eight source-local occlusion maps are complete",()=>{
 assert.equal(Object.keys(boxes).length,8);
 for(const [k,v] of Object.entries(boxes)){
 assert(v[2]>0&&v.every(Number.isFinite));
 assert(existsSync("public/maps/contact-"+k+".webp"));
 }
});
import {blendPose} from "@/scene/cinema";
test("Camera crosses north on the short arc and ends on the flat",()=>{
 const a={a:3.1,r:100,p:1,y:1},b={a:-3.1,r:20,p:.78,y:27,x:-9,z:8};
 assert(Math.abs(blendPose(a,b,.5).a-Math.PI)<1e-8);
 assert.equal(blendPose(a,b,1).x,-9);
 assert.equal(blendPose(a,b,.5).r,60);
});
test("Branded arrival reports actual loader progress and demo inventory is identified",()=>{
 const viewer=readFileSync("components/Viewer.tsx","utf8");
 assert.match(viewer,/loaded,total.*useProgress/);
 assert.match(viewer,/progress aria-label/);
 assert.match(readFileSync("components/Levels.tsx","utf8"),/demo availability/);
});
import {spaceRoofPins} from "@/scene/terraceProjection";
test("Touch contacts separate even on the same projected point",()=>{
 const pins=[{x:1,y:4},{x:1,y:4},{x:3,y:8},{x:3,y:15}];
 spaceRoofPins(pins,42);
 for(let i=0;i<pins.length;i++)for(const b of pins.slice(i+1))assert(Math.hypot(pins[i].x-b.x,pins[i].y-b.y)>40);
});
import {familyFor,useDecks} from "@/scene/deckCache";
test("Exterior has no eager decks, all 11 floors share one cache, both ramps load together",()=>{
 assert.deepEqual(useDecks.getState().status,{});
 for(let n=1;n<=11;n++)assert.equal(familyFor(n),"flats");
 assert.equal(familyFor(null),null);assert.equal(familyFor("terrace"),null);
 assert.equal(familyFor("ground"),"common");
 assert.equal(familyFor("basement"),familyFor("basement-2"));
});
import {areasSft, floorplates} from "@/data/floorplates";
import {FLOOR_COUNT,roof,stilt,storey} from "@/data/project";
import survey17 from "@/data/parking-survey.json";
test("Registered wings and levels retain the approved schedule and distinct bay count",()=>{
 assert.deepEqual(Object.values(floorplates).map(f=>f.quadrant),["SW","NW","NE","SE"]);
 assert.deepEqual(areasSft,{A1:2788,A2:2826,A3:3037,A4:2790});
 assert.equal(FLOOR_COUNT,11);assert.equal(roof.toFixed(2),"41.62");
 assert.equal(stilt,6.31);assert.equal(storey,3.21);
 assert.equal(new Set(survey17.bays.map(b=>b.join(","))).size,37);
});
import {detailSurface} from "@/scene/surfaceDetail";
test("Local finishes follow metalness and normal initialization in Three's physical shader",()=>{
 for(const id of ["A3","roof","basement"] as const){
  const mat=new T.MeshStandardMaterial();
  const shader={...T.ShaderLib.physical,uniforms:{}};
  detailSurface(mat,id,new T.Texture());
  mat.onBeforeCompile(shader as never,{} as T.WebGLRenderer);
  const code=shader.fragmentShader;
  assert(code.indexOf("float upFace")>code.indexOf("#include <normal_fragment_maps>"));
  assert(code.indexOf("float upFace")>code.indexOf("#include <metalnessmap_fragment>"));
 }
});
