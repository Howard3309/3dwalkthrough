import { changePhoto, turnPhoto, homePhoto, photoFloor, type PhotoView } from "./photoView";
import { create } from "zustand";
import { FLOOR_COUNT } from "@/data/project";
import { levelList, hasModel, isBasement, type Level, type FlatId } from "@/data/flats";
import { overview, reduceRoute, routeLevel, type Route, type Event } from "./navigation";
import { preload } from "./images";

export { levelList, levelLabel, type Level } from "@/data/levels";
type Action = "closer" | "farther" | "reset" | "left" | "right" | "up" | "down" | "north" | "render";
export type ViewState = {
  route: Route;
  live3d: boolean;
  dispatch: (event: Event) => void;
  restore: (route: Route) => void;
  photo: PhotoView;
  setPhoto: (photo: PhotoView) => void;
  artRevision: number;
  artLoaded: () => void;
  modelView: boolean;
  setModelView: (active: boolean) => void;
  night: boolean;
  setNight: (on: boolean) => void;
  action: { type: Action } | null;
  request: (type: Action) => void;
  selectedFloor: Level | null;
  hoveredSpace: string | null;
  hoverSpace: (id: string | null) => void;
  hoveredFloor: Level | null;
  hoveredFlat: FlatId | null;
  selectedFlat: FlatId | null;
  hoverFloor: (floor: Level | null) => void;
  hoverFlat: (flat: FlatId | null) => void;
  selectFlat: (flat: FlatId | null) => void;
  selectFloor: (floor: Level) => void;
  stepFloor: (delta: 1 | -1) => void;
  clearSelection: () => void;
};
// Use authored geometry where available, keeping furnished plans on software devices.
export function openFurnishedFlat(id: FlatId) {
  const s = useViewer.getState();
  s.dispatch({ type: s.live3d && hasModel(id,s.selectedFloor) ? "flat" : "plan", id });
}
export const currentLevel = (s: ViewState) => routeLevel(s.route);
export const showingPlans = (s: ViewState) =>
  !s.modelView && (typeof s.selectedFloor === "number" || s.selectedFloor === "ground");
export const liveRoof = (s: ViewState) => s.live3d && s.selectedFloor === "terrace";
export const liveFlats = (s: ViewState) => s.live3d && typeof s.selectedFloor==="number";
export const spatialFlat = (s: ViewState) => liveFlats(s) && hasModel(s.selectedFlat,s.selectedFloor) && (s.route.step === "flat" || (s.route.step === "shot" && !!s.route.spatial));
export const photoOverview = (s: ViewState) =>
  (s.live3d && isBasement(s.selectedFloor)) ||
  (s.modelView && photoFloor(s.selectedFloor) && !s.selectedFlat && !liveRoof(s));
const empty = {
  photo: homePhoto,
  selectedFloor: null,
  selectedFlat: null,
  hoveredFloor: null,
  hoveredFlat: null,
};
export const useViewer = create<ViewState>((set, get) => ({
  ...empty,
  route: overview,
  live3d: false,
  hoveredSpace: null,
  hoverSpace: (hoveredSpace) => {
    if (get().hoveredSpace !== hoveredSpace) set({ hoveredSpace });
  },
  setPhoto: (photo) => set({ photo, hoveredFlat: null }),
  artRevision: 0,
  artLoaded: () => set((s) => ({ artRevision: s.artRevision + 1 })),
  modelView: false,
  setModelView: (modelView) => set({ modelView, hoveredFlat: null, photo: homePhoto }),
  restore: (route) => {
    if (!get().live3d && route.step === "flat" && hasModel(route.id,route.level)) route = {...route,step:"plan"};
    if (!get().live3d && route.step === "shot" && route.spatial) route = {...route,spatial:false};
    const selectedFloor = routeLevel(route);
    const selectedFlat = "id" in route ? route.id : null;
    if (selectedFlat) preload(selectedFlat);
    set({
      route,
      photo: selectedFloor === get().selectedFloor && !selectedFlat ? get().photo : homePhoto,
      hoveredSpace: null,
      modelView:
        route.step === "flat" && hasModel(route.id,selectedFloor) ? true :
        selectedFloor !== null && selectedFloor === get().selectedFloor
          ? get().modelView
          : photoFloor(selectedFloor),
      selectedFloor,
      selectedFlat,
      hoveredFloor: null,
      hoveredFlat:
        selectedFloor === get().selectedFloor && selectedFlat === get().hoveredFlat ? selectedFlat : null,
    });
  },
  dispatch: (event) => {
    const route = reduceRoute(get().route, event);
    if (route !== get().route || event.type === "back" || event.type === "reset") get().restore(route);
  },
  night: false,
  setNight: (night) => set({ night }),
  action: null,
  request: (type) => {
    const state = get();
    if (photoOverview(state) && type !== "reset") {
      if (type === "render") set({ photo: homePhoto, hoveredFlat: null });
      if (type === "up" || type === "down")
        get().setPhoto(turnPhoto(state.photo, 0, type === "up" ? 10 : -10));
      if (type === "north") set({ photo: { ...state.photo, yaw: 0 }, hoveredFlat: null });
      if (type === "left" || type === "right")
        set({
          photo: turnPhoto(state.photo, type === "right" ? 15 : -15),
          hoveredFlat: null,
        });
      if (type === "closer" || type === "farther")
        set({
          photo: changePhoto(state.photo, innerWidth, innerHeight, type === "closer" ? 1.22 : 1 / 1.22),
        });
      return;
    }
    set(
      type === "reset"
        ? { ...empty, modelView: false, route: overview, action: { type } }
        : { action: { type } },
    );
  },
  hoverFloor: (floor) => {
    if (get().hoveredFloor !== floor || get().hoveredFlat !== null)
      set({ hoveredFloor: floor, hoveredFlat: null });
  },
  hoverFlat: (flat) => {
    if (flat) preload(flat);
    if (
      typeof get().selectedFloor === "number" &&
      (get().hoveredFlat !== flat || get().hoveredFloor !== null)
    )
      set({ hoveredFlat: flat, hoveredFloor: null });
  },
  selectFlat: (flat) => {
    if (flat) openFurnishedFlat(flat); else get().dispatch({type:"back"});
  },
  selectFloor: (level) => {
    if (level === get().selectedFloor) {
      get().setModelView(photoFloor(level));
      get().request("render");
    }
    get().dispatch({ type: "level", level });
  },
  stepFloor: (delta) => {
    const current = get().selectedFloor;
    const next =
      current === null ? (delta === 1 ? 1 : FLOOR_COUNT) : levelList[levelList.indexOf(current) - delta];
    if (next !== undefined) get().selectFloor(next);
  },
  clearSelection: () => get().restore(overview),
}));
