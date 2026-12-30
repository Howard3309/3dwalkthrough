import { offlineGallery, photoSize, planSize, sources, variant } from "@/lib/images";
import { useState } from "react";

export function ResponsiveImage({
  src,
  alt,
  plan = false,
  zoom = 1, onError,
}: {
  src: string;
  alt: string;
  plan?: boolean;
  zoom?: number; onError?:()=>void;
}) {
  const [loaded, set] = useState(false);
  const sizes = zoom > 1 ? "2048px" : plan ? planSize : photoSize;
  return (
    <picture
      className="adaptive-image"
      style={{ backgroundImage: loaded || src.includes("step10-") ? undefined : 'url("' + variant(src, 24) + '")' }}
    >
      {!offlineGallery&&!src.includes("step10-") && <source type="image/avif" sizes={sizes} srcSet={sources(src, "avif")} />}
      <img
        alt={alt}
        loading="eager"
        decoding={plan ? "sync" : "async"}
        fetchPriority="high"
        sizes={sizes}
        srcSet={sources(src, "webp")}
        src={variant(src, 1280)}
        onError={onError}
        onLoad={() => set(true)}
        data-loaded={loaded}
      />
    </picture>
  );
}
