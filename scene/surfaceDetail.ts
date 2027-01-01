import * as T from "three";
import {hasBake,bouncedLight,lightFamily} from "./sectionLight";
import boxes from "@/data/contact.json";
import {asset} from "@/lib/asset";
export type Zone=keyof typeof boxes;
export type ContactMaps=Partial<Record<Zone,T.Texture>>;
export const contactUrl=(id:Zone)=>asset("/maps/"+(hasBake(id) ? "light-" : "contact-")+(id==="basement-2"?"basement":id)+".webp");

// Quantised scenes share a colour atlas. Work in local metres so veins,
// contact bakes and brushed highlights travel with the lifted floor.
export function detailSurface(m:T.MeshStandardMaterial,id:Zone,texture?:T.Texture,local=new T.Matrix4(),dusk?:T.IUniform<number>){
 if(m.name.endsWith("Glass")||m.name==="Balustrades"){
   m.roughness=.165;m.metalness=.09;m.envMapIntensity=.93;return;
 }
 if(!texture)return;
 const lit=hasBake(id) && !!dusk;
 const roof=id==="roof",car=id.startsWith("basement");
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+"-local-finish-"+(car?"garage":roof?"deck":"stone")+(lit?"-lighting-"+lightFamily(id):"");
 m.onBeforeCompile=function(shader,renderer){
   prior.call(this,shader,renderer);
   shader.uniforms.aoLocal={value:local};
   shader.uniforms.coverage={value:texture};
   shader.uniforms.footprintBox={value:new T.Vector3().fromArray(boxes[id])};
   shader.vertexShader="varying vec3 vInterior; uniform mat4 aoLocal;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
     #include <begin_vertex>
     vInterior=(aoLocal*vec4(position,1.)).xyz;
   `);
   shader.fragmentShader="varying vec3 vInterior; uniform vec3 footprintBox; uniform sampler2D coverage;\n"+shader.fragmentShader.replace("#include <normal_fragment_maps>",`
     #include <normal_fragment_maps>
     vec2 loc=vInterior.xz;
     vec2 contactUv=(loc-footprintBox.xy)/footprintBox.z;
     vec3 lightMap18=texture2D(coverage,vec2(contactUv.x,1.-contactUv.y)).rgb;
     float ambient=lightMap18.r;
     vec2 surface=loc+vInterior.yy*vec2(.65,.83);
     vec3 rgbBefore=diffuseColor.rgb;
     float upFace=smoothstep(.8,.99,abs((vec4(normalize(normal),0.)*viewMatrix).y));
     float fine=fract(sin(dot(floor(surface*175.),vec2(.071,.146)))*1557.);
     diffuseColor.rgb*=mix(.97,1.03,fine)*mix(1.,ambient,.8*upFace);
     ${car?`
       float body=smoothstep(.25,.65,vInterior.y);
       roughnessFactor=mix(.73,.31,body);
       metalnessFactor+=body*.15;
     `:`
       float warmWood=smoothstep(.045,.17,rgbBefore.r-rgbBefore.b)*smoothstep(.02,.1,rgbBefore.r-rgbBefore.g);
       float pale=smoothstep(.23,.72,rgbBefore.b);
       float polished=upFace*(1.-warmWood)*(1.-smoothstep(.32,.53,vInterior.y));
       float curl=sin(surface.y*4.3+sin(surface.x*2.6))*.21;
       float grain=sin(surface.x*104.+sin(surface.y*5.2)+curl*11.);
       float vein=abs(sin(surface.x*3.6+surface.y*1.97+curl*5.+sin(surface.x*9.)*.21));
       float gap=1.-smoothstep(.0,.02+fwidth(surface.x),fract(surface.x*5.7));
       diffuseColor.rgb*=1.+.045*grain*warmWood-.085*gap*warmWood;
       diffuseColor.rgb*=1.-.12*(1.-smoothstep(.0,.14,vein))*polished;
       float brass=smoothstep(.17,.32,rgbBefore.r-rgbBefore.b)*smoothstep(.14,.31,rgbBefore.g)*(1.-upFace);
       metalnessFactor=max(metalnessFactor,brass*.44);
       roughnessFactor=mix(mix(.6,.42,warmWood),.29,polished);
       roughnessFactor=mix(roughnessFactor,.32,brass);
       if(vInterior.y>.35 && pale>.3)roughnessFactor=mix(.79,.25,pale);
     `}
   `);
   if (lit) {
     shader.uniforms.sectionDusk=dusk;
     shader.fragmentShader="uniform float sectionDusk;\n"+shader.fragmentShader
       .replace("#include <emissivemap_fragment>",bouncedLight(id));
   }
 };
}
