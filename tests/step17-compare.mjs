import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [tag='after',url='http://127.0.0.1:4171/']=process.argv.slice(2)
const dir='qa/step17/'+tag
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
p.setDefaultTimeout(420000)
const stats={errors:[],browser:b.version()}
p.on('pageerror',e=>{stats.errors.push(e.message);console.log(e.message.slice(0,200))})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,400));if(/WebGL|THREE|Shader|React/i.test(m.text()))stats.errors.push(m.text().slice(0,600))}})
await p.addInitScript(()=>{
 new PerformanceObserver(l=>window.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})
 new MutationObserver(()=>{if(document.querySelector('main[data-ready=true]'))window.readyAt??=performance.now()}).observe(document,{attributes:true,subtree:true,childList:true})
})
const settle=async()=>{
 await p.waitForFunction(()=>window.tower && !window.tower.moving && !document.querySelector('[data-model-loading]'))
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))))
}
const save=()=>fs.writeFileSync(dir+'/metrics.json',JSON.stringify(stats,null,2))
const snap=async name=>{
 await settle()
 await p.screenshot({path:dir+'/'+name+'.jpg',quality:92})
 stats[name]=await p.evaluate(()=>{
 const {gl,scene,camera,store}=tower,tex=new Set()
 scene.traverse(o=>{if(o.material)for(const m of [o.material].flat())for(const t of Object.values(m))if(t?.isTexture)tex.add(t)})
 let bytes=0
 for(const t of tex){const i=t.image;if(i?.width)bytes+=i.width*i.height*(t.type===1016?8:4)*(t.generateMipmaps?4/3:1)}
 return {...gl.info.render,...gl.info.memory,textureMiB:+(bytes/1048576).toFixed(2),jsHeap:performance.memory.usedJSHeapSize,level:store.getState().selectedFloor,pos:camera.position.toArray(),fov:camera.fov}
 })
 console.log(name,stats[name].calls,stats[name].triangles);save()
}
const route=event=>p.evaluate(e=>tower.store.getState().dispatch(e),event)
const level=level=>route({type:'level',level})
try{
await p.goto(url+'?inspect=1&quality=low',{waitUntil:'domcontentloaded'})
await p.waitForSelector("main[data-ready=true]")
await snap('arrival')
await p.waitForTimeout(1200)
stats.load=await p.evaluate(()=>({lcp:window.lcp,readyAt:window.readyAt,resources:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),frame:tower.gl.info.render.frame,quality:tower.quality}))
console.log(stats.load);save()
stats.captureMs=[]
for (const [name,angle] of Object.entries({north:0,west:90,south:180,east:-90,entrance:null})){
 const [src,time]=await p.evaluate(a=>{
 const start=performance.now(),v=tower.camera.clone(),aim=v.position.clone().set(0,41.62*.526,0)
 if(a===null){v.position.set(12.30648,.78315,36.0676);aim.set(-17.90948,.78315,9.85701);v.fov=61.48053}
 else v.position.setFromSphericalCoords(143,.94,a*Math.PI/180).add(aim)
 v.aspect=1.6;v.lookAt(aim);v.updateProjectionMatrix()
 const src=tower.capture(v,1280,800)
 return [src,performance.now()-start]},angle)
 fs.writeFileSync(dir+'/'+name+'.webp',Buffer.from(src.split(',').pop(),'base64'));stats.captureMs.push(time);console.log(name,time)
}
stats.orbitFrames=await p.evaluate(async()=>{
 const times=[];window.orbitCalls=[]
 for(let i=0;i<7;i++){
 tower.store.getState().request('right')
 await new Promise(r=>requestAnimationFrame(()=>r(true)))
 times.push(performance.now());window.orbitCalls.push(tower.gl.info.render.calls)
 }
 return times.slice(1).map((v,i)=>v-times[i])
})
stats.orbitCalls=await p.evaluate(()=>window.orbitCalls);console.log('Orbit',stats.orbitFrames);save()
await p.evaluate(()=>tower.store.getState().request('reset'))
await settle()
for(const n of [7,1,11,'ground','basement','basement-2','terrace']){
 await level(n)
 if(n===7)await p.waitForFunction(()=>window.tower.scene.getObjectByName("A1 authored cutaway")?.visible)
 await snap('level-'+n)
 if(n===7)for(const id of ['A1','A2','A3','A4']){
 await p.evaluate(id=>tower.store.getState().hoverFlat(id),id)
 await snap('hover-'+id)
 await route({type:'flat',id})
 await snap(id)
 await route({type:'back'})
 await settle()
 }
}
await p.evaluate(()=>tower.store.getState().setNight(true))
await p.waitForFunction(()=>tower.scene.environmentIntensity<.041)
await snap('terrace-night')
await route({type:'reset'})
await snap('tower-night')
await p.evaluate(()=>tower.store.getState().setNight(false))
await p.setViewportSize({width:390,height:844})
await snap('phone')
await level(7)
await snap('phone-7')
if(tag==='after'){
 const counts=()=>p.evaluate(()=>({frame:tower.gl.info.render.frame,...tower.gl.info.memory,programs:tower.gl.info.programs.length,heap:performance.memory.usedJSHeapSize}))
 await p.waitForTimeout(1800)
 stats.idle=[await counts()]
 await p.waitForTimeout(2500)
 stats.idle.push(await counts())
 console.log("Idle",stats.idle);save()
 stats.revisits=[]
 for(const id of ['A1','A1','A1']){
   await route({type:'flat',id});await settle()
   await route({type:'back'});await settle()
   stats.revisits.push(await counts());save()
 }
 console.log("Revisit resources",stats.revisits)
}

assert.deepEqual(stats.errors,[])
}finally{await b.close()}
