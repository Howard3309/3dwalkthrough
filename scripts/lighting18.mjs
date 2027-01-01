// Step 18. Irradiance in the same local metres and texels as scripts/contact.mjs.
// R retains contact, G carries diffuse bounce, B carries small bright sources.
// All eleven levels share this bake. No geometry or frame-time baking.
import {readFileSync} from 'node:fs'
import sharp from 'sharp'
import {homeLights} from './lighting18-layouts.mjs'
import {shared} from './lighting18-common.mjs'
const read = p=>JSON.parse(readFileSync(p,'utf8'))
const boxes=read('data/contact.json'), survey=read('data/parking-survey.json')
const layout=read('scripts/blender12/layout.json')
const {f,scale,origin,zones}=layout
const home=[408.5,453.5,f.width/791,f.depth/873]
const stilt=[...origin,scale,scale]
const parking=[...survey.origin,survey.scale,survey.scale]
const [tl,,br]=zones.find(z=>z.id==='reception').polygon
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function field([ox,oy,sx,sy]){
  const emitters=[]
  function wash(x,y,u,v,r,flux,peak=0){
    emitters.push([Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v),r,flux,peak])
  }
  const spot=(x,y,r,flux,p=0)=>wash(x,y,x,y,r,flux,p)
  function perimeter(x,y,u,v,r,p,inset=12){
    for(const a of [x,u])wash(a,y+inset,a,v-inset,r,p)
    for(const b of [y,v])wash(x+inset,b,u-inset,b,r,p)
  }
  function raster([x0,z0,width],n,base){
    const bounce=new Float32Array(n*n),core=new Float32Array(n*n)
    const k=n/width, px=x=>(sx*(ox-x)-x0)*k-.5, py=y=>(sy*(oy-y)-z0)*k-.5
    for(const [x,y,X,Y,radius,flux,peak] of emitters){
      const x1=px(X),x2=px(x),y1=py(Y),y2=py(y),r=radius*k
      const left=Math.max(0,Math.floor(x1-3.3*r)),top=Math.max(0,Math.floor(y1-3.3*r))
      for(let j=top;j<=Math.min(n-1,y2+3.3*r);j++){
        const dy=j-clamp(j,y1,y2)
        for(let i=left;i<=Math.min(n-1,x2+3.3*r);i++){
          const dx=i-clamp(i,x1,x2),a=Math.exp(-.5*(dx*dx+dy*dy)/(r*r)),index=j*n+i
          bounce[index]+=a*flux
          core[index]=Math.max(core[index],a*peak)
        }
      }
    }
    const rgb=Buffer.alloc(n*n*3)
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const a=j*n+i,x=ox-((i+.5)/k+x0)/sx,y=oy-((j+.5)/k+z0)/sy
      const [fill,weight]=base(x,y)
      rgb[a*3+1]=Math.round(255*weight*(1-Math.exp(-fill-bounce[a])))
      rgb[a*3+2]=Math.round(255*weight*core[a])
    }
    return rgb
  }
  return {wash,spot,perimeter,raster}
}
function residential(){
  const {wash,spot,perimeter,raster}=field(home)
  // A1 model crop, bedside and sofa lamps and light grazing the walls.
  for(const [x,y] of [[414,42],[414,166],[776,45],[776,155],[175.5,761],[298.5,761],
                      [153,410],[347,410],[584,261],[775,261]]){
    spot(x,y,.60,.59);spot(x,y,.21,.47);spot(x,y,.114,.15,1)
  }
  for(const bounds of [[230,31,428,233],[606,31,788,227],[132,552,356,775],
                       [132,246,370,425],[572,247,788,425],[373,430,551,646]]){
    perimeter(...bounds,.29,.17)
  }
  for(const [x,y] of [[289,105],[348,148],[657,108],[714,160],[242,643],[180,594],
      [264,337],[192,330],[672,333],[763,335],[460,304],[471,198],[451,559],[454,489],
      [703,567],[593,567],[309,489],[184,186],[680,739],[721,471]]){
    spot(x,y,.85,.34);spot(x,y,.35,.19)
  }
  for(const [x,y,X,Y] of [[246,51,246,134],[147,249,348,249],[600,419,767,419],
      [345,585,345,738],[767,525,767,628],[621,622,756,622],[582,518,626,518],
      [638,444,638,496],[272,472,342,472],[147,210,211,210]]){
    wash(x,y,X,Y,.43,.33);wash(x,y,X,Y,.09,.14)
  }
  for(const y of [451,474,495])spot(647,y,.105,.49,.79)
  for(const [x,y,u,v] of [[144,121,181,75],[487,100,468,67],[525,148,553,91],
                          [219,451,175,490],[776,680,757,739]]){
    spot(u,v,.66,.45);spot(x,y,.44,.40);wash(x-10,y,x+10,y,.09,.20,.27)
  }
  for(const [x,y] of [[68,190],[59,287],[71,400],[69,652],[199,844],[452,711],[455,845],[628,834],[764,858]]){
    spot(x,y,.71,.25)
  }
  return raster(boxes.A1,768,(x,y)=>[(x>=120&&y<657)||(x>=120&&x<365&&y<784)||(x>614&&y<784) ? .115 : .055,1])
}
function apartment(id){
  const {wash,spot,perimeter,raster}=field([0,0,1,1])
  const points=homeLights[id]
  for(const [x,y] of points.lamps){
    spot(x,y,.60,.59);spot(x,y,.21,.47);spot(x,y,.114,.15,1)
  }
  for(const bounds of points.coves)perimeter(...bounds,.29,.17,.23)
  for(const [x,y] of points.pools){spot(x,y,.85,.34);spot(x,y,.35,.19)}
  for(const line of points.strips){wash(...line,.43,.33);wash(...line,.09,.14)}
  for(const [x,y] of points.puja)spot(x,y,.105,.49,.79)
  for(const [x,y,u,v] of points.baths){
    spot(u,v,.66,.45);spot(x,y,.44,.40);wash(x-.19,y,x+.19,y,.09,.20,.27)
  }
  for(const [x,y] of points.outside)spot(x,y,.71,.25)
  return raster(boxes[id],768,(x,y)=>{
    const outside=id==='A2' ? x< -5.55||y< -6.46||(x>-.83&&y>6.1&&x<3.93) :
                  id==='A3' ? x>5.56||y< -7.11||(x> -3.13&&y>6.96) :
                  x>5.56||y>6.34||(x> -3.13&&x<.52&&y>4.85)
    return [outside?.055:.115,1]
  })
}
function reception(){
  const {wash,spot,raster}=field(stilt)
  // The backlit wall, fluted return and the authored 26 mm strip in the desk.
  wash(743,224,743,325,.63,.54);wash(743,225,743,324,.135,.50,.39)
  wash(660,340,739,340,.41,.34);wash(678,263,678,336,.58,.53)
  wash(679.5,261,679.5,337,.071,.34,1)
  wash(557,215,714,215,.42,.32)
  for(const [x,y] of [[560,245],[598,250],[633,299],[581,310],[696,242],[714,313]]){
    spot(x,y,.78,.37);spot(x,y,.31,.25)
  }
  return raster(boxes.ground,1024,(x,y)=>[.17,clamp(Math.min(x-tl[0],y-tl[1],br[0]-x,br[1]-y)/6,0,1)])
}
function common(){
  const fields=field(stilt)
  shared(fields,layout,survey.ground)
  const bounds=boxes.ground
  const light=fields.raster(bounds,1024,(x,y)=>{
    const lawn=y>=597&&y<=983&&(x<440||x>=619)
    return [lawn?.066:x>752&&y<597?.13:.17,1]
  })
  // Preserve the approved desk and wall wash. Only feather the perimeter
  // where the light meets the adjacent lobby.
  const approved=reception()
  for(let i=0;i<light.length/3;i++){
    const x=origin[0]-(bounds[0]+((i%1024)+.5)*bounds[2]/1024)/scale
    const y=origin[1]-(bounds[1]+(Math.floor(i/1024)+.5)*bounds[2]/1024)/scale
    const k=clamp(Math.min(x-tl[0],y-tl[1],br[0]-x,br[1]-y)/6,0,1)
    if(k>0)for(const c of [1,2])light[i*3+c]=Math.round(approved[i*3+c]+light[i*3+c]*(1-k))
  }
  return light
}
function garage(){
  const {wash,spot,raster}=field(parking)
  function run(x,y,X,Y){
    wash(x,y,X,Y,1.74,.26)
    const count=Math.round(Math.hypot(X-x,Y-y)*survey.scale/4.6)
    for(let i=0;i<count;i++){
      const a=(i+.19)/count,b=(i+.81)/count
      wash(x+(X-x)*a,y+(Y-y)*a,x+(X-x)*b,y+(Y-y)*b,.72,.20)
    }
  }
  for(const line of [[194,187,194,650],[366,411,366,649],[213,454,336,454],[92,631,337,631],
                     [219,193,429,193],[415,205,415,408],[358,217,358,392]])run(...line)
  for(const [x,y,u,v] of survey.bays)wash(x+9,(v+y)/2,u-9,(v+y)/2,1.27,.30)
  for(const [x,y,u,v] of [...survey.lifts,...survey.stairs])wash(x+4,y+4,u-4,v-4,1.02,.49)
  for(const [x,y,u,v] of survey.core.doors)wash(x,y,u,v,.34,.48,.58)
  for(const [x,y,u] of survey.core.flights)wash(x,y,u,y,.23,.21,.33)
  const [[x,y,u,v]]=survey.core.rampClear
  for(const a of [x+1,u-1])for(let b=y+4;b<v;b+=24)spot(a,b,.34,.41,.68)
  return raster(boxes.basement,1024,()=>[.37,1])
}
// The approved parking survey, UVs and contact maps match on both levels.
if(!readFileSync('public/maps/contact-basement.webp').equals(readFileSync('public/maps/contact-basement-2.webp'))||
   JSON.stringify(boxes.basement)!==JSON.stringify(boxes['basement-2'])) throw Error('Split the basement light maps for this survey')
for (const [id,make] of Object.entries({A1:residential,A2:apartment,A3:apartment,A4:apartment,
                                      ground:common,basement:garage})){
  const {data,info}=await sharp('public/maps/contact-'+id+'.webp').raw().toBuffer({resolveWithObject:true})
  const rgb=make(id)
  if(info.width*info.height*3!==rgb.length)throw Error('Contact bake resolution changed')
  for(let i=0;i<rgb.length/3;i++)rgb[3*i]=data[info.channels*i]
  const encoded=await sharp(rgb,{raw:{width:info.width,height:info.height,channels:3}})
    .webp({lossless:true,effort:4}).toFile('public/maps/light-'+id+'.webp')
  console.log(id,info.width,encoded.size)
}

// Project the same light into the original photos. Preserve the photograph,
// transparent cut-outs and input targets. Work at half resolution for soft light.
const cache=new Map()
async function register(id,name,width,height,project) {
  const [x0,z0,size]=boxes[id]
  if(!cache.has(id))cache.set(id,await sharp('public/maps/light-'+id+'.webp').removeAlpha().raw().toBuffer({resolveWithObject:true}))
  const {data,info}=cache.get(id)
  const layer=Buffer.alloc(width*height*4)
  for(let row=0;row<height;row++)for(let col=0;col<width;col++){
    const uv=project((col+.5)/width,(row+.5)/height)
    if(!uv)continue
    const [u,v]=uv
    const pixel=(row*width+col)*4
    let opacity=clamp(Math.min(u,v,1-u,1-v)*80,0,1)
    if(id==='ground'){
      const x=u*986, y=60+v*1410
      const threshold=x>545||x>280&&x<422?63:108
      const inset=Math.min(x-7.3,979-x,y-threshold,1467.7-y)
      opacity=clamp(inset/9,0,1)
      if(inset<=0){
        // The two close-cropped studies have no driveway in frame.
        if(!['stilt','study5','common'].includes(name)||inset< -172)continue
        const along=x<7.3||x>979?y-790:x-493
        const fall=clamp(1+inset/172,0,1)
        const pool=clamp(1-Math.abs(along-186*Math.round(along/186))/89,0,1)
        const gate=clamp(1-Math.hypot(x-351,y-68)/140,0,1)
        layer.set([133+43*pool+45*gate,119+23*pool+37*gate,100+13*pool+21*gate,Math.round(205*fall)],pixel)
        continue
      }
    }
    if(!opacity)continue
    const x=id==='ground'?(origin[0]-u*986)*scale:(.5-u)*f.width
    const z=id==='ground'?(origin[1]-v*1410-60)*scale:(.5-v)*(homeLights[id]?.depth??f.depth)
    const i=Math.floor((x-x0)*info.width/size),j=Math.floor((z-z0)*info.height/size)
    if(i<0||i>=info.width||j<0||j>=info.height)continue
    const idx=(j*info.width+i)*3,pix=pixel
    const g=data[idx+1]/255,b=data[idx+2]/255
    if(!g)continue
    const mul=id==='ground'?.79:1
    layer[pix]=clamp(79+mul*(133*g+89*b),0,228)
    layer[pix+1]=clamp(77+mul*(84*g+69*b),0,198)
    layer[pix+2]=clamp(85+mul*(29*g+50*b),0,154)
    layer[pix+3]=Math.round(255*opacity)
  }
  await sharp(layer,{raw:{width,height,channels:4}}).webp({lossless:true,effort:5}).toFile('public/maps/section-'+name+'.webp')
}
// Back/front corners from scene/angled.ts. Each plan has a different crop.
// A3 uses the interior PDF plan rather than the old portrait sheet.
const edges={A1:[153,1196,103,1269,98,1079],A2:[140,1260,94,1318,71,1112],
             A3:[180,1222,143,1308,56,1108],A4:[162,1203,109,1295,67,1079]}
for(const [id,[left,right,L,R,top,bottom]] of Object.entries(edges)){
  const suffix=id==='A1'?'':'-'+id
  const [x0,y0,w,h]=homeLights[id]?.paper??[64,361,1240,1370]
  const [W,H]=id==='A3'?[1145,1374]:[1365,2048]
  await register(id,'angle'+suffix,701,561,(a,b)=>{
    const v=(1122*b-top)/(bottom-top)
    return [(1402*a-left-(L-left)*v)/(right-left+(R-L-right+left)*v),v]
  })
  await register(id,'mini'+suffix,626,Math.round(626*(homeLights[id]?.depth??f.depth)/f.width),(x,y)=>[x,y])
  await register(id,'plan'+suffix,id==='A1'?684:Math.ceil(W/2),id==='A1'?1026:Math.ceil(H/2),(x,y)=>[(W*x-x0)/w,(H*y-y0)/h])
}
// Ground images use three different overhead crops and two oblique projections.
// Solve the local basis of each oblique image from the stilt corner returns.
function oblique(x0,y0,dx,dy,ux,uy){
  return (x,y)=>{
    x-=x0;y-=y0
    const det=dx*uy-dy*ux
    return [(x*uy-y*ux)/det,(dx*y-dy*x)/det]
  }
}
await register('ground','stilt',810,1215,(x,y)=>[(1620*x-317)/986,(2430*y-560)/1410])
const study=oblique(545/1200,694/874,-312/1200,-224/874,449/1200,-315/874)
await register('ground','common',1200,874,study)
await register('ground','study3',640,895,(x,y)=>[(394*x-22)/346,(550*y-26)/497])
await register('ground','study4',960,731,oblique(144/440,307/336,-135/440,-127/336,269/440,-142/336))
await register('ground','study5',640,960,(x,y)=>[(367*x-70)/228,(550*y-124)/325])

// Only light the non-transparent pixels of the registered residential core.
const typical=read('data/typical-layout.json')
const [,,W,H]=typical.bounds
const width=688,height=959
const alpha=await sharp('public/flats/typical/passage.webp').resize(width,height,{fit:'fill'}).extractChannel('alpha').raw().toBuffer()
const passage=Buffer.alloc(width*height*4)
for(let i=0;i<alpha.length;i++){
  if(!alpha[i])continue
  const x=((i%width+.5)/width-.5)*W*3.048/93.6
  const z=(566.06+355.52/2-(Math.floor(i/width)+.5)*H/height)*3.048/93.6
  const pool=clamp(1-Math.hypot(x,z-Math.round(z/3)*3)/1.95,0,1)
  const power=.18+.47*pool+.25*clamp((Math.abs(x)-1.18)/.34,0,1)
  passage.set([79+133*power,77+84*power,85+29*power,alpha[i]],4*i)
}
await sharp(passage,{raw:{width,height,channels:4}}).webp({lossless:true}).toFile('public/maps/section-passage.webp')
