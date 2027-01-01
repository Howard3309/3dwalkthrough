// Assemble unretouched browser captures at their original resolution.
import { chromium } from "playwright-core"
import { readFileSync,writeFileSync } from "node:fs"
import sharp from 'sharp'
import assert from "node:assert/strict"
const dir='qa/step18/'
const before=JSON.parse(readFileSync(dir+'before/metrics.json'))
const after=JSON.parse(readFileSync(dir+'after/metrics.json'))
const metrics={}
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/tmp/chromium',args:['--disable-webgl','--no-sandbox']})
const page=await browser.newPage({offline:true,viewport:{width:2164,height:1048}})
const font=readFileSync("public/manrope.woff2").toString("base64")
try{
 for(const [id,title,profile] of [['A1','Flat A1','2,850 K'],['reception','Reception','3,200 K'],['B01','Basement 01','4,000 K']]){
  for(const mode of ['night','day']){
    const key=id+'-'+mode
    const files=['before','after'].map(tag=>readFileSync(dir+tag+'/'+key+'.webp'))
    for(const field of ['position','rotation','fov','crop','calls','triangles','textures','night'])
      assert.deepEqual(before[key][field],after[key][field],key+' '+field)
    const [b,a]=await Promise.all(files.map(file=>sharp(file).removeAlpha().raw().toBuffer()))
    assert.equal(a.length,1080*960*3)
    assert.equal(a.length,b.length)
    let delta=0,white=0
    for(let i=0;i<a.length;i++){
      delta+=Math.abs(a[i]-b[i])
      if(i%3===0 && Math.min(a[i],a[i+1],a[i+2])>249)white++
    }
    metrics[key]={meanAbsoluteChannelChange:delta/a.length,white,matchedCamera:true,drawCalls:after[key].calls,triangles:after[key].triangles,textures:after[key].textures}
    if(mode==='night')assert(white===0&&delta/a.length>5)
    else assert(delta/a.length<1.5)
    await page.setContent(`<style>
      @font-face{font-family:manrope;src:url(data:font/woff2;base64,${font}) format("woff2")}
      *{box-sizing:border-box} body{margin:0;background:#142422;color:#faf7ef;display:flex;gap:4px;font:600 32px manrope}
      header{display:flex;height:88px;align-items:center;padding:0 32px;justify-content:space-between;background:#142422}
      article+article header{background:#243b35}strong{font-weight:650}span{color:#bed0ca;font-size:25px}
      article+article span{color:#efd1a4}img{display:block;width:1080px;height:960px}
    </style>`+files.map((file,i)=>`<article><header><strong>${title} · ${i?'After':'Before'}</strong><span>${i?'Step 18  /  '+profile:'Step 17  /  '+(mode==='night'?'Night':'Day')}</span></header><img src="data:image/webp;base64,${file.toString('base64')}"></article>`).join(''))
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,im=>im.decode()))})
    await page.screenshot({path:dir+key+'-comparison.png'})
    console.log(key,delta/a.length,white)
  }
 }
 writeFileSync(dir+'comparison.json',JSON.stringify(metrics,null,2)+'\n')
}finally{await browser.close()}
// Assemble the three native-size comparison rows for approval.
for(const mode of ['night','day']){
 const rows=['A1','reception','B01'].map((id,i)=>({
    input:readFileSync(dir+id+'-'+mode+'-comparison.png'),top:i*1052,left:0
 }))
 await sharp({create:{width:2164,height:3152,channels:3,background:'#d7d4cb'}})
  .composite(rows).png().toFile(dir+'Step18-'+(mode==='night'?'Night':'Day')+'.png')
}
