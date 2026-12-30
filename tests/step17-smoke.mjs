import {chromium} from "playwright-core"
import {resolve} from "node:path"
import {pathToFileURL} from "node:url"
import assert from "node:assert/strict"
const id=Number(process.argv[2])
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH||"/tmp/chromium",args:["--enable-unsafe-swiftshader","--no-sandbox","--disable-dev-shm-usage"]})
const p=await b.newPage({offline:true,viewport:id===7?{width:390,height:844}:{width:800,height:515},reducedMotion:"reduce"})
p.setDefaultTimeout(480000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==="error")errors.push(m.text().slice(-950))})
p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
try {
const pos=["","","","&level=terrace","&level=7&flat=A3","&level=7","","&level=7","","&level=basement-2"][id]
await p.goto(pathToFileURL(resolve("preview/Serilingampally.html")).href+"?quality=low&inspect=1"+pos,{waitUntil:'domcontentloaded'})
await p.waitForFunction(()=>window.tower&&document.querySelector('main[data-ready=true]')&&!document.querySelector('[data-model-loading]'))
if(id===3)await p.evaluate(()=>tower.store.getState().setNight(true))
if([5,7].includes(id))await p.evaluate(()=>tower.store.getState().hoverFlat("A2"))
await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
const read=()=>p.evaluate(()=>({pos:tower.camera.position.toArray(),calls:tower.gl.info.render.calls,route:tower.store.getState().route}))
const state=await read()
console.log(state)
await p.screenshot({path:"qa/step17/phases/"+id+".jpg",quality:92})
await p.keyboard.press('ArrowRight')
await p.waitForFunction(a=>tower.camera.position.distanceTo(tower.camera.position.clone().fromArray(a))>.05,state.pos)
console.log(await read())
assert.deepEqual(errors,[])
console.log("PASS offline + rotation")
}finally{console.log(errors.slice(0,3));await b.close()}
