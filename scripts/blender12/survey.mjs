import stilt from "../../data/stilt.ts";
import data from "../../data/common.ts";
import flats from "../../data/flats.ts";
import {writeFileSync} from "node:fs";
const {lines,piers,tableCentres,plot,scale,origin}=stilt;
const zones=data.zones.map(({id,polygon,name})=>({id,polygon,name}));
writeFileSync("scripts/blender12/layout.json",JSON.stringify({lines,piers,tableCentres,plot,scale,origin,zones,f:flats.floorplates.A1},null,1));
