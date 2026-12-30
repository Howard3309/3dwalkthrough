import { chromium } from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-webgl']})
try{
 const page=await b.newPage({offline:true,viewport:{width:1280,height:835}})
 const errors=[]
 page.on("pageerror",e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve('qa/step17/index.html')).href)
 const count=await page.locator("select option").count()
 assert.equal(count,25)
 for(let i=0;i<count;i++){
  await page.selectOption('select',String(i))
  const result=await page.evaluate(async()=>{
    const pics=Array.from(document.images)
    await Promise.all(pics.map(pic=>pic.decode()))
    return [pics[0].src.split('/').at(-1),...pics.map(p=>p.naturalWidth+'×'+p.naturalHeight)]
  })
  console.log(...result)
  assert.equal(result[1],result[2])
  assert.equal(result[1],i>=23?'390×844':'1280×800')
 }
 await page.selectOption('select','21')
 await page.press('input','ArrowRight')
 assert.equal(await page.locator('input').inputValue(),'51')
 await page.locator('#next').click()
 await page.locator('#prev').click()
 assert.equal(await page.locator('select').inputValue(),'21')
 await page.screenshot({path:'qa/step17/review.jpg',quality:94,fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await page.selectOption('select','24')
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS 25 view pairs, equal dimensions, offline slider, phone width')
} finally {await b.close()}

// The cardinal views and entrance are explicit transforms in the capture script.
// Compare route-based views using their measured camera values.
const {readFileSync,writeFileSync}=await import('node:fs')
const [before,after]=['before','after'].map(dir=>JSON.parse(readFileSync('qa/step17/'+dir+'/metrics.json','utf8')))
const poses=[]
for (const [name,original] of Object.entries(before)){
  if(!original?.pos)continue
  const shot=after[name]
  assert.ok(shot?.pos,name)
  const distance=Math.hypot(...original.pos.map((v,i)=>v-shot.pos[i]))
  const fieldOfView=Math.abs(original.fov-shot.fov)
  const match=distance<1e-4 && fieldOfView<1e-4 && original.level===shot.level
  poses.push({name,distance,fieldOfView,match})
  if(!match)console.log("Review framing",name,distance,fieldOfView,original.level,shot.level)
}
assert.equal(poses.length,20)
writeFileSync('qa/step17/poses.json',JSON.stringify(poses,null,2))
console.log('Matched camera position, lens and level for '+poses.filter(s=>s.match).length+' of 20 route views. Five additional shots use fixed camera transforms.')
