// Bundle the two registered Blender plan proofs and the PDF clipping for local review.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const qa = "qa/step13";
const src = (f) =>
  "data:image/" +
  (f.endsWith(".png") ? "png" : "jpeg") +
  ";base64," +
  readFileSync(join(qa, f)).toString("base64");
const s = readFileSync(join(qa, "Compare.html"), "utf8")
  .replace('src="plan01.jpg"', 'data-view="01"')
  .replace('src="architect.png"', 'src="' + src("architect.png") + '"')
  .replace(
    "level.onchange=()=>model.src='plan'+level.value+'.jpg';",
    "const views=" +
      JSON.stringify({ "01": src("plan01.jpg"), "02": src("plan02.jpg") }) +
      ";level.onchange=()=>model.src=views[level.value];level.onchange();",
  );
writeFileSync(process.argv[2] || "preview/Serilingampally-Basement-Check.html", s);
