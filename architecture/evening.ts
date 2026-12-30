import * as T from "three";
import lights from "@/data/roof-lighting.json";
import {worldRoof} from "@/data/terrace";

// Knots, drop, pitch and fixture positions are those in scripts/evening/terrace.py.
export function eveningLights(){
  const positions:number[]=[],colors:number[]=[],indices:number[]=[];
  const ball=new T.IcosahedronGeometry(1,0), rod=new T.CylinderGeometry(1,1,1,6);
  const world=([e,n,h]:number[])=>{const [x,z]=worldRoof([e,n]);return new T.Vector3(x,.42+h,z)};
  const bronze=[.085,.051,.022],gold=[5,2.5,.62];
  function add(g:T.BufferGeometry,p:T.Vector3,scale:T.Vector3,color:number[],q=new T.Quaternion()){
    const start=positions.length/3, a=g.attributes.position;
    for(let j=0;j<a.count;j++){
      const v=new T.Vector3().fromBufferAttribute(a,j).multiply(scale).applyQuaternion(q).add(p);
      positions.push(v.x,v.y,v.z);colors.push(...color);
    }
    for(let j=0;j<(g.index?.count??a.count);j++)indices.push(start+(g.index?.getX(j)??j));
  }
  function pole(a:T.Vector3,b:T.Vector3,r:number){
    const d=b.clone().sub(a);
    add(rod,a.clone().lerp(b,.5),new T.Vector3(r,d.length(),r),bronze,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  }
  for(const [i,row] of lights.runs.entries()){
    const base=[.152,.914,0,.152,0][i];
    row.forEach(([e,n,h])=>pole(world([e,n,base]),world([e,n,h]),.021));
    for(let k=1;k<row.length;k++){
      const a=world(row[k-1]),b=world(row[k]),count=Math.round(a.distanceTo(b)/.54);
      const pos=(t:number)=>a.clone().lerp(b,t).add(new T.Vector3(0,-1.44*t*(1-t),0));
      for(let j=0;j<count;j++){
        const bulb=pos((j+.5)/count);
        pole(pos(j/count),pos((j+1)/count),.007);
        pole(bulb,bulb.clone().add(new T.Vector3(0,-.066,0)),.012);
        bulb.y-=.085;
        add(ball,bulb,new T.Vector3().setScalar(.043),gold);
      }
    }
  }
  for(const [e,n,h] of lights.lanterns){
    for(const [i,y] of [.44,.252].entries()){
      const r=i?.084:.112;
      add(rod,world([e-i*.31,n,h+y/2]),new T.Vector3(r,y,r),[2.2,.99,.3]);
    }
  }
  for(const [e,n,r] of lights.orbs)add(ball,world([e,n,r*.52]),new T.Vector3().setScalar(r*.84),gold);
  ball.dispose();rod.dispose();
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);
  const result=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false}));
  result.name="Evening fixtures";result.renderOrder=15;
  return result;
}
export function roofFinish(m:T.MeshStandardMaterial,dusk:T.IUniform<number>,wind:T.IUniform<number>){
  const water=m.name.endsWith("Pool")||m.name==="Overflow", gym=m.name==="GymGlass";
  if(water){m.roughness=.17;m.envMapIntensity=1.25}
  if(gym){m.roughness=.16;m.envMapIntensity=.9}
  m.customProgramCacheKey=()=>"deck-"+m.name;
  m.onBeforeCompile=shader=>{
    shader.uniforms.duskAmount=dusk;shader.uniforms.waterTime=wind;
    shader.vertexShader="varying vec3 vDeck;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vDeck=(modelMatrix*vec4(position,1.)).xyz;
    `);
    shader.fragmentShader="varying vec3 vDeck; uniform float duskAmount,waterTime;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`
      #include <emissivemap_fragment>
      vec2 deckPoint=vDeck.xz;
      ${water?`
       float wave=sin(deckPoint.x*5.8+sin(deckPoint.y*2.3)+waterTime)*cos(deckPoint.y*7.3-.85*waterTime);
       normal=normalize(normal+.038*vec3(wave,sin(deckPoint.y*6.7+wave),0.));
       totalEmissiveRadiance+=vec3(.008,.52,.62)*(.88+.12*wave)*duskAmount;
       diffuseColor.rgb*=1.+.085*wave;
      `:`
       float wash=exp(-.09*dot(deckPoint-vec2(-10.,-15.),deckPoint-vec2(-10.,-15.)))
                 +exp(-.06*dot(deckPoint-vec2(13.,-10.),deckPoint-vec2(13.,-10.)))
                 +exp(-.05*dot(deckPoint-vec2(-10.,9.),deckPoint-vec2(-10.,9.)));
       totalEmissiveRadiance+=duskAmount*(${gym?"vec3(.19,.132,.062)":"vec3(.0)"}+diffuseColor.rgb*vec3(.86,.53,.27)*(.16+wash));
      `}
    `);
  };
}
