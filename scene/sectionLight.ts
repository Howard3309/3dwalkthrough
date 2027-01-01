import type { Zone } from "./surfaceDetail";

// The dusk uniform is shared with the rooftop. RGB weights in linear space
// are white-balanced for this scene's cool night fill, before tone mapping.
export const hasBake = (id: Zone) => id !== "roof";
export const lightFamily = (id: Zone) => id.startsWith("A") ? "flat" :
  id.startsWith("basement") ? "parking" : id;

export function bouncedLight(id: Zone) {
  // Keep the strongest narrow emission confined
  // to the existing desk face, avoiding a duplicate on the counter or floor.
  const common = `
    vec3 lampTint = vec3(1., .645, .36);
    float falloff = 1. - .64*smoothstep(1.45,1.71,vInterior.y)*upFace;
    vec3 bounce = (diffuseColor.rgb + .065 * ambient) * lightMap18.g * .91 * falloff;
    float band = 1. - smoothstep(.014,.052,abs(vInterior.y-.958));
    float strip = smoothstep(.35,.95,lightMap18.b);
    float accent = lightMap18.b * (.075 + .92*band*(1.-upFace)*strip);
  `;
  const flat = `
    vec3 lampTint = vec3(1., .546, .249);
    float falloff = 1. - .7*smoothstep(1.1,1.34,vInterior.y)*upFace;
    vec3 bounce = (diffuseColor.rgb + .022*ambient) * lightMap18.g * .85 * falloff;
    float lamp = smoothstep(.47,.54,vInterior.y) * (1.-smoothstep(.71,.77,vInterior.y));
    float accent = lightMap18.b * (.042 + 1.05*lamp);
  `;
  const basement = `
    vec3 lampTint = vec3(1., .852, .696);
    vec3 bounce = (diffuseColor.rgb + .025*ambient) * lightMap18.g * .82;
    float accent = .46*lightMap18.b;
  `;
  return `
    #include <emissivemap_fragment>
    ${lightFamily(id) === "flat" ? flat : id === "ground" ? common : basement}
    totalEmissiveRadiance += lampTint * (bounce + accent) * mix(.008,1.,sectionDusk);
  `;
}
