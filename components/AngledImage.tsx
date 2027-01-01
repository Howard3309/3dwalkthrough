import { PlanLighting } from "./PlanLighting";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { asset } from "@/lib/asset";
import { photoWidth } from "@/lib/photoView";
import { useViewer } from "@/lib/viewer";
import type { FlatId } from "@/data/flats";

// Keep one painted image. Decode a replacement off-screen so a slow or failed
// high-resolution request never blanks the usable 1440 px photo.
export function AngledImage({ id }: { id: FlatId | "ground" }) {
  const width = useViewer((s) => photoWidth(s.photo.zoom));
  const [shown, setShown] = useState("");
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  const [tray, setTray] = useState<HTMLElement | null>(null);
  const source = asset("/flats/angled/" + id + "-" + width + ".webp");
  const name = id === "ground" ? "Ground" : "Flat " + id;
  useEffect(() => setTray(document.getElementById("photo-status")), []);
  useEffect(() => {
    fail(false);
    if (shown === source) return;
    const next = new Image();
    let cancelled = false;
    next.decoding = "async";
    next.fetchPriority = "high";
    next.src = source;
    void next.decode().then(
      () => {
        if (!cancelled) setShown(source);
      },
      () => {
        if (!cancelled) fail(true);
      },
    );
    return () => {
      cancelled = true;
      next.removeAttribute("src");
    };
  }, [source, attempt, shown]);

  return (
    <>
      <picture className="angle-art" id={"angle-" + id}>
        <img
          alt=""
          draggable={false}
          decoding="async"
          src={shown || undefined}
          onLoad={(e) => {
            e.currentTarget.dataset.decoded = "true";
            useViewer.getState().artLoaded();
          }}
          onError={() => fail(true)}
        />
        {shown && (id === "ground" ? <PlanLighting layer="common" /> : <PlanLighting layer="angle" flat={id} />)}
      </picture>
      {tray &&
        (failed || shown !== source) &&
        createPortal(
          <div className="photo-notice" role={failed ? "alert" : "status"}>
            {failed ? (
              <>
                {name} · {width === 4096 ? "4K photo" : "Photo"} unavailable
                <button
                  type="button"
                  aria-label={"Retry " + name}
                  onClick={() => {
                    if (shown === source) setShown("");
                    retry((n) => n + 1);
                  }}
                >
                  Retry
                </button>
              </>
            ) : (
              <>
                <i />
                Loading {name}
                {width === 4096 ? " in 4K" : ""}
              </>
            )}
          </div>,
          tray,
        )}
    </>
  );
}
