import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const [before,after]=process.argv.slice(2)
const output='qa/step18/release/startup.json'
const result={}
for (const [label,url] of Object.entries({before,after})) {
  const b=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',
    args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
  try {
    const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1,reducedMotion:'reduce'})
    p.setDefaultTimeout(300000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
    await p.addInitScript(()=>{
      new PerformanceObserver(list=>{
        const e=list.getEntries().at(-1)
        window.largest={time:e.startTime,element:e.element?.tagName,css:e.element?.getAttribute('class'),size:e.size}
      }).observe({type:'largest-contentful-paint',buffered:true})
      new MutationObserver(()=>{
        if(document.querySelector('main[data-ready=true]'))window.readyAt??=performance.now()
      }).observe(document,{subtree:true,childList:true,attributes:true})
    })
    await p.goto(url+'?inspect=1&quality=low',{waitUntil:'domcontentloaded'})
    await p.waitForFunction(()=>window.tower&&window.readyAt&&!tower.moving)
    await p.waitForTimeout(1250)
    const sample=await p.evaluate(async()=>{
      const {gl,store,camera}=window.tower
      const ctx=gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info')
      const wait=()=>new Promise(r=>requestAnimationFrame(()=>r()))
      const sync=()=>ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,new Uint8Array(4))
      await wait();sync()
      const fields={renderer:ext?ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL',readyAt:window.readyAt,
        lcp:window.largest,resources:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),
        frame:gl.info.render.frame,rest:gl.info.render.calls,triangles:gl.info.render.triangles,quality:tower.quality}
      const series=[]
      for(let i=0;i<5;i++) {
        const t=performance.now()
        store.getState().request('right')
        await wait();sync()
        series.push({elapsed:performance.now()-t,calls:gl.info.render.calls,frame:gl.info.render.frame,
          position:camera.position.toArray(),dpr:gl.getPixelRatio()})
      }
      return {...fields,series}
    })
    result[label]={version:b.version(),...sample,errors}
    fs.writeFileSync(output,JSON.stringify(result,null,2))
    console.log(label,sample.lcp,sample.readyAt,sample.rest,sample.series.map(s=>s.calls))
    assert.deepEqual(errors,[])
  }finally{await b.close()}
}
const meanCalls=r=>r.series.slice(1).reduce((s,i)=>s+i.calls,0)/4
assert.equal(result.before.renderer,result.after.renderer)
assert.ok(result.after.rest<=1.1*result.before.rest)
assert.ok(meanCalls(result.after)<=1.1*meanCalls(result.before))
console.log('Matched-pose resting and orbit draw call bounds passed.')
