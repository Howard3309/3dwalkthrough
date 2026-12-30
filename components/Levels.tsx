import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { photoFloor, turnPhoto } from "@/lib/photoView";
import { RotateCcw, RotateCw, Map, Layers3, X, ChevronUp, ChevronDown, Building2, Check } from "lucide-react";
import { currentLevel, levelLabel, photoOverview, useViewer, openFurnishedFlat, type Level } from "@/lib/viewer";
import { levelList, flatsForFloor, statusInfo, type Flat } from "@/data/flats";

const choices: Level[] = levelList;
const compact = (level: Level) =>
  typeof level === "number" && level > 0 ? String(level) : levelLabel(level);
function Options({ mobile = false, close }: { mobile?: boolean; close?: () => void }) {
  const selected = useViewer(currentLevel),
    hover = useViewer((s) => s.hoveredFloor);
  const { selectFloor, hoverFloor } = useViewer.getState();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.scrollIntoView({ block: "nearest" });
  }, [selected]);
  return (
    <div
      ref={ref}
      style={{ "--level-count": choices.length } as CSSProperties}
      className={mobile ? "level-grid" : "level-list"}
      role="group"
      aria-label="Select floor"
    >
      {choices.map((level) => {
        const end = typeof level !== "number" || !level;
        return (
          <button
            key={level}
            className={"level-button" + (end ? " end-level" : "")}
            type="button"
            aria-label={levelLabel(level)}
            aria-pressed={level === selected}
            data-hover={hover === level}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") hoverFloor(level);
            }}
            onPointerLeave={() => hoverFloor(null)}
            onClick={() => {
              selectFloor(level);
              close?.();
            }}
          >
            {level === selected && (
              <motion.span
                className="level-active"
                layoutId={mobile ? "sheet-level" : "rail-level"}
                transition={{ type: "spring", stiffness: 415, damping: 37 }}
              />
            )}
            <span>{compact(level)}</span>
            {level === selected && mobile && <Check size={15} />}
          </button>
        );
      })}
    </div>
  );
}

export function Levels() {
  const [sheet, setSheet] = useState(false);
  const floor = useViewer(currentLevel);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => {
    dialog.current?.close();
    setSheet(false);
    trigger.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (sheet) {
      dialog.current?.showModal();
      dialog.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.focus({ preventScroll: true });
    }
  }, [sheet]);
  useEffect(() => {
    const listener = () => {
      if (getComputedStyle(trigger.current!).display === "none") close();
    };
    window.addEventListener("resize", listener);
    return () => window.removeEventListener("resize", listener);
  }, []);
  return (
    <>
      <aside className="level-rail frosted" aria-label="Floors">
        <div className="rail-title">
          <Layers3 size={16} strokeWidth={1.8} />
          Floors
        </div>
        <Options />
      </aside>
      <button
        className="sheet-trigger frosted"
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={sheet}
        onClick={() => setSheet(true)}
      >
        <Layers3 size={18} />
        {floor === null ? "Floors" : levelLabel(floor)}
        <ChevronUp size={16} />
      </button>
      <dialog
        ref={dialog}
        className="level-sheet"
        aria-label="Choose a floor"
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        {sheet && (
          <div className="sheet-inside">
            <div className="sheet-heading">
              <h2>Choose a floor</h2>
              <button aria-label="Close floor selector" onClick={close}>
                <ChevronDown size={24} />
              </button>
            </div>
            <Options mobile close={close} />
            {floor !== null && (
              <button
                className="all-levels"
                onClick={() => {
                  useViewer.getState().clearSelection();
                  close();
                }}
              >
                <Building2 size={17} />
                View entire building
              </button>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

function FlatMarker({ flat }: { flat: Flat }) {
  const active = useViewer(
    (s) => s.hoveredFlat === flat.id || (!s.hoveredFlat && s.selectedFlat === flat.id),
  );
  const selected = useViewer((s) => s.selectedFlat === flat.id);
  const { hoverFlat } = useViewer.getState();
  const style = { "--dot": statusInfo[flat.status].color } as CSSProperties;
  const area = flat.area.toLocaleString("en-IN");
  const price = "₹" + (flat.price / 1e7).toFixed(2) + " Cr";
  return (
    <div className="marker-anchor" id={"anchor-" + flat.id} style={style} data-active={active}>
      <button
        type="button"
        className="unit-marker"
        aria-describedby={active ? "flat-details" : undefined}
        aria-pressed={selected}
        aria-label={
          flat.id +
          ", " +
          area +
          " sft, " +
          flat.type +
          ", facing " +
          flat.facing +
          ", " +
          "demo availability " + flat.status +
          ", sample price " +
          price
        }
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") hoverFlat(flat.id);
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "touch" && !e.buttons) hoverFlat(flat.id);
        }}
        onPointerLeave={() => hoverFlat(null)}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) hoverFlat(flat.id);
        }}
        onBlur={() => hoverFlat(null)}
        onClick={() => openFurnishedFlat(flat.id)}
      >
        <i />
        {flat.id}
        <span>{area} sft</span>
      </button>
    </div>
  );
}

function UnitCard({ flat }: { flat: Flat }) {
  const area = flat.area.toLocaleString("en-IN");
  const price = "₹" + (flat.price / 1e7).toFixed(2) + " Cr";
  return (
    <div
      id="flat-details"
      style={{ "--dot": statusInfo[flat.status].color } as CSSProperties}
      className="unit-tip"
      role="tooltip"
    >
      <div>
        <strong>Flat {flat.id}</strong>
        <b>
          <i />
          Demo · {statusInfo[flat.status].label}
        </b>
      </div>
      <p>
        {area} sft <em /> {flat.type[0].toUpperCase() + flat.type.slice(1)} <em /> {flat.facing}
      </p>
      <div className="price">
        <span>Sample price</span>
        <strong>{price}</strong>
      </div>
    </div>
  );
}

function QuarterTurn({ right = false }: { right?: boolean }) {
  const Icon = right ? RotateCw : RotateCcw;
  const label = "Rotate floor " + (right ? "right" : "left");
  return (
    <button
      aria-label={label}
      title={label + " 90° · Drag to turn · Shift-drag to pan"}
      onClick={() => {
        const s = useViewer.getState();
        if(photoOverview(s)) s.setPhoto(turnPhoto(s.photo, right ? 90 : -90));
        else for(let i=0;i<6;i++) s.request(right?"right":"left");
      }}
    >
      <Icon size={18} />
    </button>
  );
}
export function SelectionUI() {
  const selected = useViewer(currentLevel);
  const hover = useViewer((s) => s.hoveredFlat);
  const photo=useViewer(photoOverview);
  const flats = typeof selected === "number" ? flatsForFloor(selected) : [];
  const active = flats.find((f) => f.id === hover);
  return (
    <>
      {active && <UnitCard flat={active} />}
      <div className="flat-layer" data-overview={!!flats.length}>
        {flats.map((flat) => (
          <FlatMarker key={flat.id} flat={flat} />
        ))}
      </div>
      <AnimatePresence>
        {selected != null && (
          <motion.div
            className="selection-bar frosted"
            data-residential={photoFloor(selected) || photo}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <div className="level-caption" aria-live="polite">
              <strong>{levelLabel(selected)}</strong>
              {flats.length > 0 && <span>Select a flat</span>}
              {selected === "ground" && <span>Select a space</span>}
            </div>
            {photo && <QuarterTurn />}
            <button
              className="angle-reset"
              title={flats.length ? "Reset rotation, zoom and pan" : "Return to 45° view"}
              aria-label="Return to 45 degree view"
              onClick={() => useViewer.getState().request("render")}
            >
              45°
            </button>
            {photo && <QuarterTurn right />}
            {photoFloor(selected) && (
              <button
                className="back-plans"
                aria-label={selected === "terrace" ? "Open terrace plan and photos" : "Show furnished plans"}
                title={selected === "terrace" ? "Terrace plan and photos" : "Show furnished plans"}
                onClick={() =>
                  selected === "terrace"
                    ? useViewer.getState().dispatch({ type: "gallery" })
                    : useViewer.getState().setModelView(false)
                }
              >
                <Map size={18} />
                <span>Full plan</span>
              </button>
            )}
            <button
              aria-label="Back to tower"
              title="Back to tower (Esc)"
              onClick={useViewer.getState().clearSelection}
            >
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
