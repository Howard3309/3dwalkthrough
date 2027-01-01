import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const [tag='final',url=pathToFileURL(resolve('preview/Serilingampally.html')).href]=process.argv.slice(2)
const dir='qa/step18/release/'+tag
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1000,height:700},reducedMotion:'reduce',offline:url.startsWith('file:')})
page.setDefaultTimeout(300000)
const errors=[],info={errors,version:browser.version()}
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,1600));console.error(m.text().slice(0,1600))}})
if(url.startsWith('file:'))page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
const save=()=>writeFileSync(dir+'/metrics.json',JSON.stringify(info,null,2))
async function wait(){
 await page.waitForFunction(()=>window.tower&&!tower.moving&&document.querySelector('main[data-ready=true]')&&!document.querySelector('[data-model-loading]'))
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
}
async function night(n){
 await page.evaluate(v=>tower.store.getState().setNight(v),n)
 await page.waitForFunction(v=>v?tower.scene.environmentIntensity<.041:tower.scene.environmentIntensity>.349,n)
 await wait()
}
const dispatch=e=>page.evaluate(v=>tower.store.getState().dispatch(v),e)
async function snap(id,state){
 const key=id+'-'+state
 const {image,...meta}=await page.evaluate(id=>{
   const {scene,camera,gl,store}=window.tower
   const view=camera.clone(),centre=camera.position.clone()
   let w,d,h
   if(id.startsWith('A')){
      centre.copy(scene.getObjectByName(id+' authored cutaway').position);w=15.34;d=id==='A3'?18.63:17.3;h=1.4
   }else if(id==='Ground'){
      centre.set(0,.305,.7);w=30.4;d=43.2;h=2
   }else if(id==='reception'){
      centre.set((493-648.5)*8/261.5,.3048,(790-278)*8/261.5);w=6.42;d=4.35;h=1.42
   }else {
      centre.set(0,0,.75);w=39.4;d=55.2;h=1.9
   }
   view.updateMatrixWorld(true)
   const px=[],py=[]
   for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])for(const y of [0,h]){
     const v=centre.clone();v.x+=x;v.y+=y;v.z+=z;v.project(view)
     px.push((1+v.x)*innerWidth*.5);py.push((1-v.y)*innerHeight*.5)
   }
   const width=1080,height=960
   const scale=Math.max((Math.max(...px)-Math.min(...px))/width,(Math.max(...py)-Math.min(...py))/height)*(id==='reception'?1.24:1.055)
   const u=(Math.max(...px)+Math.min(...px))/2-width*scale/2,v=(Math.max(...py)+Math.min(...py))/2-height*scale/2
   const stats={calls:gl.info.render.calls,triangles:gl.info.render.triangles,textures:gl.info.memory.textures,position:view.position.toArray(),rotation:view.quaternion.toArray(),fov:view.fov,crop:[u,v,scale],night:store.getState().night}
   // Crop clip space without changing site camera, off-axis framing or lens.
   const dx=width*scale,dy=height*scale
   view.projectionMatrix.premultiply(view.projectionMatrix.clone().set(
     innerWidth/dx,0,0,(innerWidth-2*u)/dx-1,
     0,innerHeight/dy,0,1-(innerHeight-2*v)/dy,
     0,0,1,0, 0,0,0,1))
   view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
   return {...stats,image:tower.capture(view,width,height)}
 },id)
 writeFileSync(dir+'/'+key+'.webp',Buffer.from(image,'base64'))
 info[key]=meta;save()
 console.log(key,meta.calls,meta.triangles,meta.crop)
}
try{
 await page.goto(url+'?level=7&quality=low&inspect=1',{waitUntil:'domcontentloaded'})
 await wait()
 await page.waitForFunction(()=>tower.scene.getObjectByName("A1 authored cutaway")?.visible)
 await night(true)
 await page.screenshot({path:dir+'/floor-night.jpg',quality:94})
 for(const id of ['A2','A3','A4','A1','Ground','B02','B01']){
   const flat=id.startsWith('A')
   const expected=flat?id+(id==='A3'?' overview':' interior'):id==='Ground'?'Common areas · Blender':'Basement '+id.slice(1)+' · Blender'
   await dispatch(flat?{type:'flat',id}:{type:'level',level:id==='Ground'?'ground':id==='B01'?'basement':'basement-2'})
   await page.waitForFunction(n=>tower.scene.getObjectByName(n)?.visible,expected)
   await wait()
   const first=await page.evaluate(()=>tower.store.getState().night)
   for(const n of [first,!first]){
     if(n!==first)await night(n)
     await snap(id,n?'night':'day')
     if(id==='Ground')await snap('reception',n?'night':'day')
   }
   if(flat){await dispatch({type:'back'});await wait()}
 }
 assert.deepEqual(errors,[])
 console.log('PASS release captures')
}finally{save();await browser.close()}
