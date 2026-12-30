import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',args:['--disable-webgl','--no-sandbox','--disable-dev-shm-usage']})
try {
 const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce',offline:true})
 p.setDefaultTimeout(150000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(pathToFileURL(resolve('preview/Serilingampally.html')).href+'?level=7&stats=1',{waitUntil:'domcontentloaded'})
 await p.waitForSelector('main[data-level="7"][data-ready=true]')
 const title=id=>p.waitForFunction(id=>document.getElementById('view-status')?.textContent.includes('Flat '+id+', furnished plan'),id)
 for(const key of ['1','2','3','4']){
   const id='A'+key
   await p.keyboard.press(key)
   await title(id)
   await p.waitForSelector('.plan-paper img[data-loaded=true]')
   await p.locator('.plan-paper .plan-pin').first().click()
   await p.waitForFunction(()=>document.querySelector('.photo-surface img[data-loaded=true]')?.naturalWidth>0)
   const params=new URL(p.url()).searchParams
   assert.equal(params.get('level'),'7');assert.equal(params.get('flat'),id)
   assert(params.has('shot'))
   const original=p.url()
   await p.keyboard.press('ArrowRight')
   await p.waitForFunction(v=>location.href!==v,original)
   await p.waitForSelector('.photo-surface img[data-loaded=true]')
   console.log(id,'room 2',await p.locator('.photo-surface img').last().getAttribute('alt'))
   await p.keyboard.press('Escape')
   await title(id)
   await p.waitForSelector('.photo-viewer',{state:'detached'})
   await p.keyboard.press('Escape')
   await p.waitForSelector('.plan-paper',{state:'detached'})
   assert.equal(new URL(p.url()).searchParams.get('level'),'7')
 }
 assert.deepEqual(errors,[])
 console.log('PASS keyboard 1–4, room pin, photo navigation, Esc, return to Floor 7, offline')
}finally{await b.close()}
