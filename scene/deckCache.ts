import {TextureLoader} from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js";
import {create} from "zustand";
import type {SpatialModels} from "./spatial";
import type {Level} from "@/lib/viewer";
import {asset} from "@/lib/asset";
import {contactUrl,type Zone} from "./surfaceDetail";

// Residents share one set on all eleven levels. The two ramps must appear
// together, so both basement scenes become available in a single commit.
export const familyFor=(level:Level|null)=>typeof level==="number"?"flats":
 level==="ground"?"common":level==="basement"||level==="basement-2"?"garage":null;
type Family=NonNullable<ReturnType<typeof familyFor>>;
const zones:Record<Family,Zone[]>={flats:["A1","A2","A3","A4"],common:["ground"],garage:["basement","basement-2"]};
type Status=Partial<Record<Family,"loading"|"ready"|"error">>;
export const useDecks=create<{models:SpatialModels,status:Status}>(()=>({models:{} as SpatialModels,status:{}}));
function mark(family:Family,status:Status[Family]){
 useDecks.setState(s=>({status:{...s.status,[family]:status}}))
}
export async function requestDeck(family:Family){
 const status=useDecks.getState().status[family];
 if(status&&status!=="error")return;
 mark(family,'loading');
 try{
  const gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),textures=new TextureLoader();
  const load=async(path:string)=>(await gltf.loadAsync(asset("/"+path+".glb"))).scene;
  // Both parking decks share surveyed UVs and identical contact maps.
  const parkingMap = family==="garage" ? textures.loadAsync(contactUrl("basement")) : undefined;
  const entries=await Promise.all(zones[family].map(async id=>{
    const path=id.toLowerCase()+"-live/";
    const [map,cut,room]=await Promise.all([
      parkingMap ?? textures.loadAsync(contactUrl(id)),
      load(id==="ground"?"common-live/model":id==="basement"?"parking-live/b01":id==="basement-2"?"parking-live/b02":path+"model"),
      id==="A1"||id==="A2"||id==="A4"?load(path+"interior"):undefined]);
    return {id,map,cut,room}
  }));
  const added=Object.fromEntries(entries.map(({id,cut,room})=>[id,family==="flats"?{cut,room:room??cut}:cut]));
  const maps=Object.fromEntries(entries.map(({id,map})=>[id,map]));
  useDecks.setState(s=>({models:{...s.models,...(family==="garage"?{parking:added}:added),maps:{...s.models.maps,...maps}} as SpatialModels,status:{...s.status,[family]:"ready"}}))
 }catch(e){console.warn("Unable to load "+family,e);mark(family,"error")}
}
