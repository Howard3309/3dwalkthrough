import { chromium } from "playwright-core"
import { pathToFileURL } from "node:url"
import { resolve } from "node:path"
import { mkdirSync } from "node:fs"
import assert from "node:assert/strict"
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:390,height:844},offline:true,hasTouch:true,reducedMotion:'reduce'})
const dir='qa/step18/release/mobile'
mkdirSync(dir,{recursive:true})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
page.setDefaultTimeout(180000)
const wait=async()=>{
 await page.waitForFunction(()=>window.tower&&!tower.moving&&document.querySelector('main[data-ready=true]')&&!document.querySelector('[data-model-loading]'))
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
}
const shot=async id=>{
 await wait()
 await page.screenshot({path:dir+'/'+id+'.jpg',quality:93})
 console.log(id,await page.evaluate(()=>[tower.store.getState().selectedFloor,tower.store.getState().night,tower.gl.info.render.calls]))
}
try{
 await page.goto(pathToFileURL(resolve('preview/Serilingampally.html')).href+'?level=11&quality=low&inspect=1',{waitUntil:'domcontentloaded'})
 await wait()
 await page.locator('.mode[aria-label=Night]').tap()
 await page.waitForFunction(()=>tower.scene.environmentIntensity<.041)
 await shot('floor11')
 const az=await page.evaluate(()=>{const s=tower.store.getState();s.request('right');return s.photo.yaw})
 await shot('orbit')
 assert.notEqual(await page.evaluate(()=>tower.store.getState().photo.yaw),az)
 for(const id of ['A1','A2','A3','A4']){
   await page.evaluate(id=>tower.store.getState().dispatch({type:'flat',id}),id)
   await wait()
   await page.waitForSelector('#spatial-'+id.toLowerCase()+'-living')
   await shot(id)
   await page.locator('#spatial-'+id.toLowerCase()+'-living').tap()
   await page.waitForFunction(()=>document.querySelector('.photo-surface img[data-loaded=true]')?.naturalWidth>0)
   assert.equal(new URL(page.url()).searchParams.get('flat'),id)
   await page.keyboard.press('Escape')
   await page.waitForSelector('.photo-viewer',{state:'detached'})
   await page.evaluate(()=>tower.store.getState().dispatch({type:'back'}))
   await wait()
 }
 for(const [name,id] of [['ground','banquet'],['basement','ramp'],['basement-2','lift-0']]){
    await page.evaluate(level=>tower.store.getState().dispatch({type:'level',level}),name)
    await wait()
    await page.evaluate(zone=>tower.store.getState().hoverSpace(zone),id)
    await shot(id)
 }
 assert.deepEqual(errors,[])
 console.log('PASS mobile-size live 3D, orbit, night and hover')
}finally{console.log(errors);await browser.close()}
