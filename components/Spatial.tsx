import { useViewer } from "@/lib/viewer";
import { roomZones, roofZones } from "@/data/spatial";
import { atLevel } from "@/data/flats";
import { PhotoViewer } from "./PhotoViewer";
import { asset } from "@/lib/asset";
import { visibleShots } from "@/lib/navigation";
export function Spatial({ terrace = false }: { terrace?: boolean }) {
  const hover = useViewer((s) => s.hoveredSpace),
    route = useViewer((s) => s.route);
  const zones = terrace ? roofZones : roomZones("id" in route ? route.id : null);
  const { dispatch, hoverSpace } = useViewer.getState();
  return (
    <>
      <div className="spatial-pins terrace-layer" data-ready="true">
        {zones.map((z, i) => (
          <button
            key={z.id}
            id={"spatial-" + z.id}
            className="terrace-pin"
            data-lit={hover === z.id}
            data-compact="true"
            aria-label={"View " + z.title}
            title={z.title}
            onPointerEnter={() => hoverSpace(z.id)}
            onPointerMove={terrace ? e => { if (!e.buttons) hoverSpace(z.id); } : undefined}
            onPointerLeave={() => hoverSpace(null)}
            onFocus={() => hoverSpace(z.id)}
            onBlur={() => hoverSpace(null)}
            onClick={() =>
              dispatch(terrace ? { type: "gallery", index: z.index } : { type: "shot", index: z.index })
            }
          >
            <b>{terrace ? i + 1 : z.index + 1}</b>
            <span>{z.title}</span>
          </button>
        ))}
      </div>
      <aside className="spatial-card frosted">
        <strong>
          {terrace ? "Terrace amenities" : "Flat " + ("id" in route ? route.id : "") + " · Live 3D"}
        </strong>
        <small>{zones.find((z) => z.id === hover)?.title ?? "Orbit freely · Select a space"}</small>
        {!terrace && "id" in route && (
          <div className="spatial-list">
            {atLevel(route.level, route.id).shots.map((s, i) => (
              <button
                key={s.id}
                data-lit={zones.some((z) => z.index === i && z.id === hover)}
                onClick={() => dispatch({ type: "shot", index: i })}
              >
                <b>{i + 1}</b>
                {s.title}
              </button>
            ))}
          </div>
        )}
        <button
          className="spatial-plan"
          onClick={() => dispatch(terrace ? { type: "gallery", index: 1 } : { type: "unfold" })}
        >
          {terrace ? "View 15 photos" : "Furnished plan"}
        </button>
        {!terrace && (
          <>
            {"id" in route && route.id === "A3" && (
              <a
                className="spatial-plan"
                href={asset("/flats/a3/step10-drawing-2048.webp")}
                download="A3-dimensioned-plan.webp"
              >
                Dimensioned plan
              </a>
            )}
            <button className="spatial-plan" onClick={() => dispatch({ type: "back" })}>
              Back to floor
            </button>
          </>
        )}
      </aside>
    </>
  );
}
export function SpatialPhoto() {
  const r = useViewer((s) => s.route);
  return r.step === "shot" && r.spatial ? (
    <PhotoViewer source="spatial" level={r.level} index={r.index} shots={visibleShots(r)} />
  ) : null;
}
