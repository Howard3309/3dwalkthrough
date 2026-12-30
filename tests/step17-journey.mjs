import survey from "../data/parking-survey.json" with { type: "json" };
import { chromium } from "playwright-core";
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || "/tmp/chromium",
  args: ["--enable-unsafe-swiftshader", "--no-sandbox", "--disable-dev-shm-usage"],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
  offline: true,
});
p.setDefaultTimeout(420000);
const errors = [];
p.on("pageerror", (e) => {
  console.log("Page error", e.message.slice(0, 180));
  errors.push(e.message.slice(0, 180));
});
p.on("console", (m) => {
  if (m.type() === "error") console.log("console", m.text().slice(0, 115));
});
const shot = async (name) => {
  await p.screenshot({ path: "qa/step17/browser/" + name + ".jpg", quality: 91 });
  console.log("captured", name);
};
const state = () => p.evaluate(() => window.tower.store.getState().route);

const position = (box, h) =>
  p.evaluate(
    ([x, y, z]) => {
      const { camera } = window.tower;
      const v = camera.position.clone().set(x, y, z).project(camera);
      return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
    },
    [
      (survey.origin[0] - (box[0] + box[2]) / 2) * survey.scale,
      h,
      (survey.origin[1] - (box[1] + box[3]) / 2) * survey.scale,
    ],
  );
try {
  const url = pathToFileURL(resolve(process.env.HTML || "preview/Serilingampally.html")).href;
  p.on("request",r=>{if(/^https?:/.test(r.url()))errors.push(r.url())}); p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,230))});
  await p.goto(url + "?level=basement-2&quality=low&inspect=1", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("main[data-ready=true]");
  await p.waitForFunction(() => window.tower?.scene.getObjectByName("Basement 02 · Blender")?.visible);
  await shot("touch-02");
  const touch = await p.context().newCDPSession(p);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 95, y: 317 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 285, y: 330 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await p.waitForFunction(() => window.tower.store.getState().photo.yaw > 250);
  assert.equal((await state()).step, "level");
  await shot("touch-drag");
  await p.locator(".angle-reset").tap();
  await p.waitForFunction(() => window.tower.store.getState().photo.yaw === 0);
  await p.waitForTimeout(900);
  const xy = await position(survey.bays[1], 1.38);
  await p.touchscreen.tap(...xy);
  await p.waitForFunction(
    () =>
      window.tower.store.getState().route.step === "gallery" &&
      document.querySelector(".photo-surface img[data-loaded=true]")?.naturalWidth > 0,
  );
  await shot("touch-gallery");
  assert.deepEqual(errors, []);
  console.log("Touch viewport, swipe, reset and bay tap passed.");
  await p.keyboard.press("Escape");
  await p.waitForSelector(".photo-viewer",{state:"detached"});
  const select=async n=>{
    await p.evaluate(n=>tower.store.getState().selectFloor(n),n)
    await p.waitForFunction(n=>tower.store.getState().selectedFloor===n&&document.querySelector('main[data-ready=true]')&&!document.querySelector('[data-model-loading]'),n)
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  }
  await select(7);
  const sheet=()=>p.evaluate(()=>tower.store.getState().photo)
  const gesture=(type,points)=>touch.send("Input.dispatchTouchEvent",{type,touchPoints:points});
  await gesture('touchStart',[{id:1,x:80,y:350},{id:2,x:275,y:350}]);
  await gesture('touchMove',[{id:1,x:65,y:390},{id:2,x:348,y:390}]);
  await gesture('touchEnd',[]);
  const snapshot=await sheet()
  console.log("Pinch + pan",snapshot);
  assert(snapshot.zoom>1.05&&Math.abs(snapshot.y)>1);
  assert.equal((await state()).step,'level');
  await p.evaluate(()=>tower.store.getState().setNight(true))
  await p.waitForFunction(()=>tower.scene.environmentIntensity<.041);
  assert.deepEqual(await sheet(),snapshot);
  await shot("night-after-pinch");
  await p.evaluate(()=>{tower.store.getState().setNight(false);tower.store.getState().request("render")})
  await p.waitForFunction(()=>tower.store.getState().photo.zoom===1)
  await p.locator("#anchor-A1 .unit-marker").tap();
  await p.waitForFunction(()=>tower.store.getState().route.step==="flat");
  await p.waitForSelector("#spatial-a1-living");
  await shot("flat-touch");
  await p.locator("#spatial-a1-living").tap();
  await p.waitForFunction(()=>document.querySelector(".photo-surface img[data-loaded=true]")?.naturalWidth>0);
  assert.equal((await state()).index,0);
  await shot("living-touch");
  await p.evaluate(()=>history.back())
  await p.waitForFunction(()=>tower.store.getState().route.step==="flat");
  console.log("Pinch, pan, day/night, A1, living and Back passed");
  await p.keyboard.press("Escape");
  await p.waitForFunction(()=>tower.store.getState().route.step==="level");
  await select("ground")
  const gallery=await p.evaluate(()=>{const g=tower.scene.getObjectByName("Common areas · Blender");return {visible:g?.visible,count:g?.children.length}})
  console.log("Ground",gallery)
  assert(gallery.visible&&gallery.count>10)
  await shot("ground-touch");
  await p.evaluate(()=>tower.store.getState().request("reset"))
  await p.waitForFunction(()=>tower.store.getState().selectedFloor===null&&!tower.moving)
  let accum=0
  for(let i=0;i<5;i++){
    const turn=await p.evaluate(async()=>{
      const angle=()=>Math.atan2(tower.camera.position.x,tower.camera.position.z);
      const a=angle()
      for(let j=0;j<6;j++)tower.store.getState().request("right")
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))
      return Math.atan2(Math.sin(angle()-a),Math.cos(angle()-a))
    })
    accum+=turn
    console.log("Turn",accum)
  }
  assert(accum>2*Math.PI)
  await shot("exterior-circuit")
  console.log("Complete exterior orbit passed.")
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
