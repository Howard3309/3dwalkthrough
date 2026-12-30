import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',args:['--disable-webgl','--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage({offline:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'})
p.setDefaultTimeout(180000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
const url=pathToFileURL(resolve('preview/Serilingampally.html')).href
const shot=async (n,w)=>{await p.waitForTimeout(450);await p.screenshot({path:'qa/step17/browser/'+n+'-'+w+'.jpg',quality:90});console.log(n,p.viewportSize(),await p.evaluate(()=>devicePixelRatio))}
try{
await p.goto(url+'?level=1&flat=A3&view=3d&shot=2',{waitUntil:'domcontentloaded'})
await p.waitForFunction(()=>document.querySelector('.photo-surface img[data-loaded=true]')?.naturalWidth>0)
const orig=p.url()
const sizes=[[412,915],[768,1024],[844,390],[1920,1080]]
for(const [width,height] of sizes){
  await p.setViewportSize({width,height})
  await shot('photo',width)
  await p.locator('.focus-photo').tap()
  await p.waitForSelector('.photo-viewer[data-focus=true]')
  assert(!(await p.locator('.photo-bar').isVisible()))
  assert.equal(p.url(),orig)
  await shot('focus',width)
  await p.locator('.focus-photo').tap()
  await p.waitForSelector('.photo-viewer .photo-meta')
}
await p.goto(url+'?level=7',{waitUntil:'domcontentloaded'})
await p.waitForSelector('main[data-ready=true]')
for(const [width,height] of sizes.reverse()){
  await p.setViewportSize({width,height})
  await p.waitForSelector('main[data-level="7"]')
  await shot('fallback-7',width)
}
assert.deepEqual(errors,[])
console.log('PASS high-DPR resize, maximize and restore')
}finally{await b.close()}
