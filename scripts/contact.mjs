// Bake the actual imported geometry into a height and footprint texture.
// The final grayscale field combines two neighbourhood radii.
import {readFileSync, writeFileSync} from "node:fs"
import * as T from "three"
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js"
import {MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js"
import sharp from "sharp"
const bounds={}
for (const [key,path] of Object.entries({A1:"a1-live/model",A2:"a2-live/model",A3:"a3-live/model",A4:"a4-live/model",ground:"common-live/model",basement:"parking-live/b01","basement-2":"parking-live/b02",roof:"terrace/roof"})){
 const b=Uint8Array.from(readFileSync("public/"+path+".glb"))
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer,"")
 scene.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(scene,true),x=box.min.x-.1,z=box.min.z-.1,w=Math.max(box.max.x-x,box.max.z-z)+.1
 bounds[key]=[x,z,w]
 const n=w>25?1024:768,k=n/w,a=new Uint8Array(n*n)
 scene.traverse(m=>{
   if(!m.isMesh||/Glass|Balustrade/.test(m.material.name))return
   const p=m.geometry.attributes.position,ind=m.geometry.index
   const v=Array.from({length:p.count},(_,i)=>{
      const q=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
      return [(q.x-x)*k,(q.z-z)*k,Math.max(0,Math.min(255,Math.round((q.y+1)*54)))]
   })
   for(let i=0;i<(ind?.count??p.count);i+=3){
     const [u,j,h]=v[ind?.getX(i)??i], [r,s,l]=v[ind?.getX(i+1)??i+1], [t,d,o]=v[ind?.getX(i+2)??i+2]
     const det=(s-d)*(u-t)+(t-r)*(j-d)
     if(Math.abs(det)<.001)continue
     const X=Math.ceil(Math.max(u,r,t)),Y=Math.ceil(Math.max(j,s,d)),x0=Math.floor(Math.min(u,r,t))
     for(let y=Math.floor(Math.min(j,s,d));y<=Y;y++)for(let c=x0;c<=X;c++){
       const f=((s-d)*(c+.5-t)+(t-r)*(y+.5-d))/det,g=((d-j)*(c+.5-t)+(u-t)*(y+.5-d))/det
       if(f<0||g<0||f+g>1)continue
       a[y*n+c]=Math.max(a[y*n+c],h*f+l*g+o*(1-f-g))
     }
   }
 })
 const im=sharp(a,{raw:{width:n,height:n,channels:1}})
 const blur=async sigma=>im.clone().blur(sigma).greyscale().raw().toBuffer()
 const [near,far]=await Promise.all([blur(.065*k),blur(.26*k)])
 const rgb=Buffer.alloc(a.length*3)
 for(let i=0;i<a.length;i++){
    const v=255-Math.min(107,Math.max(0,near[i]-a[i])*4+Math.max(0,far[i]-a[i])*1.8)
    rgb[3*i]=rgb[3*i+1]=rgb[3*i+2]=v
 }
 await sharp(rgb,{raw:{width:n,height:n,channels:3}}).webp({quality:91}).toFile("public/maps/contact-"+key+".webp")
 console.log(key,x,z,w)
}
writeFileSync('data/contact.json',JSON.stringify(bounds,null,2)+'\n')
