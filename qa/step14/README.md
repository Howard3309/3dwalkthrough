# Ground and basement review

**29 December 2026** · [Open the overlay](Alignment.html) · [Change list](changes.md)

## The missing bay

The shared [Basement 01 & 02 sheet](../../incoming/drawings/basement.pdf) prints “NO.OF CAR PARKING - 38”. The separate [stilt drawing](../../incoming/drawings/common.pdf) shows the entry and exit. There is no extra marked parking bay there. Both supplied basement PDFs have the same SHA-256 digest. Each contains one vector page with no separate layers, annotations or raster underlay.

| Where | Distinct marked positions | Viewer IDs |
| --- | ---: | --- |
| West double row | 22 | 1–22 |
| North core group | 6 | 23–28 |
| South core group | 4 | 29–32 |
| East edge | 5 | 33–37 |
| Total on the shared drawing | **37** | |

The entire page has 39 parking outlines and 663 paths in the parking symbol colour. The script checks outline dimensions in both orientations, counts dashed returns separately and assigns every symbol path by its midpoint. Thirty-five locations have 17 paths each. Two have 34 paths each. The [west detail](check-west.jpg) highlights viewer IDs 12 and 14, each with two coincident blocks. These IDs belong to the website.

The southwest rectangle and the rectangle east of the passenger lift lack bay markings. Neither is assigned. Both decks show the same 37 locations. This count cannot establish the architect’s intended total. Ask SGA to mark the missing position on each affected level or correct the schedule.

## Alignment in plan

Use [Ground](check-ground.jpg) and [the basement sheet over Ground](check-cross.jpg) for the ramp and lifts. See [the stilt overlay on Basement 02](check-stair.jpg) for the south stair. Select a model before choosing the comparison sheet. The slider switches between the camera render at 0% and the PDF at 100%. Turn both guides off to see the unmarked source. Both sheets are dated 18 August 2026 and marked NTS.

| Feature | Shared registration | Level-specific detail |
| --- | --- | --- |
| Ramp | North mouth, both lane edges and centreline | Ground stops at the courtyard. The basement ramp runs farther south beneath its footprint in plan. |
| Passenger lift | Cab and west opening | The floor finish differs by level. |
| Service lift | Cab and north opening | The floor finish differs by level. |
| Central stair | Both flights and east landing | The adjacent lobby walls follow each sheet. |
| South stair | Both flights and south landing | North entrance on Ground, west entrance below. |

The model scale follows the 18 ft width across the basement ramp and the 8 m dimension on Ground. The driveway is also marked 5.4 m. The dimensioned span takes precedence in this model. Ground remains fixed. We fitted a translation using the two lift interiors, stair extents and ramp mouth with no skew or local stretch. Then we checked eight independent doorway, flight and landing rectangles. The largest difference at traced edges was 6.9 mm in the scaled model. This quantifies how closely the plotted lines agree. The drawings do not establish construction tolerances.

The reopened native files agree to within 0.0001 m at all shared plan controls. Measurements are in model metres, positive east and south in the JSON reports. The ramp comparison intentionally excludes the southern endpoint, which each drawing constrains separately. The website test reads back the compressed meshes. It checks ramp, lift and landing vertices within 0.003 m, with 0.012 m allowed at the bevelled Ground treads. The native test also walks all 32 treads and compares the outlines of each of the 37 bays per basement.

**Vertical limit** — The 0.80 m ramp rise, deck zeros and stepped sections are illustrative. The PDFs do not supply a longitudinal section or the basement levels needed for headroom, gradients, riser heights and true floor-to-floor geometry. This is a plan check for the viewer.

## Evidence and tests

- [Outline counts, source controls and independent checks](drawing-audit.json)
- [Ground](ground.json), [Basement 01](01.json), [Basement 02](02.json) and [maximum plan differences by feature](model-deltas.json)
- [Native Blender checks](native.txt) and [browser registration viewer](review.txt)
- [Typecheck](typecheck.txt), [76 passing tests](tests.txt), [production build](build.txt) and [70 offline media checks](offline-assets.txt)
- [Desktop and mobile width](browser.txt), [touch](touch.txt) and [software fallback](fallback.txt)

The offline test ran in Chromium with software WebGL. It exercised 360° rotation on Ground and both basements, hover, gallery, drawing and return navigation. A separate 390 × 844 touch test exercised swipe, reset and bay selection. The software fallback ran without WebGL. No physical device or construction measurements were used.

## Reproduction

Run from the project root after installing the locked npm dependencies. The survey needs PyMuPDF. Model generation uses Blender 4.3.2 and gltfpack. The two build commands regenerate the three Blender files and overwrite custom edits. To check the supplied models without rebuilding them, skip the build commands. Set BROWSER_PATH to the Chromium executable for the browser tests.

```sh
python scripts/blender13/survey.py
sh scripts/blender14/build-ground.sh
sh scripts/blender13/build.sh
sh scripts/blender14/proof.sh
python scripts/blender14/compare.py
npm run typecheck
npm test
npm run build
npm run preview:offline
node scripts/check-offline-flats.mjs preview/Serilingampally.html
node tests/step14-review.mjs
node tests/step13.mjs
node tests/step13-touch.mjs
node tests/step13-fallback.mjs
```
