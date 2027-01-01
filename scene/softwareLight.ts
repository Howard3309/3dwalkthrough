import type { Matrix4 } from "three";
import { contactUrl } from "./surfaceDetail";
import boxes from "@/data/contact.json";

// Decode on the first night visit only. Dispose the reference with the
// canvas and reuse the typed array for both surveyed parking decks.
export function garageIrradiance(draw: () => void) {
  let source: HTMLImageElement | undefined, pixels: ImageData | undefined;
  return {
    get() {
      if (!source) {
        source = new Image();
        source.onload = () => {
          if (!source) return;
          const c = document.createElement("canvas");
          c.width = source.naturalWidth;
          c.height = source.naturalHeight;
          const ctx = c.getContext("2d")!;
          ctx.drawImage(source, 0, 0);
          pixels = ctx.getImageData(0, 0, c.width, c.height);
          draw();
        };
        source.src = contactUrl("basement");
      }
      return pixels;
    },
    dispose() {
      if (source) source.onload = null;
      source = undefined;
      pixels = undefined;
    }
  };
}

// Unproject only visible fragments. Depth already contains the hover lift,
// so the light does not slide on a raised car, ramp or staircase.
export function shadeGarage(frame: ImageData, depth: Float32Array, projection: Matrix4, map: ImageData) {
  const e = projection.clone().invert().elements;
  const [x0,z0,size] = boxes.basement;
  const {width:w, height:h, data:rgb} = frame;
  const k = map.width/size, texels = map.data;
  for (let j=0; j<h; j++) {
    const y=1-2*j/h;
    for (let i=0; i<w; i++) {
      const a=j*w+i, z=depth[a];
      if (z >= 1) continue;
      const x=2*i/w-1;
      const q=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);
      const u=Math.floor(((e[0]*x+e[4]*y+e[8]*z+e[12])*q-x0)*k);
      const v=Math.floor(((e[2]*x+e[6]*y+e[10]*z+e[14])*q-z0)*k);
      if (u<0 || v<0 || u>=map.width || v>=map.height) continue;
      const t=4*(v*map.width+u);
      const g=texels[t+1]/255, b=texels[t+2]/255;
      // The base canvas is shaded at 72% in display space. Respect its
      // face shading, alpha, hover dimming and the colour of vehicle paint.
      const m=1+.56*g;
      rgb[4*a]=rgb[4*a]*m+88*b;
      rgb[4*a+1]=rgb[4*a+1]*(m-.063*g)+79*b;
      rgb[4*a+2]=rgb[4*a+2]*(m-.15*g)+65*b;
    }
  }
}
