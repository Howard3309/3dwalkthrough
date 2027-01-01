import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import * as T from 'three';
import {contactUrl,detailSurface,type Zone} from '@/scene/surfaceDetail';
import boxes from '@/data/contact.json';
import survey from '@/data/parking-survey.json';
import layout from '../scripts/blender12/layout.json';
import {shadeGarage} from '@/scene/softwareLight';

import { roomZones, inside } from '@/data/spatial';
import { floorplates, floors, flatIds, hasModel } from '@/data/flats';
import { commonFootprints } from '@/scene/commonModel';
import { surfaces, mapNames } from '@/architecture/materials';

test('Every lit section shares the roof transition with one sample and no shader collisions',()=>{
  const dusk={value:0},keys=new Set<string>();
  for(const id of Object.keys(boxes) as Zone[]){
    const m=new T.MeshStandardMaterial(),tex=new T.Texture();
    detailSurface(m,id,tex,new T.Matrix4(),dusk);
    const shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:T.ShaderLib.standard.vertexShader,
                  fragmentShader:T.ShaderLib.standard.fragmentShader};
    m.onBeforeCompile(shader as never,{} as T.WebGLRenderer);
    const lit=id!=='roof';
    assert.equal(contactUrl(id),'/maps/'+(lit?'light-':'contact-')+(id==='basement-2'?'basement':id)+'.webp');
    assert.equal(shader.fragmentShader.includes('sectionDusk'),lit);
    assert.equal(shader.fragmentShader.match(/texture2D\(coverage/g)?.length,1);
    if(lit){
      assert.equal(shader.uniforms.sectionDusk,dusk);
      assert.equal(shader.uniforms.coverage.value,tex);
      keys.add(m.customProgramCacheKey());
    }
  }
  assert.equal(keys.size,3)
});

for(const id of ['A1','A2','A3','A4','ground','basement','basement-2'] as const){
  test(id+' retains the original contact channel, coverage and encoded light positions',async()=>{
    const original=await sharp('public/maps/contact-'+id+'.webp').extractChannel(0).raw().toBuffer();
    const {data,info}=await sharp('public'+contactUrl(id)).raw().toBuffer({resolveWithObject:true});
    const n=info.width,[x0,z0,size]=boxes[id];
    assert.equal(info.height,n);
    assert.equal(original.length,n*n);
    assert.equal(info.channels,3);
    for(let i=0;i<original.length;i++){
      if(data[3*i]!==original[i])assert.fail('contact changed at '+i);
    }
    const sample=(x:number,z:number,c=1)=>data[3*(Math.floor(n*(z-z0)/size)*n+Math.floor(n*(x-x0)/size))+c];
    if(id==='ground')assert(sample((493-679.5)*layout.scale,(790-295)*layout.scale,2)>200);
    // Probe the active room polygons rather than the square padding of the bake.
    if(id!=='basement' && id!=='basement-2'){
      const common=id==='ground'
      const {x:cx,z:cz}=common?{x:0,z:0}:floorplates[id]
      const polygons=common?commonFootprints.filter(p=>!p.id.startsWith('drive-')):roomZones(id)
      assert.equal(polygons.length,common?27:id==='A3'?12:11)
      for(const p of polygons){
        const xs=p.polygon.map(a=>a[0]),zs=p.polygon.map(a=>a[1])
        let peak=0,minimum=255,points=0
        for(let x=Math.min(...xs)+.07;x<Math.max(...xs);x+=.14)
          for(let z=Math.min(...zs)+.07;z<Math.max(...zs);z+=.14){
            if(!inside([x,z],p.polygon))continue
            const value=sample(x-cx,z-cz)
            peak=Math.max(peak,value);minimum=Math.min(minimum,value);points++
          }
        assert(points>0 && minimum>0 && peak>55,p.id+' lit range '+minimum+'..'+peak)
      }
    }
    if(id==='A1')for(const [x,y] of [[414,42],[776,155],[175.5,761],[584,261],[153,410]]){
      assert(sample((408.5-x)*layout.f.width/791,(453.5-y)*layout.f.depth/873,2)>200);
    }
    if(id==='basement'||id==='basement-2')for(const [x,y,u,v] of [...survey.bays,...survey.lifts,...survey.stairs,survey.ramp]){
      assert(sample((survey.origin[0]-(x+u)/2)*survey.scale,(survey.origin[1]-(y+v)/2)*survey.scale)>100);
    }
  })
}

test('Software map uses depth, keeps the alpha channel and does not light sky pixels',()=>{
  const rgba=new Uint8ClampedArray([50,50,50,120,50,50,50,120,50,50,50,120,50,50,50,120]);
  const frame={data:rgba,width:2,height:2} as ImageData;
  const map={data:new Uint8ClampedArray([0,170,12,255]),width:1,height:1} as ImageData;
  shadeGarage(frame,new Float32Array([0,1,1,1]),new T.Matrix4(),map);
  assert(rgba[0]>rgba[2]&&rgba[2]>50);
  assert.equal(rgba[3],120);
  assert.deepEqual([...rgba.slice(4,8)],[50,50,50,120]);
})

test('All 44 flats share four cutaway light maps and registered plan layers',async()=>{
  const urls=new Set()
  for(const {number} of floors)for(const id of flatIds){
    assert(hasModel(id,number))
    urls.add(contactUrl(id))
  }
  assert.equal(floors.length,11)
  assert.equal(urls.size,4)
  const names=['passage','common','stilt','study3','study4','study5',
    ...flatIds.flatMap(id=>['plan','angle','mini'].map(key=>key+(id==='A1'?'':'-'+id)))]
  for(const name of names){
    const image=sharp('public/maps/section-'+name+'.webp')
    const {channels}=await image.stats()
    assert.equal(channels.length,4,name)
    assert.equal(channels[3].max,255,name)
    assert(channels[0].max>135 && channels[0].max<255,name)
  }
})

test('Shared parking bake only where datums and raw contact fields agree',()=>{
  assert.deepEqual(boxes.basement,boxes['basement-2'])
  assert.equal(contactUrl('basement'),contactUrl('basement-2'))
})

test('The exterior approach wash is independently gated on the existing asphalt',()=>{
  const m=surfaces(mapNames.map(()=>new T.Texture()))
  const shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:T.ShaderLib.standard.vertexShader,
    fragmentShader:T.ShaderLib.standard.fragmentShader}
  m.asphalt.onBeforeCompile(shader as never,{} as T.WebGLRenderer)
  assert.equal(shader.uniforms.stiltWash,m.stiltWash)
  assert.equal(m.stiltWash.value,0)
  assert.match(shader.fragmentShader,/stiltWash>0/)
})
