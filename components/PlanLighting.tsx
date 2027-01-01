import { asset } from "@/lib/asset";
import { useViewer } from "@/lib/viewer";
import type { FlatId } from "@/data/flats";

const studies = {
  "site-plan": "stilt", "site-1": "common", "site-2": "common",
  "site-3": "study3", "site-4": "study4", "site-5": "study5",
} as const;
type Layer = (typeof studies)[keyof typeof studies] | "passage" | "angle" | "mini" | "plan";

// The registered layer travels with its parent through pan, zoom and lift.
// A1 keeps the original pilot filenames.
export function PlanLighting({ layer, flat }: { layer: Layer; flat?: FlatId }) {
  const night = useViewer(s => s.night);
  if (!night) return null;
  const id = flat && flat !== "A1" ? layer + "-" + flat : layer;
  return <span aria-hidden="true" className="section-light" data-light={id}
    style={{ backgroundImage: 'url("' + asset("/maps/section-" + id + ".webp") + '")' }} />;
}

export function SiteLighting({ shot }: { shot: string }) {
  const layer = studies[shot as keyof typeof studies];
  return layer ? <PlanLighting layer={layer} /> : null;
}
