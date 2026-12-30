import type { Pose } from "./viewpoints";
import { reduced } from "@/lib/motion";

export function blendPose(from:Pose, to:Pose, k:number): Pose {
 const mix=(a:number,b:number)=>a+(b-a)*k;
 const arc=to.a-from.a;
 return {a:from.a+k*Math.atan2(Math.sin(arc),Math.cos(arc)),
 p:mix(from.p,to.p), r:mix(from.r,to.r), y:mix(from.y,to.y),
 x:mix(from.x??0,to.x??0),z:mix(from.z??0,to.z??0)};
}
export function progress({start,ms}:{start:number;ms:number}) {
 const x=reduced()?1:Math.max(0,Math.min(1,(performance.now()-start)/ms));
 return x*x*(3-2*x);
}
