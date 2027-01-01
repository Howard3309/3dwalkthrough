# Serilingampally · Step 18 Lighting

See [STEP18-LIGHTING.md](STEP18-LIGHTING.md) for coverage, commands, test results and assumptions. The current QA folder is qa/step18/release.

Open the supplied offline HTML in a current desktop browser. For the live tower and interior models, enable WebGL 2. Drag to orbit. Use the wheel or pinch to zoom and two fingers to pan. Select a level, a flat or amenity, then a room. Use the expand control on a photograph for an unobstructed view. Esc or Back returns one step. Full plan keeps the drawings accessible. Skip intro cancels the first arrival move.

## Run from source

Use Node 24 with npm and the supplied lockfile. Start with `npm ci`. Run `npm run typecheck`, `npm test`, `npm run build` and `npm start` for the production server. `npm run preview:offline` writes preview/Serilingampally.html. The delivered HTML is a renamed copy. Neither build needs a new runtime service.

Set BROWSER_PATH to a Chromium executable. The Playwright checks assume a fresh page and a generated preview. For convenience, the project ZIP includes the Step 17 test records. The current ZIP includes the Step 18 captures and test results. Run from the source root.

```bash
mkdir -p qa/step17/browser qa/step17/phases
node tests/step17-journey.mjs
node tests/step17-keys.mjs
node tests/step17-retry.mjs
node tests/step17-step15-night.mjs
FALLBACK=1 node tests/step17-step15.mjs
node tests/step17-step12-fallback.mjs
node tests/step17-sizes.mjs
node tests/step17-smoke.mjs 7
node tests/step17-compare.mjs after http://127.0.0.1:3000/
```

To retest the offline comparison viewer, copy the QA archive’s qa/step17/ folder into the matching project folder and run `node tests/step17-review.mjs` before regenerating captures. This records the camera comparison in poses.json.

The production capture script requires a running production server. The phase smoke script accepts a phase number from 0 through 9. It runs on the current build. To repeat the separate cold browser trial, start independent Step 16 and Step 17 production servers and pass their root URLs with trailing slashes to tests/step17-startup.mjs in that order.

The compiled occlusion maps are checked in. Run `node scripts/contact.mjs` only if the source geometry changes. `python scripts/verify17.py` uses the existing PyMuPDF drawing workflow. `python scripts/integrity17.py /path/to/Serilingampally-Step16-Night.zip` compares release assets against the original. The previous ZIP is unnecessary for a normal run or build. See the Step 17 sections in CHANGELOG.md, ASSUMPTIONS.md and PERFORMANCE.md before the historical records below.

---

# Serilingampally · Step 16 · Terrace at night

An interactive full-screen floor selector for Uma Shankar Galla’s proposed apartment building in Serilingampally, Hyderabad. Architecture by SGA, Sidharth Gupta Architects.

**Basement 02 → Basement 01 → Ground → Floor_01 … Floor_11 → Terrace**. Ground occupies the original 6.31 m zone. Each residential storey is 3.21 m high. The terrace datum is 41.62 m. The single residential count is `FLOOR_COUNT` in `data/project.ts`.

## Open the viewer

For local use, extract this project, run `npm ci` and `npm run dev`, then visit [the viewer](http://localhost:3000/). For the single-file copy, open `Serilingampally-Step16-Night.html` directly in a desktop browser. Run `npm run preview:offline` to recreate it as `preview/Serilingampally.html`.

## Ground and basement check

Open [the comparison view](qa/step14/Alignment.html) locally. Select a model, then choose either drawing. Use the opacity control to compare matching edges. The blue guides show the common footprint. The dashed purple outline shows the longer basement ramp run in plan. To see the original drawing alone, hide both guides and set drawing opacity to 100%.

The basement schedule lists 38. The drawing supports **37 distinct marked locations** on the shared plan. The highlighted west bays each have a second parking symbol in exactly the same place. Both basement models retain 37 bays. See [the count, method and limitations](qa/step14/README.md).

## Parking decks

Select **Basement 01** or **Basement 02** in the floor picker. The selected deck opens at 45° with north up. Hover over a car, marked bay, stair, lift or the ramp to lift it and see its name. Click or tap to open the existing parking photograph. Both levels share that photograph. **View parking plan** opens the original shared drawing. Escape returns to the deck. Selecting Basement 02 lifts Basement 01 with the floors above it.

Drag or swipe to orbit continuously. The quarter-turn buttons rotate by 90° and the left and right arrow keys by 15°. Shift-drag pans, the wheel or pinch zooms, and **45°** restores the starting view. Use WebGL 2 for the live Blender geometry. The software fallback retains the earlier simplified parking diagrams.

[Basement 01](http://localhost:3000/?level=basement) · [Basement 02](http://localhost:3000/?level=basement-2) · [Compare all three models and both drawings](qa/step14/Alignment.html) · [Verification](qa/step14/README.md)

### Editing the decks

| Blender source | Web asset |
| --- | --- |
| incoming/Serilingampally-Common.blend | public/common-live/model.glb |
| incoming/Serilingampally-Basement-01.blend | public/parking-live/b01.glb |
| incoming/Serilingampally-Basement-02.blend | public/parking-live/b02.glb |

Open the scenes in Blender 4.3.2. The three cameras are Plan, Section and Diagonal. Keep the collection keys for interactive targets. Each car and its bay belong to one collection. Repeated car parts use linked meshes. Make a part single-user before changing just one copy. Use metric coordinates with +X east and +Y north. The browser exporter handles the axis conversion.

With Blender and gltfpack on PATH, update the site after editing the supplied .blend files by running the following commands.

```sh
BAKE_ONLY=1 sh scripts/blender13/build.sh
npm run preview:offline
```

For a fresh reconstruction, run `python scripts/blender13/survey.py` with PyMuPDF and then `sh scripts/blender13/build.sh`. **This regenerates both Blender files and overwrites edits.** The survey reads the specific CAD vectors in the supplied one-page PDF. Lift and stair corners are measured constants. Update those constants and the wall coordinates in the model script if the source drawing changes. See [registration and assumptions](ASSUMPTIONS.md).

## A1 and Ground

Select a residential floor, hover over **A1**, then click it or press **1**. The floor overview uses the lower cutaway. The close view opens the detailed interior. Drag to orbit, scroll to zoom and choose a numbered room or its gallery entry. Eleven selectable locations lead to the eight existing A1 photos. Several photographs cover two spaces. **Furnished plan** opens the overhead drawing.

Select **Ground** for the model of the stilt level. The camera starts at 45° with north up. Pick a space in the model or in the directory. The current area rises and highlights while the surrounding spaces dim. The four surrounding drives use the existing street surface and highlight in place. Select a thumbnail to browse photos. Press Escape to return. The **Full plan** and **Architect’s drawing** controls retain the two earlier views.

[First floor A1](http://localhost:3000/?level=1&flat=A1) · [Ground](http://localhost:3000/?level=ground) · [Reception](http://localhost:3000/?level=ground&zone=reception) · [Step 12 checks](qa/step12/README.md)

### Edit or rebuild the Blender models

Open the three files in `incoming/` with Blender 4.3.2 or later. Use the Outliner to isolate collections and select the Plan, Axonometric or South-west camera. The scenes use metres with east along +X and north along +Y. Parts like chair legs share source meshes. Use Make Single User to change just one of them.

| Editable source | Browser geometry | Purpose |
| --- | --- | --- |
| Flat-A1-Cutaway.blend | public/a1-live/model.glb | All eleven floor overviews |
| Flat-A1-Interiors.blend | public/a1-live/interior.glb | A1 room exploration |
| Serilingampally-Common.blend | public/common-live/model.glb | Ground selection |

After native edits, keep the collection names, object transforms and material swatches. The web packer takes visible mesh geometry, diffuse colours and the Glass material. Apply new modifiers before packing. Ground collections match the zone IDs in `data/common.ts`. Keep the architecture collection separate. Update room boundaries in `data/spatial.ts` if moving A1 walls. The supplied web models are ready to run without Blender.

To repack the three current files with Blender and gltfpack 1.3.0 on PATH, run these commands from the project root.

```sh
BAKE_ONLY=1 sh scripts/blender12/build.sh
npm run preview:offline
node scripts/check-offline-flats.mjs
BROWSER_PATH=/path/to/chromium node tests/step12.mjs
BROWSER_PATH=/path/to/chromium node tests/step12-fallback.mjs
```

To regenerate all three source scenes from the layout scripts, use `sh scripts/blender12/build.sh`. **This overwrites local Blender edits.** The script refreshes `layout.json` from project data and uses the A1 crop coordinates in `a1.py`. For a quick native proof, run `blender --disable-autoexec -b incoming/Flat-A1-Interiors.blend -P scripts/blender12/preview.py`. See the [drawing assumptions](ASSUMPTIONS.md).

## Live apartments

The ZIP includes all required web models. For a quick check, select Floor 1, open A3 and choose Family living. Press Escape and orbit the room. Use **Furnished plan** for the overhead view or **Back to floor** to explore A1, A2 and A4.

The cutaway and interior scenes for A1, A2 and A4 are separate. Open a floor to see the cutaways and click an apartment to see the corresponding interior section. The scene shares one model set across all eleven floors. The room numbers refer to the gallery photograph, so a shared shot can have more than one pin. On a phone, swipe the horizontal photo list to see more rooms. A3 also retains its dimensioned plan.

The original Blender files are under `incoming/`. Artifacts for browsers are under `public/a1-live` through `public/a4-live` and `public/common-live`. To rebuild A2 and A4 from the originals, use Blender 4.3 and gltfpack with meshopt compression. Run these commands from the project root.

```sh
sh scripts/pack-flats.sh
npm run typecheck
npm test
npm run build
npm run preview:offline
node scripts/check-offline-flats.mjs
BROWSER_PATH=/path/to/chromium node tests/step11.mjs
BROWSER_PATH=/path/to/chromium node tests/step11-fallback.mjs
```

The packer reads `GLTFPACK` if the executable is outside PATH. The supplied project already includes the compressed assets. The A3 workflow is documented below.

## Explore the live terrace

Choose **Terrace** in the floor rail, or open [the roof](http://localhost:3000/?level=terrace). The tower and terrace selection use the same 3D model with the pool wing facing north. Drag to orbit through 360°, scroll or pinch to zoom and point to an amenity or its marker to see its name. Select it for the matching view. Esc brings you back to the same level.

**View 15 photos** starts with camera C01. **Full plan** shows a separate orthographic drawing rendered from the Blender model. The strip includes the plan and 15 photos. Use the left and right arrows to move between views. **Day** uses the original morning photos. **Night** opens the same cameras after dark. The sun or moon button in the gallery switches the entire set, including thumbnails, while keeping the current view and zoom. Returning to the roof keeps the selected lighting. The first nine markers have keyboard shortcuts 1 through 9.

| Marker | Amenity | Opening view |
| --- | --- | --- |
| 1 | Children’s pool | C01 |
| 2 | Swimming pool | C02 |
| 3 | Sun deck | C03 |
| 4 | Poolside café | C04 |
| 5 | Glass gym | C05 |
| 6 | Yoga garden | C07 |
| 7 | Private dining | C09 |
| 8 | Party lawn | C10 |
| 9 | Lounge deck | C12 |
| 10 | Lift lobby | C13 |
| 11 | Raised pool deck | C01, looking across the shallow pool |

The strip includes additional gym views C06, C08 and C14, garden view C11 and the infinity edge at C15. The existing one-based URL convention reserves shot 1 for the plan. For example, [C05](http://localhost:3000/?level=terrace&view=gallery&shot=6) is shot 6. The photo counter excludes the plan.

On devices without WebGL 2, the exterior uses 24 captured orientations per lighting and screen format. The selected roof uses a registered cutaway plan with the same gallery and amenity locations. See [Step 16 verification](qa/step16/README.md).

### Night photography

The [evening shoot notes](scripts/evening/README.md) cover the editable Blender scene, the camera checks and the night render workflow. New evening guests and temporary lighting appear in the photographs. The amenity markers and the live 3D model retain their existing geometry.

### Rebuild the terrace assets

The complete project includes the unmodified Blender source under `incoming/` and the 2048 × 1152 originals under `public/terrace/morning/`. The app serves the compressed mesh and photos. The source file is only needed to rebuild. The repository excludes incoming media by default, so keep the source with the project archive when transferring it.

Use Blender, gltfpack, a Chromium executable and the installed project dependencies. The mesh export also updates [the camera data](data/terrace-cameras.json). Edit [the footprint definitions](data/terrace.ts) if a future file changes the deck layout.

```sh
sh scripts/build-terrace.sh
blender --factory-startup --disable-autoexec -b incoming/terrace_B_low_planting.blend -t 6 --python-exit-code 1 -P scripts/terrace-plan.py
node scripts/prepare-terrace.cjs
npm run preview:offline
BROWSER_PATH=/path/to/chromium npm run render:views
PORTRAIT=1 BROWSER_PATH=/path/to/chromium npm run render:views
npm run preview:offline
node scripts/check-offline-terrace.mjs
node scripts/check-offline-flats.mjs
BROWSER_PATH=/path/to/chromium node tests/step15.mjs
FALLBACK=1 BROWSER_PATH=/path/to/chromium node tests/step15.mjs
BROWSER_PATH=/path/to/chromium node tests/step15-night.mjs
BROWSER_PATH=/path/to/chromium node tests/terrace-lighting.mjs
```

The packer accepts `GLTFPACK` as an executable path. The two view captures replace the software orbit cache. Rebuild the viewer after both finish. As before, a custom whole-building override must include its own matching rooftop.

## Using the selected floor

Choose Floor 1 through 11. A2 and A3 sit at the back, A1 and A4 at the front. Click a flat or press its number. All four flats open live Blender sections in WebGL 2. On devices without WebGL 2, all four flats open their furnished plans.

- Drag across a residential floor, Ground or Terrace to orbit. Horizontal drag turns continuously through 360°. Vertical drag tilts from 5° to 85° above the floor. One finger works anywhere on the image, including the labels and highlighted areas. Shift-drag, right-drag or slide two fingers to pan. Scroll or pinch to zoom. The curved arrows turn 90°. Left and right arrow keys turn 15°. Shift with up or down tilts 10°. Up and down alone change floors. **45°** resets the angle, pan and zoom. The compass restores the initial heading.
- Hover an apartment to lift it and dim its neighbours. Model lift aims for 18 pixels and is capped at 2.1 m to keep the section attached visually when viewed near vertical. **Full plan** opens the original overhead layout.
- [A3 on Floor 1](http://localhost:3000/?level=1&flat=A3) opens the same 3D model as Floor 11. [A2 in 3D](http://localhost:3000/?level=7&flat=A2&view=3d) and [A4 plan](http://localhost:3000/?level=7&flat=A4&view=plan) illustrate the two routes. Add `&shot=1` to open the first photo. Escape closes it and returns to the originating view.
- Both parking levels use the same drawing. Try hovering a car, lift, stair flight or the divided ramp. Click a target for the shared parking render. **View parking plan** opens the source sheet. Basement 02 also reveals the lifted first parking deck.
- Start with [Basement 02](http://localhost:3000/?level=basement-2), [Floor 11](http://localhost:3000/?level=11) or [Flat A3](http://localhost:3000/?level=7&flat=A3) once your local server is running.
- See [Step 11 checks](qa/step11/README.md), [earlier roof checks](qa/terrace/README.md) and the [change log](CHANGELOG.md). Earlier reports describe the releases in which they were captured.

## Software fallback and historical 45° render assets

The five cutouts in `public/flats/angled/` are supplied in two sizes. All screens start at 1440 px. Above 1.01×, the browser decodes the 4096 px version off-screen and swaps the source on one visible image. A failed initial image has an independent Retry control. A failed upgrade leaves the smaller photo in place. The offline HTML embeds both sizes so it can run without a server. Only the active size is requested by the image loader.

The tower, central passage and parking retain their existing geometry. WebGL uses live model geometry for all four homes and the stilt floor. The software viewer keeps the original photographic overview assets.

To refresh the artwork, put the original four PNGs (named `Flat-A1-45deg-4K.png` through `Flat-A4-45deg-4K.png`) in a folder and run `node scripts/angled-assets.mjs /path/to/folder`. The existing Ground master comes from `incoming/site/`. These masks match the supplied framing. For new camera positions, update the masks, hit boundaries and the photographic zone outlines in `data/angledGround.ts`. Rebuild the online and offline viewers after changing assets.

The archived orbit and rotation scripts target the previous photo-based viewer. Use the two Step 12 scripts above for current WebGL and fallback checks. [Terrace and orbit checks](qa/terrace/README.md) cover this release. The other QA directories document earlier versions.

## Ground cutaway

Select **Ground** in the tower or level list. The eleven upper floors and terrace rise and fade to 15% opacity. The furnished stilt plate and all 31 selectable areas follow the camera. Hover over a space for its name and printed area, then select it to open the gallery. The same selection works through **Common areas** or the **Spaces** button on smaller screens. Drag across any zone to orbit. Shift-drag to pan. Use **Full plan** for an overhead view. Open **Architect’s drawing** to compare the original stilt sheet. Escape returns one step at a time.

[Ground overview](qa/step12/ground.jpg) · [Drawing notes and limits](ASSUMPTIONS.md) · [Validation](qa/QA.md)

The [stilt sheet](incoming/drawings/common.pdf) and [shared basement sheet](incoming/drawings/basement.pdf) are included. The wall runs, openings, piers and plot corners live in `data/stilt.ts`. The exterior shell and overhead plan use the drawing frame. The WebGL view uses the corresponding world coordinates. The software fallback retains its perspective image coordinates. Rebuild the public plan assets with `npm run compose:ground`. For a second copy at full resolution run `npm run compose:ground -- qa/Serilingampally-Ground-4K.png`. The separate 45° views and walkthrough are earlier design studies.

## Complete furnished floor

The [presentation plan](qa/Serilingampally-Typical-Floor-4K.png) uses the same positions as the interactive plans. The coordinate register in `data/typical-layout.json` uses [the architect’s typical drawing](incoming/drawings/full.pdf) at 1300 units wide. Bounds and rectangles use left, top, width and height. Crop values are left, top, right and bottom in a 2880 × 4320 source image. North is up when the overhead view opens.

The four cropped textures and the transparent shared passage are included in `public/flats/typical`. No asset build is needed. To regenerate them, run `npm run compose:floor` from the project root. The script also creates a presentation PNG in `preview/`. The default inputs are the four project WebPs. For higher resolution, set `PLAN_MASTERS` to a directory containing the original Flat_A1_4K.png through Flat_A4_4K.png files, as used for the supplied output. Rebuild the offline viewer after changing assets.

## Explore

- Choose a floor on the tower or in the floor selector. The upper levels rise and fade, revealing a furnished floor with A2 and A3 to the north and A1 and A4 to the south. Hover to raise an apartment. Click anywhere on it, select its badge or press 1–4 to explore its 3D interior and room gallery.
- **Full plan** looks straight down at the connected floor. Tap the magnifier to enlarge it and scroll to inspect the passage, lifts and stairs. Select any flat here too. Use **3D view** or **Tower view** to return to the floating floor.
- The Ground full plan also has **All renders**, **45° reference** and the 90-second **Walkthrough**. The gallery includes the original presentation views, added room and courtyard images, site studies and parking.
- Select either basement to fade out the site and see its parking layout. Open the drawing for the shared sheet or choose **Parking render**. The depths of these two levels are unspecified.
- Select any residential floor and choose A1, A2, A3 or A4. Open a numbered dot or room thumbnail. Use the selector or ↑ and ↓ to keep the same plan or photo on another residential level. In plan view, use the tabs or number keys. In the gallery, swipe or use ← and →. Pinch, use the wheel, press + or −, or double-click to zoom. Drag to pan and press 0 to reset zoom. On a phone, tap the sheet handle or drag it up to reveal the room list.
- Esc, browser Back and the visible back controls each go up one step. Try [Floor 7, A3, photo 3](http://localhost:3000/?level=7&flat=A3&view=plan&shot=3), [Ground](http://localhost:3000/?level=ground), [Basement 01](http://localhost:3000/?level=basement) or [Basement 02](http://localhost:3000/?level=basement-2). The viewer retains `inspect`, `stats`, `quality` and unrelated query parameters.

See [setup and asset intake](CHANGELOG.md), [source notes and open questions](ASSUMPTIONS.md) and [QA results](qa/QA.md). Extract the archive before starting. All media derivatives are included.

## Compare the rendering

Use **Day** to check the cool tint in the glass and the way it reflects the sky as the camera moves. Zoom in at the gate to check the paving joints, canopy shade, panel grain and palm leaves. Switch to **Night** to check the warm window highlights, soffit strips and entrance. Select Floor 7. Repeat on Floor 2. The selected floor stays opaque as other floors fade, and the panel grain travels with each level. Press Escape to restore the whole building.

| URL parameter | At rest | Maximum pixel ratio |
| --- | --- | --- |
| `?quality=low` | Native MSAA, ACES and a 1024 px static shadow map | 1.00 |
| `?quality=medium` | HDR, MSAA, ACES, selective highlight bloom, light vignette and a 2048 px shadow map | 1.35 |
| `?quality=high` | Medium effects plus half-resolution N8AO with edge-aware upsampling and up to four MSAA samples | 1.65 |

Phones and tablets default to medium with no screen-space AO. Desktop selection uses hardware concurrency and reported memory. Very limited desktops default to low. At least six logical cores and more than 4 GB of reported memory qualify for high. If memory is unavailable, the selector uses the core count. Unrecognised parameters use automatic selection. A GPU without multisampled floating-point colour support uses the direct MSAA path.

During a drag, zoom or camera flight the direct path keeps ACES and canvas antialiasing, skips the offscreen effects and adapts resolution. Mobile movement caps the pixel ratio at 1.0. The full tier returns after motion settles. The tree and palm vertex shaders update when the viewer draws frames. Wind pauses at idle to preserve demand rendering and static shadow maps. The whole scene never runs an idle animation loop.

The shared PMREM is filtered from the bundled RGBE panorama. The opaque window shader uses the existing glazing texture, view-dependent Fresnel reflection and separate lit and unlit banks. No per-window render targets are allocated. The recessed LEDs and occupied night panes use luminance above the bloom threshold. The other surface shaders limit highlights so the sky and sunlit plaster stay out of bloom. Faded storeys do not receive screen-space AO. The model includes two static vehicles. The east road is clear of the former neighbouring block.

## Check the elevations

Open the day frames in `public/orbit/` for repeatable angles. They are rendered from the live model. The orbit snapshots use the original interactive lens. Use the separate comparison cameras below for an overlay at the exact reference resolution.

| Reference | Frame | What to compare |
| --- | --- | --- |
| NORTH | [day-2.webp](public/orbit/day-2.webp) | Count eleven balcony rows above Ground. The broad clay fin is on the left wing. The right wing has two round columns behind its rails and two clay fins at the corner. |
| WEST SIDE | [day-8.webp](public/orbit/day-8.webp) | Each tower has one stack of rounded terracotta boxes on its west face. Both stacks are south of their wing centres. The four white-framed gallery bays have recessed pale grey blades and alternating planted bands. |
| NORTH WEST | [day-5.webp](public/orbit/day-5.webp) | Check the staggered screens on both towers, the curved slab returns and the timber soffits visible below them. No piers connect the planter boxes. |
| NORTH EAST | [day-0.webp](public/orbit/day-0.webp) | The nearer east face has the staggered planting. The rear east face has the repeated boxes and open rails. |
| GATEWAY VIEW 1 and 2 | Zoom in from each side of the north entry | Check the canopy near the first slab line, the clear opening over the cabin and barriers, and the enclosed Ground level. |

On both west faces, floors 1 and 2 have short screens beside the boxes. A taller curtain spans 3–4, a narrow curtain spans 5–6 with an additional short screen on the nearer fifth floor, and the next tall curtain spans 7–8. A broad band runs along 9 and the top screen continues to the parapet. Select 3, 5, 7 or the top floor and dismiss it to check that a split screen moves with its owners and rejoins cleanly.

The CAD labels give 6 ft 6 in (1.9812 m) of balcony projection. The slab fascia is 0.82 m, the wood soffit is 0.20 m deep, the light grey guards reach about 0.98 m and the balcony glazing sits about 1.88 m back. The core return walls have separate punched openings. The gate has an LED reveal, rounded supports with different footprints, a glazed security booth and two boom arms.

## Measure against the renders

The six untouched WebP inputs are in `public/reference/`. They are read by the comparison script only. They are never used as a model texture, background, overlay in the viewer or substitute for a failed render. After `npm ci`, build an offline viewer and set `BROWSER_PATH` to a WebGL 2 capable Chromium executable.

```sh
npm run preview:offline
export BROWSER_PATH="/path/to/chrome"
npm run compare:renders -- --site="/path/to/Serilingampally-Step1.2.html" --out=comparison/before
npm run compare:renders -- --out=comparison/after
```

The previous standalone file is only required to reproduce the baseline. The default input is `preview/Serilingampally.html`. Alternatively use `--site=http://localhost:3000/` with the development or production server. To sample one or more cameras use `--views=NORTH,WEST_SIDE`. Use `--reuse` to analyse saved screenshots again. Choose separate output folders for partial runs.

Each run uses a new browser page with `?quality=low&inspect=1`, the fixed Day lighting and the existing capture function. Only the rendered colour buffer is saved. Both builds use the same level camera positions, off-axis projection and railing detail setting for each view. These six survey presets are independent of orbit navigation. Positions and targets are in metres, ordered X, Y, Z. The field of view is vertical. The principal point is in pixels from the upper left. A shifted lens preserves parallel verticals without a post-capture warp.

| Preset | Position | Target | FOV | Principal point | Main alignment checks |
| --- | --- | --- | --- | --- | --- |
| NORTH | −0.77, 2.07, 55.15 | −1.12, 2.07, 15.15 | 71.16° | 844, 1014 | Both eleven-level stacks, central blade, broad front fin, canopy and lamp arms |
| WEST_SIDE | 50.25, 1.03, 0.30 | 10.25, 1.03, 0.50 | 67.61° | 970, 1010 | Box stacks, garden starts, gallery jambs, parapets and side wall |
| NORTH_EAST | −34.79, 1.57, 51.89 | −5.96, 1.57, 24.16 | 68.42° | 1075, 1066 | Near rounded corner, broad blade, rear planter line, street corner and canopy |
| NORTH_WEST | 42.43, 1.11, 43.24 | 11.75, 1.11, 17.57 | 69.82° | 986, 962 | Front fins, two west stacks, recessed return and road corner |
| GATEWAY_VIEW_1 | 12.31, 0.78, 36.07 | −17.91, 0.78, 9.86 | 61.48° | 891, 581 | Canopy tips and supports, cabin, barrier, fence, pavement and first slabs |
| GATEWAY_VIEW_2 | −23.90, 1.18, 40.99 | −3.18, 1.18, 6.78 | 65.24° | 993, 663 | North-east corner, first three balcony lines, supports, canopy front and kerb |

The fitted values in `scene/viewpoints.ts` carry more precision. The fit uses the projected roof and slab heights, fin centres, planter axes and gate corners. The kerb and lights provide secondary checks. A single site layout is used across all six cameras.

### Read the results

The command prints a table and writes `scores.csv`, `scores.json` and per-view JSON, including polygon vertices, projection data, draw counts, edge counts, precision and recall. Each view has a WebP screenshot, a reference/model pair, a 50% overlay and an edge comparison. Pale grey indicates edges with a nearby match. Coral marks unmatched reference edges and cyan marks unmatched model edges. The image comparisons include the surroundings even outside the scoring masks.

The script smooths luminance twice, uses Sobel gradients with non-maximum suppression and compares edges in both directions with a two-pass chamfer distance. Tolerance is 0.3% of the image diagonal rounded to a pixel, about 6–7 px here. The score is 100 times the harmonic mean of model precision and reference recall. A score of 100 means every detected edge in that region has a nearby counterpart. It can still conceal several pixels of displacement. Materials, shadows, vegetation and compression also affect edge detection.

Masks are fixed to the supplied images. Left and right mean image space. The obliques measure the visible inner return in the narrow core mask. The core strip is occluded or outside the two entrance crops and is reported as N/A. Review the overlay at full size to check slab, fin, planter and canopy drift. A score alone cannot approve an elevation.

### Compare with Step 1.2

See [the Step 7 north comparison](qa/step7/north-comparison.jpg). Earlier reference checks include [the original north elevation](qa/North-comparison.jpg) and the six camera scores [before](qa/before.csv) and [after](qa/after.csv). The historical `Stilt` column in the unchanged tool covers Ground and the canopy. The reference shows the former base design, so geometry changes in this mask are expected.

## Measurement basis

`full.pdf` labels its typical floor drawing “2nd to 11th floor”. Its area labels agree with `ALLFLOORS.pdf`. The project uses these areas for all eleven levels and keeps the existing group numbers 1–11. See the separate Ground and parking notes in [ASSUMPTIONS.md](ASSUMPTIONS.md).

The 10 ft corridor measures 93.6 drawing units on a 1300-unit-wide page. Applied to the outer slab outlines, that gives a wing width of 15.32 m, a gap of 11.58 m and depths of 17.16 m (NW), 18.43 m (NE) and 16.92 m (both rear wings). The north-east nose projects about 1.27 m beyond the north-west nose. The fitted pitches in NORTH are about 81.8 and 79 px. The west stacks give about 78–79 px. The 3.21 m storey, 6.31 m first-floor datum, 1.405 m roof parapet and 1.83 m fin crown use those proportions. The resulting nominal white parapet height is about 43.03 m. The floor datum is inside the fascia. Its bottom is 0.45 m below the datum and the deck edge is 0.37 m above it.

Daylight samples in the source images vary with exposure. Representative median sRGB patches in NORTH are (182, 130, 100) on the broad blade, (213, 214, 209) on the slab and (47, 15, 2) in the shaded timber. WEST_SIDE gives (195, 146, 117) on a planter and (221, 221, 219) on the white slab. Thin rail and louver pixels mix the metal with the shadow behind it. The material multipliers target the requested muted peach near (172, 129, 103) in rendered light. These are shaded output colours.

## Inferred details

- The first-floor horizontal outline, south-facing windows, openings, fin returns, rear balcony terminations, hidden sides of planters, any planting on unseen returns and unshown east-facing or internal surfaces follow the visible wings and the single plan. The CAD does not define every level’s elevation.
- The unseen core walls, lift and stair enclosures, landing depth, 0.66 m offset of the north screens, steps, shafts, corridor back walls, lobby hood and internal shading behind the gallery are schematic. Furnished plans and interior photographs are shown in an aligned HTML overlay.
- The visible roof amenities come from the Blender scene. The deck-to-structure alignment and web lighting are visual approximations. The Blender scene supplies the pool edges and deck elevations.
- Edge radii, inset depths, pier sections, guard and louver spacing, joint locations, curtain depth, unseen faces of the gate, cabin internals and barrier mechanisms are inferred from perspective. Colour, reflection, shadows, sky and plant shapes vary with the renderer.
- The side and rear boundary finishes, road continuation, median ends, kerb heights, lamp spacing, palms, hedges, tree line, skyline and hidden elevations are estimates. The two vehicles are simplified static models. They use one position each even where the reference scenes show different positions. People and transient traffic are omitted.

## Run the project

Use Node 22 or 24 with npm. From this directory run the following commands.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production run, stop the development server and use the following commands.

```sh
npm run typecheck
npm test
npm run build
npm start
```

For Vercel, import this directory as the project root with the Next.js preset. Use the standard install, build and output settings. No environment variables, external fonts, CDN texture links or database are required for the procedural version. The app uses the Next.js 15 App Router, TypeScript, React Three Fiber, drei, Three.js, Zustand, Framer Motion, Tailwind CSS and a local shadcn/ui button.

## Review floor selection

1. Hover over a balcony on the north side. Its entire storey and the corresponding floor button should highlight. Drag or pinch across the tower to confirm that navigating the camera never selects a level.
2. Click floor 7 on the building or press **7** in the glass selector. The camera glides to that storey. Floor 7 stays opaque and floors 1–6 stay at their original heights. Floor 8 lifts 13 m, with another 1.8 m of separation for each successive upper level, including the terrace. All other levels fade to 15%.
3. Hover a flat or its label. The card gives area, type, facing, sample status and sample price. Open the apartment to check its gallery. A3 has eleven photos, and A1, A2 and A4 have eight each. The current sample schedule is below.

| Floor | Type | A1 · SW | A2 · NW | A3 · NE | A4 · SE |
| --- | --- | ---: | ---: | ---: | ---: |
| 1–11 | Typical | 2,788 sft | 2,826 sft | 3,037 sft | 2,790 sft |

4. Press **↑** and **↓** to move between levels, including during a transition. Switching levels in a plan or photo retains the flat. Rotate while the exterior camera approaches to take control. **Ground** lifts all upper floors and shows the common zones. **Terrace** opens the roof camera.
5. From a level, press **Esc**, click the background or use **×** to restore the previous camera and whole building. **Reset** or **Home** restores the initial view. Check the original balcony materials, terrace height, shadows and day/night appearance.
6. On mobile, tap the building or the **Floors** button at the bottom. Choose a level in the sheet and tap any of the four furnished apartments or labels for details. Use **×** or **View entire building** to leave the selection.

All availability and rupee prices are fictional test values. Each image uses a traced boundary for pointer events. Refer to the original drawings for surveyed dimensions.

### Navigation and diagnostics

- In the tower view, drag with a mouse or one finger to orbit. Use the wheel, pinch, or + and − to zoom. Right-drag or slide two fingers vertically to change the height of the point of interest. The compass faces the north elevation, **←** and **→** rotate, and **Shift + ↑/↓** tilts. The square icon switches full screen where supported.
- Toggle Night to check the sky, windows, canopy, streetlights and soffits. Switching lighting while a floor is selected should preserve the current selection.
- Append `?stats=1` and rotate continuously for a frame-rate, draw-call and pixel-ratio sample. Step 2.5 measured 298 calls on low, 305 on medium and 313 on high in Chromium with SwiftShader. Step 1.2 measured 284, 291 and 299 calls respectively at rest from the same home camera. See [QA](qa/QA.md) for conditions and timing. These software-renderer measurements do not establish an accelerated-device frame rate. Counts include the full-screen passes. A shadow refresh after an exploded-view change can temporarily add shadow draws. The visible overlays add four calls, with some variation from frustum culling and the railing detail switch. Test 60 fps on an accelerated device at the target viewport using the production build. The viewer stops rendering at rest.
- With WebGL 2, append `?inspect=1&stats=1` to access the renderer, scene, camera, Zustand store and invalidation function. Check `window.tower.quality` for the selected tier and `window.tower.moving` for the motion state. Run the following lines in the browser console. Wait for the springs to settle before each call to `review()`.

```js
const {scene, gl, store, invalidate} = window.tower
const levels = scene.getObjectByName("Residences").children.filter(g => g.userData.kind === "floor")
function review() {
  console.table(levels.map(g => {
    const surface = g.getObjectByName("Floor slabs").material
    return {floor: g.name, y: g.position.y, alpha: surface.opacity, transparent: surface.transparent}
  }))
  console.log(gl.info.render.calls, store.getState().selectedFlat)
}
store.getState().selectFloor(7)
// Once settled, inspect 7 at 1.0 and the other residential levels at 0.15.
review()
store.getState().clearSelection()
// Once settled, check that all residential floors are opaque and at their original heights.
review()
```

Manual geometry edits require `gl.shadowMap.needsUpdate = true` and `invalidate()`. The selection animation handles both automatically. Each storey owns one clone per distinct finish, sharing its PBR maps, shader hooks, geometry and instanced batches. Only faded levels switch into the transparent pass. Separate non-rendered picking bounds move with their floor and keep small railing gaps clickable.

## Data and scale

| File | What to edit |
| --- | --- |
| `data/project.ts` | Project, site, road and core specifications, FLOOR_COUNT, MODEL_URL and dimensions |
| `data/flats.ts` | Shared asset registry, sample availability, INR amounts and status colours |
| `data/floorplates.ts`, `data/levels.ts` | Shared footprints, area schedules, levels, and optional sales overrides |
| `data/flats/` | Per-flat asset data and hand-edited hotspot coordinates |
| `data/common.ts`, `data/basement.ts`, `architecture/common.ts` | Ground zones and plan traces, basement footprints and model assembly |
| `data/facade.ts` | Per-wing, per-face and per-floor balcony run starts, lengths, depths, piers, planter centres, garden runs, cladding fins and gallery bands |
| `lib/viewer.ts`, `components/Levels.tsx` | Selection state, level controls, tooltips and mobile sheet |
| `architecture/selection.ts`, `scene/Selection.tsx` | Cloned material bindings, spring targets and on-demand updates |
| `scene/picking.ts`, `scene/volumes.ts` | Pointer gestures, raycasts, camera projection and label placement |
| `architecture/tower.ts` | Named storey groups, core, lift banks and stairs |
| `architecture/facade.ts` | Balcony profiles, cladding, openings, gallery, louvers and hanging curtains |
| `architecture/podium.ts` | Tower crown and live Blender terrace attachment |
| `architecture/site.ts`, `architecture/street.ts` | Drive, walls, entry gate, lights, road, trees and contextual massing |
| `architecture/geometry.ts` | Shared rounded profiles, guardrails and per-assembly instancing |
| `architecture/materials.ts`, `architecture/finishes.ts` | Surface maps, procedural material shaders, planting, sky reflections and lighting response |
| `scene/quality.ts`, `scene/Finish.tsx`, `scene/Performance.tsx` | Device defaults, post-processing, frame capture and whole-frame stats |
| `scene/World.tsx` | Procedural or glTF assembly, shared site and railing detail switch |
| `scene/viewpoints.ts`, `scene/Camera.tsx`, `scene/Environment.tsx` | Camera targets, cache angles, orbit limits, adaptive resolution, HDR lighting and shadows |

Each residential floor shares one layout and area schedule. A2 and A3 face north. A1 and A4 face south.

The model uses metres, Y up, +Z north and +X west. The origin is at the site centre at street level. The corridor is 3.048 m wide. The site includes 8 m of drive beyond the nominal slab edges and roads of 40 ft on the north and 30 ft on both sides. All measurements inferred from the renders are visual approximations. Core and roof features are exterior representations. There are no surveyed boundaries, working lifts or detailed apartment interiors.

### Reading the facade schedule

Use `facade.NW.W[number - 1]` for a residential level on the north-west wing’s west face. Measure horizontal offsets south from the north edge on east and west faces, and west from the east edge on north and south faces. Each west box is 3.27 m wide and centred 9.19 m from its balcony run start. The run starts are 2.35 m and 0.72 m from the respective north edges to allow for the different end blades. Corresponding boxes and curtains translate about 27.11 m along Z. The near stack also has the short fifth-floor panel visible beside the narrow two-storey curtain. A garden’s `floor` is its lowest level, `start` and `width` are metres along the face, and `length` is in storeys. A parapet return belongs to the terrace. The floor meshes use adjacent slices of the same vine texture to keep the curtains continuous. Gallery bands use cell widths measured from the north jamb.

## Blender replacement

Export the building as a Y-up, metre-scale GLB with Ground, basements and terrace. Exclude the separate site, entry canopy, roads and lights. Place the centre at the origin with the north facade toward +Z. Parent everything on each floor under one Blender Empty named `Floor_01` through `Floor_11`. Name the other groups `Ground`, `Basement_01`, `Basement_02` and `Terrace`. Preserve these names and the same wing dimensions, level heights and axes in the export. Matching groups are raycast directly. Adjust `data/project.ts` if the volume envelopes or floor heights change. Put the GLB in `public/models/`, set the variable below in `.env.local` or Vercel, and restart or rebuild.

```dotenv
NEXT_PUBLIC_MODEL_URL=/models/residences.glb
```

The glTF scene inherits the viewer lights, orbit, site and metadata from matching level names. Supply authored PBR materials in the GLB. The procedural emissive window pattern applies only to the procedural model. An unset or empty variable restores it. A local uncompressed GLB avoids external decoder requests.

## QA and optional offline files

Run `npm test` to check the generated facade, level names, materials, animations, inventory and store. To exercise actual pointer and emulated touch events with Chromium, first build the offline viewer. Set `BROWSER_PATH` to the executable path for a local WebGL 2 capable Chrome or Chromium.

```sh
npm run preview:offline
BROWSER_PATH="/path/to/chrome" npm run test:browser
```

For a repeatable comparison use the two standalone builds on the same machine. Set the Chrome path and the location of the original Step 1.2 HTML. The script warms up both builds, runs the same orbit in one browser, and reports elapsed fps, mean pixel ratio, active calls and resting calls. It checks for a draw increase or frame-rate loss greater than 10%. Use the GPU name in its output to confirm hardware acceleration before assessing the 60 fps goal.

```sh
BROWSER_PATH="/path/to/chrome" BASELINE_PREVIEW="/path/to/Serilingampally-Step1.2.html" node tests/performance.mjs
```

The default benchmark is 120 measured frames at 1280 × 800 with device scale factor 1. Set `BENCH_WIDTH`, `BENCH_FRAMES` or `QUALITY` to change the test. Without a baseline it reports the current version alone. A SwiftShader run is a software comparison and cannot establish laptop GPU throughput.

The self-contained HTML build bundles the React viewer and both image sizes. Open it in a browser with JavaScript enabled. With WebGL 2 disabled the default model uses 24 pre-rendered azimuths for each lighting setting, with horizontal drag, pinch, wheel, zoom, compass and reset. The no-WebGL fallback draws the same apartment and Ground images. It uses a software depth buffer for the passage and parking decks. It supports Ground, parking and apartment picking. Selected photographic floors support two-axis rotation in both renderers. The tower overview needs WebGL 2 for vertical orbit and live scene diagnostics. The cache is bypassed when using a custom model.

The material maps and Radiance HDR sky are generated locally by `npm run materials`. They are already included. Regenerate both sets of orbit frames after changing the floor count, elevation, camera or materials. The render script uses the low tier and checks that the preview contains the attached roof and eleven residential floors before writing any frames. The last command embeds the refreshed images in the standalone file.

```sh
npm run preview:offline
BROWSER_PATH="/path/to/chrome" npm run render:views
PORTRAIT=1 BROWSER_PATH="/path/to/chrome" npm run render:views
npm run preview:offline
```

The scene uses static soft-shadow maps, demand rendering, shared buffers, instanced meshes per floor, and a lower-detail railing profile at distance. Refresh the shadow map and invalidate the frame after changing geometry. The bundled Manrope font is supplied under the license in `public/manrope-license.txt`.

## Step 10 A3 workflow
`incoming/Flat-A3-24mm.blend` and `incoming/Flat-A3-24mm (1).pdf` are the user-supplied source assets. To regenerate the web-ready model and gallery:

```sh
blender -b 'incoming/Flat-A3-24mm.blend' --disable-autoexec -P scripts/export-a3.py -- /tmp/a3raw.glb
gltfpack -i /tmp/a3raw.glb -o public/a3-live/model.glb -c -vp 16 -kn -km -si 0.62 -se 0.0005 -sp
python scripts/a3-media.py 'incoming/Flat-A3-24mm (1).pdf'
npm run preview:offline
```

Select any floor from 1 to 11 then A3, and drag to orbit the supplied model. Geometry-based room/amenity markers open the original supplied render. Use Esc to return to the same view. The A3 furnished plan, original dimensioned plan and side-card photo list remain accessible. Select Terrace to zoom into the existing rooftop geometry and orbit freely at any heading.
