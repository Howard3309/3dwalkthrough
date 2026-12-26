import { useState } from "react";
import { terraceSpots, terraceViews } from "@/data/terrace";
import { asset } from "@/lib/asset";
import { useViewer } from "@/lib/viewer";

export function Terrace() {
  const mode = useViewer((s) => (s.night ? "night" : "day"));
  return <Deck key={mode} mode={mode} />;
}
function Deck({ mode }: { mode: string }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, retry] = useState(0);
  const [over, light] = useState(0);
  const open = (index: number) => useViewer.getState().dispatch({ type: "gallery", index });
  return (
    <>
      {status !== "ready" && (
        <div className="terrace-status frosted" role="status">
          {status === "failed" ? (
            <button
              onClick={() => {
                setStatus("loading");
                retry(attempt + 1);
              }}
            >
              Terrace unavailable · Retry
            </button>
          ) : (
            "Loading terrace…"
          )}
        </div>
      )}
      <div className="terrace-layer" data-ready={status === "ready"}>
        <div id="terrace-projection" className="terrace-map">
          <img
            key={attempt}
            src={asset("/terrace/" + mode + "/cutout.webp")}
            alt={terraceViews[0].alt}
            draggable={false}
            onLoad={() => {
              setStatus("ready");
              useViewer.getState().artLoaded();
            }}
            onError={() => setStatus("failed")}
          />
          <svg viewBox="0 0 1597 2048" aria-hidden="true">
            {terraceSpots.map((s) => (
              <polygon
                key={s.index}
                points={s.polygon}
                data-lit={over === s.index}
                onClick={() => open(s.index)}
                onPointerDown={() => light(0)}
                onPointerMove={(e) => {
                  if (!e.buttons) light(s.index);
                }}
                onPointerLeave={() => light(0)}
              />
            ))}
          </svg>
        </div>
        {terraceSpots.map((s) => (
          <button
            key={s.index}
            className="terrace-pin"
            id={"terrace-" + s.index}
            data-lit={over === s.index}
            aria-label={"View " + terraceViews[s.index].title}
            title={terraceViews[s.index].title}
            onPointerMove={(e) => {
              if (!e.buttons) light(s.index);
            }}
            onPointerDown={() => light(0)}
            onPointerLeave={() => light(0)}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) light(s.index);
            }}
            onBlur={() => light(0)}
            onClick={() => open(s.index)}
          >
            <b>{s.index}</b>
            <span>{terraceViews[s.index].title}</span>
          </button>
        ))}
      </div>
    </>
  );
}
