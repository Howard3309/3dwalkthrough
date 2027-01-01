# Step 18 · Architectural lighting

Extended the approved pilot across all 44 flats, residential passages, all Ground areas and both parking levels. Registered night layers now follow plans and site views. Fixed Full plan lighting on touch screens. The terrace remains unchanged. See [STEP18-LIGHTING.md](STEP18-LIGHTING.md) and [the release file inventory](qa/step18/release/inventory.txt).

# Step 17 · Cinematic presentation

The starting point is Serilingampally-Step16-Night.zip, SHA-256 7ba7e0011d547a13b6fd9663eb2e02cf1c10aeec311609d707a10b03c20774ce. The original remains a separate recovery point. No new npm packages, hosted services, sales features or guided tour were introduced. The full file inventory is in qa/step17/changes.md.

## 0 · Baseline

Production and standalone builds, the original unit suite, input inventory and fixed views establish the comparison. tests/step17-compare.mjs records the selected camera, texture estimate and renderer counters. The paired screenshots use the same viewport, lens and route inputs. PERFORMANCE.md describes timing limits.

## 1 · Exterior

architecture/materials.ts and architecture/finishes.ts refine terracotta colour by panel and course, joints, contact shading, plaster grain, metal reflectance, timber soffits and angle-dependent glass response. The glazing uses the prefiltered environment and pane variations. The structural schedule, curtain cuts, rails and building dimensions are retained.

## 2 · Site

architecture/site.ts adds oblique foliage layers for steep angles, thins distant trees and layers grasses along kerbs. architecture/street.ts refines the vehicles. Asphalt, wheels and bodywork use architecture/materials.ts and architecture/finishes.ts. These are visual changes within the existing site and skyline.

## 3 · Day and night

scene/Environment.tsx coordinates sky, haze, sunlight, ambient light and the reflection environment over about 1.25 seconds at normal frame rates. scene/World.tsx attaches a single batched fixture mesh to the existing roof. architecture/evening.ts and data/roof-lighting.json use the coordinates of the supplied evening scene generator for festoons, lanterns and floating lights. The pool shader perturbs reflected light during active frames. The gym, deck and garden use emissive lighting. The original 15 morning and 15 night images are unchanged.

## 4 · Interiors

scripts/contact.mjs rasterizes the registered GLBs into eight local contact maps. data/contact.json stores origins and coverage. public/maps/contact-*.webp holds the resulting fields. scene/surfaceDetail.ts applies occlusion, timber grain, stone veins and varying surface response to the original geometry through scene/spatial.ts, scene/commonModel.ts, scene/parkingModel.ts and scene/World.tsx. An early shader compilation error exposed a read of metalness before initialization. The shader now executes after normal and metal initialization and tests/cinematic.test.ts guards that order.

## 5 · Movement and selection

scene/cinema.ts and scene/Camera.tsx add a skippable session reveal, short-arc interpolation, a coordinated perspective and floor lens transition and immediate controls for reduced motion. Existing per-level springs remain. scene/spatial.ts adds the warm edge, 60% peer brightness on hover and a spring to 15% peer opacity on selection. scene/Finish.tsx uses a temporary camera for calibrated terrace shots, restores the live camera and avoids drawing through an opaque photo. components/Viewer.tsx and components/PhotoViewer.tsx expose Skip intro and the gallery fade.

## 6 · Interface

app/globals.css refines surfaces, typography, selected states, gallery spacing and compact controls. components/Viewer.tsx uses asset counts and error recovery. components/Levels.tsx identifies demonstration availability alongside sample prices. components/ResponsiveImage.tsx and components/PhotoViewer.tsx give failed photos a retry action.

## 7 · Touch and resizing

components/PhotoViewer.tsx and app/globals.css add a reversible photograph-only view, short landscape layouts and more generous touch targets. scene/terraceProjection.ts and scene/spatial.ts separate close projected targets while keeping surveyed polygons. scene/Camera.tsx reserves vertical room for the lower controls on short landscape displays.

## 8 · Loading and rendering

scene/deckCache.ts, scene/World.tsx and components/Viewer.tsx load residential, Ground and parking model groups on first use, share those groups across subsequent visits and offer retry. scene/Selection.tsx preserves structural transforms across loads and throttles shadow work during movement. scene/lowBatches.ts and scene/staticSite.ts extend batching without changing floor ownership. scripts/standalone.mjs compresses embedded models, expands each into a reusable local URL on first access, and retains one WebP per image size where the site also provides AVIF. lib/images.ts and components/ResponsiveImage.tsx choose the corresponding offline format. The hosted site keeps both. Local files do not depend on a CDN.

## 9 · Architectural checks and delivery

scripts/verify17.py repeats PDF registration and marks repeated parking symbols. scripts/integrity17.py checks the archive inputs against the original ZIP. tests/cinematic.test.ts adds regression coverage. The step17-prefixed browser scripts in tests cover fixed-pose comparisons, offline orbit, spatial and fallback paths, multi-touch, terrace image switching, resize and focus mode. Some adapt earlier project checks to keep this release's evidence separate. No historic unit test was disabled. The QA ZIP contains the verification evidence. tests/step17-retry.mjs injects an invalid image to check offline recovery. tests/step17-review.mjs verifies the local comparison index, all paired image dimensions and route camera differences.

## Step 17 file inventory

Compared byte for byte with the original release. Generated build directories and QA evidence are excluded. No original source or asset files were removed.

### Modified

- `ASSUMPTIONS.md`
- `CHANGELOG.md`
- `README.md`
- `app/globals.css`
- `architecture/finishes.ts`
- `architecture/materials.ts`
- `architecture/site.ts`
- `architecture/street.ts`
- `components/Levels.tsx`
- `components/PhotoViewer.tsx`
- `components/ResponsiveImage.tsx`
- `components/Viewer.tsx`
- `lib/images.ts`
- `scene/Camera.tsx`
- `scene/Environment.tsx`
- `scene/Finish.tsx`
- `scene/Selection.tsx`
- `scene/World.tsx`
- `scene/commonModel.ts`
- `scene/lowBatches.ts`
- `scene/parkingModel.ts`
- `scene/spatial.ts`
- `scene/staticSite.ts`
- `scene/terraceProjection.ts`
- `scripts/standalone.mjs`

### Added

- `PERFORMANCE.md`
- `architecture/evening.ts`
- `data/contact.json`
- `data/roof-lighting.json`
- `public/maps/contact-A1.webp`
- `public/maps/contact-A2.webp`
- `public/maps/contact-A3.webp`
- `public/maps/contact-A4.webp`
- `public/maps/contact-basement-2.webp`
- `public/maps/contact-basement.webp`
- `public/maps/contact-ground.webp`
- `public/maps/contact-roof.webp`
- `scene/cinema.ts`
- `scene/deckCache.ts`
- `scene/surfaceDetail.ts`
- `scripts/contact.mjs`
- `scripts/integrity17.py`
- `scripts/verify17.py`
- `tests/cinematic.test.ts`
- `tests/step17-compare.mjs`
- `tests/step17-journey.mjs`
- `tests/step17-keys.mjs`
- `tests/step17-retry.mjs`
- `tests/step17-review.mjs`
- `tests/step17-sizes.mjs`
- `tests/step17-smoke.mjs`
- `tests/step17-startup.mjs`
- `tests/step17-step12-fallback.mjs`
- `tests/step17-step12.mjs`
- `tests/step17-step13-touch.mjs`
- `tests/step17-step15-night.mjs`
- `tests/step17-step15.mjs`


---

# Serilingampally · Step 16

## Terrace at night · 30 December 2026

- Rendered the 15 matched cameras of the Terrace B night scene. Added party guests, lanterns, string lights and floating pool lights. Included a separate editable scene and a reproducible [render workflow](scripts/evening/README.md).
- Connected every terrace photo and thumbnail to the building lighting control. The photo viewer can switch Day and Night at the current camera without leaving the gallery or resetting zoom.
- Kept the morning originals, level selector, live roof, 11 hotspots, fallback plans and all other galleries. The plan remains the first slot.
- Extended the terrace unit, asset, desktop and touch checks to exercise both complete camera sets. See [all changed paths](qa/step16/changes.md) and [verification](qa/step16/README.md).

# Serilingampally · Step 15

## Terrace B and morning gallery · 29 December 2026

- Replaced the roof on the tower and in the orbiting terrace view using the supplied low-planting Blender file. The gym framing and tinted glass, pool overflow, shallow basin, equipment, decks, lift lobby, planting and lawns come from this file.
- Replaced all prior terrace photos and thumbnails with the 15 supplied morning WebPs and new navigation thumbnails. The new Full plan and software cutaway come from the day and night scenes. Rebuilt the 96 day and night exterior orbit frames.
- Mapped eleven clickable amenity footprints in Blender coordinates. Both roof views use the same footprints. Nearest-hit selection handles oblique rays across the raised features. Nearby labels separate without moving the hit areas.
- Kept the gym hover active when the pointer crosses from the canvas to a roof marker. Improved night contrast and moved the mobile terrace card clear of Full plan. Pulled the opening camera back slightly on wider screens to clear the lower controls.
- Updated the roof batch test, gallery and coordinate tests, and only the Terrace entry of the structural snapshot. Added an offline asset check and a browser exercise covering the new gallery, orbit and fallback.
- See [complete file changes](qa/step15/changes.md) and [verification](qa/step15/README.md).

# Serilingampally · Step 14

## Ground, Basement 01 and Basement 02 · 29 December 2026

- Recounted the parking outlines and all associated dashed paths. Two overplotted locations explain the difference between 39 symbol blocks and 37 positions. The discrepancy with the printed schedule remains open.
- Registered both plans using the lift interiors, stair extents and ramp mouth. Kept the Ground datum fixed. The two basement origins moved together by approximately 0.003 m east and 0.027 m north in model coordinates. The sheets are NTS.
- Rebuilt the shared shaft walls, door openings, four flights and two landings. Aligned the ramp edges, mouths and centreline. The sloping slab keeps the drawn footprint at both its upper and lower surfaces. Preserved separate southern extents and stair entrances.
- Updated the three editable Blender scenes, compressed web assets, schematic representations and hover geometry. The other levels and gallery assets are unchanged.
- Updated the Ground and parking freeze data in `tests/ground.json`. The stilt test checks the stair flights against their drawn extents. Added native, compressed scene and drawing checks, and expanded the existing browser test with Ground rotation and hover targets. Routed screenshots to a separate review folder.
- Added [the overlay viewer](qa/step14/Alignment.html), [test evidence](qa/step14/README.md) and [a file-by-file list](qa/step14/changes.md).

# Serilingampally · Step 13

## Basement 01 and 02 · 28 December 2026

- Built two independent editable Blender cutaways from the shared CAD drawing. Each contains 37 cars with marked bays, 52 pier traces, the two-way ramp, two lifts and two staircases. The two levels use the same drawing and different car paint assignments.
- Added the two compressed web models to both the website and offline viewer. Each selected deck uses a single merged visible mesh, 42 separate picking targets, spring lift and dimming, with depth cleared after the raised levels. An additional rendering of Basement 01 follows its existing lift when Basement 02 is active.
- Brought the existing orbit, zoom, pan, quarter-turn and reset controls to parking, including touch layouts. Retained the architect’s drawing, shared gallery, existing deep links and software view.
- Added a local comparison tool with registered Blender plan views, native scene checks, browser and regression tests. The [complete file list](qa/step13/changes.md) compares this archive with Step 12.

# Serilingampally · Step 12

## A1 and Ground · 27 December 2026

- Built editable A1 overview, A1 interior and Ground scenes from the plan sources. Added Blender generators, a Meshopt conversion script and native camera proofs.
- Wired the southwest A1 apartment into the existing floor lift, 360° orbit and gallery controls on all 11 floors. Its eleven room targets reuse eight photographs. A1 deep links now open the live model in WebGL. The explicit plan link still opens the furnished plan.
- Replaced the live Ground photo overlay with a north-up 45° model. Selection uses the surfaces of the actual mesh and the stilt polygons. The directory and model share the same zone ID, highlight and photo route. The other floors, roof, basements and galleries keep their existing assets.
- Added the new GLBs to the offline packer and checked embedded media. Expanded the spatial and URL tests, updated the Step 11 and roof browser readiness checks and added native source and offline browser checks for Step 12.
- [All changed paths](qa/step12/changes.md) · [Checks and screenshots](qa/step12/README.md) · [Assumptions](ASSUMPTIONS.md)

# Serilingampally · Step 9

## 3D roof on the opening tower · 26 December 2026

- Attached the optimised Blender roof to the existing Terrace level at load. Removed the previous pool, loungers, grass panels, parapet and central room placeholders. Retained the building slabs, soffits, planters and exterior finish.
- Lowered the roof landing screen and shortened the inside of the narrow northeast roof fin where they intersected the pool. All eleven residential snapshots match Step 8. Ground and both basement geometry checks still pass.
- Raised the opening camera so the pool and garden wings are visible together. The roof inherits level selection, hover, night lighting and lift/fade. The selected photo overview, four pins, gallery and floor controls stay in place.
- Embedded the GLB in the offline export. Refreshed the day and night orbit cache, with separate portrait views for narrow screens. No new runtime dependencies.
- Added Blender conversion, browser checks, pool clearance and material tests. Updated the terrace entry in the structural baseline and added portrait cache validation. See [verification](qa/terrace3d/README.md) and the [file manifest](qa/terrace3d/changes.md).

# Serilingampally · Step 8

## Terrace and free floor orbit · 26 December 2026

Based on the Step 7 Rotate project. All 11 residential layouts, status data, structural geometry, tower artwork, common-area renders, flat galleries and parking remain in place. No dependencies were added.

- Added the supplied ten photographic views, registered roof cutouts and thumbnails in `public/terrace/{day,night}`. The preparation script retains the originals. The offline build embeds WebPs for both modes.
- Added four clickable roof locations, a full north-up plan, a day/night gallery switch that preserves the view, deep links, compact phone markers and keyboard shortcuts.
- Residential, Ground and Terrace use continuous azimuth and vertical tilt at the tower drag sensitivity. Removed release snapping and the Ground-only rotation lock. The camera, photos and hit areas share one projection as the rest of the building lifts or fades. A single input handler replaces synthetic Ground events and distinguishes taps from drags even when the floor button loses focus.
- Updated `tests/step7.test.ts`, `tests/step7.mjs`, `tests/orbit-360.mjs`, `tests/rotation.mjs` and `tests/photo-states.mjs` for the new tilt, heading and drag sensitivity. Added terrace asset, URL and camera registration tests plus touch and fade regression scripts. See [QA notes](qa/terrace/README.md) and [assumptions](ASSUMPTIONS.md).
- [File manifest](qa/terrace/changes.md) lists changed paths relative to the original archive.

## Serilingampally · Step 7 · 3D floor and parking selection

## Residential rotation and alignment · 22 December 2026

- `scene/angled.ts` maps the four traced edges of each supplied photo to the existing flat footprint. `scene/residentialView.ts` supplies one parallel projection for the passage, floor, photos and labels. The layout reserves space for the compact toolbar and hover card.
- `scene/Camera.tsx`, `scene/projected.ts` and `scene/OrbitFallback.tsx` share the same residential bearing and fitting rules. Ground stays fixed. The tower and parking use the original perspective controls.
- `lib/photoView.ts`, `lib/viewer.ts` and `scene/photoGestures.ts` track heading independently of zoom and pan. Horizontal drag turns freely and settles to a cardinal direction within 3°. Shift-drag, right-drag or two fingers pan. A touch that opens a plan cannot also click through to a newly mounted room pin.
- `components/Levels.tsx` and `components/Viewer.tsx` provide quarter-turn buttons, a heading reset and updated hints. `scene/volumes.ts` anchors labels at the inner edge of each wing. `scene/picking.ts` keeps residential clicks on the photo masks.
- `tests/step7.test.ts` checks the four registered outlines and the fixed elevation through a complete turn. `tests/orbit-360.mjs`, `tests/step7.mjs` and `tests/photo-states.mjs` now expect residential rotation. `tests/rotation.mjs` adds Floor 6 desktop, tablet and phone checks. See `qa/rotate/` for the captures.
- `README.md` and `ASSUMPTIONS.md` describe the controls and limits of rotating a single photo per flat. The original photo assets, floor assignments, furnished plans, room links and project dependencies are unchanged.

## Earlier release · Photo-only floor selection

- Residential levels 1–11 and Ground keep their original photo angle. The shared gestures pan and zoom an off-centre camera projection. Every label, image and hit region follows the same lens. **45°** resets the lens. Tower, parking, Full plan, furniture artwork, prices and galleries retain their existing sources.
- Each flat can load or retry independently. One image per flat stays in the DOM, with 1440 px as the default. Zoom triggers a 4096 px decode. The active Ground boundary uses an SVG outline without a second image. The passage and parking are the only pieces of section geometry. Their materials never use a photo weight.
- Flat hover moves 18 CSS pixels, dims neighbours to 0.60 and places the details beside or below the view. The picking outlines follow the cutout masks. A raised flat retains its bottom strip and a press on its top edge until the click completes or a drag cancels it.
- The former apartment pin view is no longer mounted. The `flat` and `plan` actions and `selectFlat` open the furnished plan. Bare apartment links and explicit 3D pin URLs are canonicalised to `view=plan`. Ordinary gallery URLs retain the selected photo.

### Changed files

- Added `lib/photoView.ts` and `scene/photoGestures.ts`. Updated `lib/navigation.ts`, `lib/viewer.ts`, `scene/Camera.tsx`, `scene/OrbitFallback.tsx`, `scene/projected.ts`, `scene/angled.ts`, `scene/renderFit.ts`, `scene/dollhouse.ts`, `scene/picking.ts` and `scene/volumes.ts`.
- Updated `components/AngledImage.tsx`, `components/Levels.tsx`, `components/SharedSpaces.tsx`, `components/Viewer.tsx` and `app/globals.css`.
- Updated `tests/orbit-360.mjs` for the fixed camera, pan, image count, resolution, hover and both display sizes. Updated `tests/step7.mjs` for fixed overview headings, parking rotation and direct plan selection. Updated `tests/step7.test.ts` for projection, lift, lens and canonical URL checks. Updated `tests/floor-motion.mjs` for a stationary sheet during tower motion and `tests/architecture.test.ts` for plan navigation when changing storeys. Added `tests/photo-states.mjs` for delayed and failed responses, retry, touch, unchanged camera controls elsewhere and legacy links.
- Updated `README.md`, `ASSUMPTIONS.md` and this changelog. Added [screenshots and verification](qa/photo-views/README.md). No new packages or asset changes.

The entries below describe older releases.

## Furnished renders throughout rotation

- Replaced the apartment and Ground model switch with one continuous image per flat or site. The tower, central core and parking geometry are unchanged. The individual plan and gallery routes, room images and project URLs are preserved.
- The opening view uses the supplied camera framing. Every subsequent rotation reprojects those same images. The inverse mapping drives the pointer targets. The fit calculation allows corners to clear the controls at diagonal angles.
- Updated `scene/angled.ts`, `scene/groundProjection.ts`, `scene/dollhouse.ts`, `scene/Camera.tsx`, `scene/Selection.tsx`, `scene/projected.ts` and `scene/picking.ts`. Added `scene/renderFit.ts`.
- Updated `app/globals.css`, `components/AngledImage.tsx`, `components/Levels.tsx`, `components/SharedSpaces.tsx` and `components/Viewer.tsx`. The original 4K masters are identical to the reattached set, so the existing image derivatives are reused.
- Updated `tests/step7.test.ts`, `tests/step7.mjs` and `tests/orbit-360.mjs` to check registration, persistent images, hover after rotation and gallery navigation. Added [new QA evidence](qa/renders-only/README.md) and refreshed this changelog, the README and assumptions. Older versions are documented below.

## 45° views and unrestricted orbit

- Added the four furnished renders to every residential selection and restored the existing Ground perspective. The camera and cutaway retain the original 3D assets during a drag and when viewing other sides. Added **45°** to return directly to the opening shot without clearing the selected floor. Removed the horizontal stop in WebGL and the software viewer.
- Clicking any apartment image or badge and pressing 1–4 now open the matching furnished plan. The eight photo targets, gallery, full plans, level switching and old 3D links remain available. Ground keeps 31 selections. The existing basements use the same full orbit and reset.
- Added `components/AngledImage.tsx`, `scene/angled.ts`, `data/angledGround.ts`, `scripts/angled-assets.mjs`, and the 1440 and 4096 px versions of A1, A2, A3, A4 and ground under `public/flats/angled/`.
- Updated `app/globals.css`, `components/{FloorPlans,Levels,ResponsiveImage,SharedSpaces,Viewer}.tsx`, `lib/{navigation,viewer}.ts`, `scene/{Camera,OrbitFallback,Selection}.tsx` and `scene/{cutaway,dollhouse,groundProjection,picking,projected,software,viewpoints}.ts`. The artwork uses the existing level motion. The site, structural geometry, gallery contents and individual plan layouts are unchanged.
- Updated `package.json` and added `tests/orbit-360.mjs` for actual camera headings and a full turn in each renderer. Updated `tests/step7.test.ts` and `tests/step7.mjs` for the northwest Ground view, single-step plan route, 4K sources, zone coverage and 3D handoff. Changed `tests/{cached,floor-boards,floor-motion,interaction,plans-live,showcase}.mjs` to expect the plan on the first flat click.
- Updated `README.md`, `ASSUMPTIONS.md`, this changelog and [browser evidence](qa/step7-360/README.md). Earlier notes below describe Step 7 before this update.

## What changed

- Extended the same tower builder to eleven residential storeys. Ground remains 6.31 m, the storey pitch remains 3.21 m and the terrace datum is 41.62 m. Preserved the ten lower exterior groups, including the broad garden band and the existing tenth-floor planting slice. The final screen, roof and parapet follow Floor 11. Updated camera, fog, shadow coverage, sample inventory, the URL range, reference framing and all 48 orbit images.
- Removed the single East neighbour batch of 440 instances including mass, end stair bay, reveals, window strips, mullions and bands. Removed its dedicated material and cut-away shader. There were no independent shadow casters or pick objects for this building. No additional adjacent block was present in the site, batching or environment code. Kept the security cabin, vehicular entry, canopy, cars, trees, roads and distant silhouettes, whose centres start at 162 m.
- Replaced the default apartment-image projection with a lazy reusable 3D section. Each flat uses up to four instanced primitive batches. The core has its own geometry. There are no added real lights. LevelMotion still drives the tower groups and cloned materials. Cutaway contents and hit regions are drawn only on demand. The optional overhead plan and photo assets remain intact. The low tier shares additional guard geometry. The software path rasterises actual triangles.
- Added focused apartment views, 0.6 m hover and illuminated edges, room markers projected from world coordinates and a direct photo return path. Ground keeps the same drawing register and 31 selections. The two parking decks share 37 marked car locations, two lifts, two stairs, columns and the direction-marked ramp. Basement 02 raises Basement 01 as a second translucent instance stream. Both use the original gallery and plan.
- See [how to supply individual GLBs](public/models/flats/README.md), [assumptions and open questions](ASSUMPTIONS.md), [test results](qa/step7/README.md) and [paired views](qa/step7/index.html). The standalone viewer and review can be rebuilt from the included sources.

## Deliberate test changes

| Files under tests | Reason |
| --- | --- |
| architecture.test.ts | Replaced the positive East neighbour assertion with a dedicated absence test. Retained entrance and canopy checks. |
| structure-freeze.test.ts, structure-freeze.json, fingerprint.ts, step6-floors.json | Regenerated only the residential and roof snapshot. Added a separate comparison against the ten original mesh fingerprints, including transforms, UVs and instance colours. Ground and basement snapshots stay unchanged. |
| showcase.test.ts, restore.mjs | Compare original motion rows through Floor 10 and check Floor 11 and terrace explicitly. Kept the original Step 1.2 baseline file. |
| typical.test.ts | Project and raycast actual flat centres at each level and verify the footprint corners fit. Removed the artwork homography dependency. |
| floor-boards.mjs, floor-motion.mjs, plans-live.mjs, interaction.mjs | Test eleven storeys, 3D markers, flat focus, camera movement and explicit entry into the optional plan. |
| cached.mjs, showcase.mjs | Enter Flat plan from the 3D view before checking existing plan and photo behaviour. |
| ground6.mjs, ground-motion.mjs, spaces.mjs | Check eleven lifted floors and roof, count only the 31 identified Ground hits, target the active parking geometry and keep new evidence separate. |
| elevations.mjs, metrics.mjs | Correct count and roof caption. Measure a direct Floor 11 URL and allow camera motion to settle before idle sampling. |
| step7.test.ts, step7.mjs | New data, model dispatch, anchor, parking, camera, hover, URL, parallax, gallery and low-tier checks. |

## Step 7 file register

This register compares the shipped source archive with Serilingampally-Step6-Ground.zip. Generated evidence and the orbit cache are included. The remaining historical entries below the register describe earlier versions.

### Project and tests

- Updated `ASSUMPTIONS.md`
- Updated `CHANGELOG.md`
- Updated `README.md`
- Updated `app/globals.css`
- Updated `architecture/facade.ts`
- Added `architecture/flatLoader.ts`
- Added `architecture/flatRooms.ts`
- Added `architecture/kit.ts`
- Updated `architecture/materials.ts`
- Added `architecture/sectionRooms.ts`
- Updated `architecture/selection.ts`
- Updated `architecture/street.ts`
- Added `components/FlatView.tsx`
- Updated `components/FloorPlans.tsx`
- Updated `components/Levels.tsx`
- Updated `components/SharedSpaces.tsx`
- Updated `components/Viewer.tsx`
- Updated `data/facade.ts`
- Updated `data/levels.ts`
- Added `data/modelIndex.json`
- Updated `data/project.ts`
- Updated `lib/navigation.ts`
- Updated `lib/viewer.ts`
- Updated `package.json`
- Added `public/draco/README.md`
- Added `public/draco/draco_decoder.js`
- Added `public/draco/draco_decoder.wasm`
- Added `public/draco/draco_wasm_wrapper.js`
- Added `public/models/flats/README.md`
- Updated `scene/Camera.tsx`
- Updated `scene/Environment.tsx`
- Updated `scene/OrbitFallback.tsx`
- Updated `scene/Selection.tsx`
- Updated `scene/cutaway.ts`
- Added `scene/dollhouse.ts`
- Updated `scene/groundProjection.ts`
- Updated `scene/lowBatches.ts`
- Updated `scene/picking.ts`
- Updated `scene/projected.ts`
- Added `scene/software.ts`
- Updated `scene/viewpoints.ts`
- Updated `scene/volumes.ts`
- Updated `scripts/compare-renders.mjs`
- Added `scripts/flat-assets.mjs`
- Updated `scripts/render-views.mjs`
- Updated `scripts/standalone.mjs`
- Added `scripts/step7-review.mjs`
- Added `scripts/step7-views.mjs`
- Updated `tests/architecture.test.ts`
- Updated `tests/cached.mjs`
- Updated `tests/elevations.mjs`
- Added `tests/fingerprint.ts`
- Updated `tests/floor-boards.mjs`
- Updated `tests/floor-motion.mjs`
- Updated `tests/ground-motion.mjs`
- Updated `tests/ground6.mjs`
- Updated `tests/interaction.mjs`
- Updated `tests/metrics.mjs`
- Updated `tests/plans-live.mjs`
- Updated `tests/restore.mjs`
- Updated `tests/showcase.mjs`
- Updated `tests/showcase.test.ts`
- Updated `tests/spaces.mjs`
- Added `tests/step6-floors.json`
- Added `tests/step7.mjs`
- Added `tests/step7.test.ts`
- Updated `tests/structure-freeze.json`
- Updated `tests/structure-freeze.test.ts`
- Updated `tests/typical.test.ts`

### Cached exterior views

- Updated `public/orbit/day-0.webp`
- Updated `public/orbit/day-1.webp`
- Updated `public/orbit/day-10.webp`
- Updated `public/orbit/day-11.webp`
- Updated `public/orbit/day-12.webp`
- Updated `public/orbit/day-13.webp`
- Updated `public/orbit/day-14.webp`
- Updated `public/orbit/day-15.webp`
- Updated `public/orbit/day-16.webp`
- Updated `public/orbit/day-17.webp`
- Updated `public/orbit/day-18.webp`
- Updated `public/orbit/day-19.webp`
- Updated `public/orbit/day-2.webp`
- Updated `public/orbit/day-20.webp`
- Updated `public/orbit/day-21.webp`
- Updated `public/orbit/day-22.webp`
- Updated `public/orbit/day-23.webp`
- Updated `public/orbit/day-3.webp`
- Updated `public/orbit/day-4.webp`
- Updated `public/orbit/day-5.webp`
- Updated `public/orbit/day-6.webp`
- Updated `public/orbit/day-7.webp`
- Updated `public/orbit/day-8.webp`
- Updated `public/orbit/day-9.webp`
- Updated `public/orbit/night-0.webp`
- Updated `public/orbit/night-1.webp`
- Updated `public/orbit/night-10.webp`
- Updated `public/orbit/night-11.webp`
- Updated `public/orbit/night-12.webp`
- Updated `public/orbit/night-13.webp`
- Updated `public/orbit/night-14.webp`
- Updated `public/orbit/night-15.webp`
- Updated `public/orbit/night-16.webp`
- Updated `public/orbit/night-17.webp`
- Updated `public/orbit/night-18.webp`
- Updated `public/orbit/night-19.webp`
- Updated `public/orbit/night-2.webp`
- Updated `public/orbit/night-20.webp`
- Updated `public/orbit/night-21.webp`
- Updated `public/orbit/night-22.webp`
- Updated `public/orbit/night-23.webp`
- Updated `public/orbit/night-3.webp`
- Updated `public/orbit/night-4.webp`
- Updated `public/orbit/night-5.webp`
- Updated `public/orbit/night-6.webp`
- Updated `public/orbit/night-7.webp`
- Updated `public/orbit/night-8.webp`
- Updated `public/orbit/night-9.webp`

### QA evidence

- Updated `qa/QA.md`
- Added `qa/step7/Floating-hover.jpg`
- Added `qa/step7/Individual-A4.jpg`
- Added `qa/step7/README.md`
- Added `qa/step7/basement-2-45.jpg`
- Added `qa/step7/basement-2-hover.jpg`
- Added `qa/step7/basement-2-orbit.jpg`
- Added `qa/step7/basement-45.jpg`
- Added `qa/step7/basement-hover.jpg`
- Added `qa/step7/basement-orbit.jpg`
- Added `qa/step7/browser.json`
- Added `qa/step7/crown-comparison.jpg`
- Added `qa/step7/east-after.webp`
- Added `qa/step7/east-before.webp`
- Added `qa/step7/east-comparison.jpg`
- Added `qa/step7/flat-A1-45.jpg`
- Added `qa/step7/flat-A1-orbit.jpg`
- Added `qa/step7/flat-A2-45.jpg`
- Added `qa/step7/flat-A2-orbit.jpg`
- Added `qa/step7/flat-A3-45.jpg`
- Added `qa/step7/flat-A3-orbit.jpg`
- Added `qa/step7/flat-A4-45.jpg`
- Added `qa/step7/flat-A4-orbit.jpg`
- Added `qa/step7/floor-1-45.jpg`
- Added `qa/step7/floor-1-orbit.jpg`
- Added `qa/step7/floor-11-45.jpg`
- Added `qa/step7/floor-11-orbit.jpg`
- Added `qa/step7/floor-7-45.jpg`
- Added `qa/step7/floor-7-orbit.jpg`
- Added `qa/step7/ground-45.jpg`
- Added `qa/step7/ground-orbit.jpg`
- Added `qa/step7/ground/cached-exterior.jpg`
- Added `qa/step7/ground/cached-ground.jpg`
- Added `qa/step7/ground/cached-hover.jpg`
- Added `qa/step7/ground/cached-overhead.jpg`
- Added `qa/step7/ground/cached-phone-list.jpg`
- Added `qa/step7/ground/cached-phone.jpg`
- Added `qa/step7/ground/cached-reception.jpg`
- Added `qa/step7/hover-A3.jpg`
- Added `qa/step7/hover-reception.jpg`
- Added `qa/step7/index.html`
- Added `qa/step7/load-floor11.png`
- Added `qa/step7/load-overview.png`
- Added `qa/step7/load-plan.png`
- Added `qa/step7/metrics.json`
- Added `qa/step7/north-after.webp`
- Added `qa/step7/north-before.webp`
- Added `qa/step7/north-comparison.jpg`
- Added `qa/step7/parking.json`
- Added `qa/step7/software/Flats-320.jpg`
- Added `qa/step7/software/Flats-390.jpg`
- Added `qa/step7/software/Flats-460.jpg`
- Added `qa/step7/software/Flats-768.jpg`
- Added `qa/step7/software/Flats-900.jpg`
- Added `qa/step7/software/Floating-320.jpg`
- Added `qa/step7/software/Floating-390.jpg`
- Added `qa/step7/software/Floating-460.jpg`
- Added `qa/step7/software/Floating-768.jpg`
- Added `qa/step7/software/Floating-900.jpg`
- Added `qa/step7/software/Floating-floor.jpg`
- Added `qa/step7/software/Furnished-floor.jpg`
- Added `qa/step7/software/Furnished-ground.jpg`
- Added `qa/step7/software/Ground-320.jpg`
- Added `qa/step7/software/Ground-390.jpg`
- Added `qa/step7/software/Ground-460.jpg`
- Added `qa/step7/software/Ground-768.jpg`
- Added `qa/step7/software/Ground-900.jpg`
- Added `qa/step7/software/Ground-gallery.jpg`
- Added `qa/step7/verification.txt`

---

# Serilingampally · Step 6 · Interactive Ground

- Ground now uses the furnished cutaway on first selection in both the live WebGL viewer and the cached fallback. The actual tower keeps its vertical movement and opacity settings. Hovering a room raises its plan image. Selecting it opens the existing room gallery. The full plan, original drawing and back navigation remain available.
- Registered the stilt shell, room hit areas, site and presentation sheet to common.pdf. Traced the angled north frontage, vehicle opening, perimeter drives, approach to the paired ramp, entrance level change, windows, doors, service access, lifts, courtyard edges, stairs, stage and banquet settings. Repositioned entry features and vehicles. Regenerated all 48 day and night orbit frames.
- Compared the lift and stair runs and the ramp axis to basement.pdf. Kept the two basement cutaways on the shared source and left slope and depth unspecified.
- Retained all original apartment plans and renders. The ten residential groups, terrace and both parking snapshots are unchanged. Only the Ground entry in the structure snapshot changed.
- Added a separate mobile space list, projection hit tests, drawing checks, gallery checks and gesture tests. Batched fixed site metalwork and LEDs for low-tier WebGL. See [verification](qa/QA.md) and [assumptions](ASSUMPTIONS.md).

# Serilingampally · Step 5 · Connected furnished floor

- Restored the tower cutaway on the first residential selection. Upper levels rise and fade. The existing area badges and the four furnished apartment surfaces open the same individual plans.
- Replaced the separate cards with one north-up plan and an enlargement control. The passage, lift openings, stairs and unequal wing lengths follow the typical-floor drawing. The tower projection and overhead view share the same positions.
- Kept original room photos, hotspot coordinates, detailed plan interface, common areas, parking, terrace and facade. Availability remains a sample indicator on each badge.
- Added the drawing register, asset builder, projection and navigation tests, updated browser checks and [review images](qa/QA.md).

## Earlier versions

# Serilingampally · Step 4 · Furnished floor selection

This release extends the supplied Step 3 project.

- Selecting Floors 1–10 now opens a two-by-two arrangement of the complete furnished pictures. A2 and A3 are above A1 and A4. Each flat retains its area, facing, eight room photos and camera pins.
- Ground now opens the furnished overhead render. Its 30 selectable areas use an independent image registration. The CAD reader and 3D cutaway keep their own coordinate systems. The added lift lobby selection follows the existing passage and changes no building geometry.
- The common gallery contains 21 room and courtyard images, one parking view and six site views. The original nine room images retain their IDs and camera positions. Shared references have explicit captions. The 90-second film opens on demand.
- Camera controls, sales colours and the 3D selection remain available from **3D view**. With WebGL disabled, the viewer offers a cached tower and the same rendered plans. The tower skips GPU drawing while the furnished plans are visible.
- The model source, geometry, facade, roof, residential inventory, source sheets and basement levels are unchanged. New site media live under `incoming/site`. Run `npm run ingest:assets` after changing the images.
- Use `?level=7`, `?level=ground` or `?level=ground&view=gallery&shot=2` to open a specific view. See [QA](qa/QA.md) for checks and [assumptions](ASSUMPTIONS.md) for image assignments.

## Step 3 history

This package extends the Step 1.2 project. It carries forward the earlier furnished-plan viewer and replaces its interim residential Stilt with common areas. The [source and assumptions register](ASSUMPTIONS.md) lists the printed values and tracing limits. The [QA report](qa/QA.md) links to screenshots, performance measurements and the run log.

## Run

Use Node 24 with npm. Extract the archive and run commands beside `package.json`. Everything needed to view the supplied plans is already generated.

```sh
npm ci
npm run dev
```

Open [the viewer](http://localhost:3000/). For production, stop the development server and run the following.

```sh
npm run typecheck
npm test
npm run build
npm start -- -p 3100
```

### What changed

- Added Basement 02 and Basement 01 cutaways, Ground with 29 selectable zones, ten residential levels and the existing Terrace. All residential floors use one footprint and area record in `data/floorplates.ts`. The level list uses the existing `FLOOR_COUNT`. The only commercial overrides are price, availability and view. All 40 original mock records retain their amounts, statuses and mock flags.
- Traced Ground walls, openings, courtyards, circulation and cores. Reused Step 1.2 surfaces and per-level material banks. The parking slices trace one shared sheet. The site fades independently on parking selection. No site elements moved. The Step 1.2 upper facade, roof, material definitions, lighting, quality tiers, inspection flags, springs and comparison cameras remain in place.
- Added typed Zustand navigation, URL parsing and one-step back navigation. Try `?level=ground&zone=reception`, `?level=basement&view=plan`, `?level=basement-2` or `?level=7&flat=A3&view=plan&shot=3`. Shots are one-based in URLs. Ground and basements use names, and residential floor numbers match model groups. A direct flat selection unfolds into the plan. Three Esc presses from a photo return through the plan and level to the tower.
- Integrated four furnished plans, 32 flat photos, nine common renders and both source drawings. The projected HTML plan follows the footprint during the camera transition, then drops its transform for sharp native image rendering. Flat switches cross-fade. Switching between identical levels cross-fades the changing label and keeps photo zoom and position. The gallery supports arrow keys, swiping, thumbnails, wheel and pinch zoom. Mobile users can drag the room panel. Focus outlines, live announcements, reduced motion and keyboard controls are included.
- Refreshed the 48 fallback orbit images. The low tier shares instance draws for compatible residential components while retaining individual geometry, level materials and selection. The WebGL-free viewer uses the supplied drawings for common and parking selections. The optional single HTML file embeds derivatives, so its initial transfer is larger than the Next.js version.

## Add or replace assets

1. Extract the source zip into the matching folder under `incoming/`. Use `A1`, `A2`, `A3`, `A4`, `common` or `basement`. Keep just one layout and its individual photos. Do not place originals in `public`. Keep the other source folders intact when running the full import. The PDF register belongs in `incoming/drawings`, outside the scan.
2. PNG, JPEG, WebP and AVIF are accepted. Names containing plan, layout or floor take precedence, then the largest portrait or near-portrait image wins. Nested folders are supported. Hidden items, Guides and text files are ignored. Numeric filename order controls the photo list. Use stable prefixes such as `01_Living.png` and `02_Dining.png`. Unrecognized names become Interior 1, Interior 2 and so on, with an import warning.
3. For common renders use `03_Reception_01.jpeg`, `06_Waiting_Area_01.jpeg`, `07_Banquet_Hall_01.jpeg` or the zone ID with spaces or underscores and a numeric suffix, such as `12_Office_West_01.jpg`. Zone names and their plan polygons live in `data/common.ts`. The two basements share a single drawing. If a replacement drawing changes crop or geometry, re-register the traces in `data/common.ts` or `data/basement.ts`.
4. Run `npm run ingest:assets`. The compatible `ingest:flats` command calls the same script. Sharp produces AVIF and WebP at 640, 1280 and 2048 px, plus 320 px WebP thumbs and blurred 24 px placeholders. Content hashes allow unchanged conversions to be reused. Missing, empty or unrecognized plan folders yield a null plan and no shots. The import removes obsolete generated derivatives. The build uses the checked-in generated data without requiring source folders.
5. For positions, run `npm run dev` and open [flat editing](http://localhost:3000/?level=1&flat=A4&view=plan&hotspots=edit) or [Ground editing](http://localhost:3000/?level=ground&view=plan&hotspots=edit). Drag numbered dots and adjust the active angle. Use Save or copy the JSON to `data/flats/<id>.hotspots.json` with a lowercase ID. Coordinates are fractions from the top left. The editor uses degrees clockwise from image up. The write endpoint is disabled in production. Re-run intake to incorporate the saved positions. The script leaves hotspot files intact. Check dots again if changing the order, as IDs follow natural sequence.
6. Run the tests and rebuild. To refresh the downloadable HTML, run `npm run preview:offline`. The result is `preview/Serilingampally.html`. Source media are git-ignored and included in this archive for reproducibility.

## Repeat QA

With the production server running on port 3100, use another terminal in the project. Set the browser path to a local Chromium executable. Performance tests should run one at a time.

```sh
export BROWSER_PATH="/path/to/chromium"
export SHOWCASE_URL="http://localhost:3100/"
npm run test:showcase
npm run test:metrics
npm run preview:offline
npm run test:browser
npm run test:restore
node tests/cached.mjs
npm run compare:renders
npm run qa:north
QUALITY=low BENCH_WIDTH=640 BENCH_FRAMES=18 BASELINE_PREVIEW="/path/to/original/preview/Serilingampally.html" node tests/performance.mjs
```

Run `npm run preview:offline` and `npm run compare:renders` in an untouched Step 1.2 copy to create the comparison baseline. Set `BEFORE_NORTH` to its `comparison/NORTH.webp` when running `qa:north` to refresh the saved baseline. The script defaults to the bundled before image. `compare:renders` retains its historical Stilt score column. This region now covers Ground and the canopy.

### Deliberate test changes

- `tests/architecture.test.ts` replaces the two area schedules with the verified shared record, asserts the two basements and Ground in model and selector order, and updates Ground lifting, navigation and ownership checks.
- `tests/interaction.mjs` checks the new level names, correct areas, Ground zones and the automatic plan step in the existing mouse and touch paths. It keeps the original resting-frame budget and restoration assertions.
- `tests/facade.test.ts`, `tests/rendering.test.ts` and `tests/performance.mjs` are unchanged from Step 1.2. The historical datum variable is still called `stilt` for compatibility.
- `tests/structure-freeze.test.ts` checks the original 11 upper groups against a single frozen fixture and the new lower groups against their own fixture. `tests/showcase.test.ts` and `tests/intake.test.ts` cover inventory, data, media, logical back steps, links, motion and intake. Browser coverage includes offline restoration, cached fallback, the Ground directory, basement visibility, flat selection, gesture controls, responsive layouts and direct-link load metrics.

Run the optional `EDITOR_TEST_COPY=1 node tests/editor.mjs` against a disposable development copy only, with `SHOWCASE_URL` pointing at its dev server. This test moves and saves points on A4 and Ground. The remaining viewer and metrics tests use production mode. For the longer paired comparison, set `BENCH_FRAMES=60`.

## Historical Step 3 change inventory

Byte comparison with the 132 files in the original `Serilingampally-Step1.2.zip` found 73 modified files, 538 additions and no deletions. The deliverable has 670 files, including the unchanged originals. Dependencies, build output, the separate offline HTML and temporary comparison workspaces are excluded.

### Modified source and configuration (25)

- `.gitignore`
- `README.md`
- `app/globals.css`
- `architecture/podium.ts`
- `architecture/selection.ts`
- `architecture/tower.ts`
- `components/Levels.tsx`
- `components/Viewer.tsx`
- `data/flats.ts`
- `data/project.ts`
- `lib/viewer.ts`
- `package-lock.json`
- `package.json`
- `scene/Camera.tsx`
- `scene/Finish.tsx`
- `scene/OrbitFallback.tsx`
- `scene/Selection.tsx`
- `scene/World.tsx`
- `scene/picking.ts`
- `scene/projected.ts`
- `scene/viewpoints.ts`
- `scene/volumes.ts`
- `scripts/standalone.mjs`
- `tests/architecture.test.ts`
- `tests/interaction.mjs`

### Refreshed fallback frames (48)

- `public/orbit/day-0.webp`
- `public/orbit/day-1.webp`
- `public/orbit/day-10.webp`
- `public/orbit/day-11.webp`
- `public/orbit/day-12.webp`
- `public/orbit/day-13.webp`
- `public/orbit/day-14.webp`
- `public/orbit/day-15.webp`
- `public/orbit/day-16.webp`
- `public/orbit/day-17.webp`
- `public/orbit/day-18.webp`
- `public/orbit/day-19.webp`
- `public/orbit/day-2.webp`
- `public/orbit/day-20.webp`
- `public/orbit/day-21.webp`
- `public/orbit/day-22.webp`
- `public/orbit/day-23.webp`
- `public/orbit/day-3.webp`
- `public/orbit/day-4.webp`
- `public/orbit/day-5.webp`
- `public/orbit/day-6.webp`
- `public/orbit/day-7.webp`
- `public/orbit/day-8.webp`
- `public/orbit/day-9.webp`
- `public/orbit/night-0.webp`
- `public/orbit/night-1.webp`
- `public/orbit/night-10.webp`
- `public/orbit/night-11.webp`
- `public/orbit/night-12.webp`
- `public/orbit/night-13.webp`
- `public/orbit/night-14.webp`
- `public/orbit/night-15.webp`
- `public/orbit/night-16.webp`
- `public/orbit/night-17.webp`
- `public/orbit/night-18.webp`
- `public/orbit/night-19.webp`
- `public/orbit/night-2.webp`
- `public/orbit/night-20.webp`
- `public/orbit/night-21.webp`
- `public/orbit/night-22.webp`
- `public/orbit/night-23.webp`
- `public/orbit/night-3.webp`
- `public/orbit/night-4.webp`
- `public/orbit/night-5.webp`
- `public/orbit/night-6.webp`
- `public/orbit/night-7.webp`
- `public/orbit/night-8.webp`
- `public/orbit/night-9.webp`

### Added source, tests, documentation and data (52)

- `ASSUMPTIONS.md`
- `CHANGELOG.md`
- `app/api/hotspots/route.ts`
- `architecture/common.ts`
- `components/LevelSelect.tsx`
- `components/PhotoViewer.tsx`
- `components/ResponsiveImage.tsx`
- `components/SharedSpaces.tsx`
- `components/Showcase.tsx`
- `data/basement.ts`
- `data/common.ts`
- `data/flats/a1.generated.json`
- `data/flats/a1.hotspots.json`
- `data/flats/a1.ts`
- `data/flats/a2.generated.json`
- `data/flats/a2.hotspots.json`
- `data/flats/a2.ts`
- `data/flats/a3.generated.json`
- `data/flats/a3.hotspots.json`
- `data/flats/a3.ts`
- `data/flats/a4.generated.json`
- `data/flats/a4.hotspots.json`
- `data/flats/a4.ts`
- `data/flats/basement.generated.json`
- `data/flats/common.generated.json`
- `data/flats/common.hotspots.json`
- `data/flats/media.ts`
- `data/floorplates.ts`
- `data/levels.ts`
- `lib/history.ts`
- `lib/images.ts`
- `lib/motion.ts`
- `lib/navigation.ts`
- `scene/cutaway.ts`
- `scene/lowBatches.ts`
- `scene/unfold.ts`
- `scripts/ingest-assets.mjs`
- `scripts/ingest-flats.mjs`
- `tests/cached.mjs`
- `tests/editor.mjs`
- `tests/elevations.mjs`
- `tests/ground.json`
- `tests/intake.test.ts`
- `tests/metrics.mjs`
- `tests/restore.mjs`
- `tests/screens.mjs`
- `tests/showcase.mjs`
- `tests/showcase.test.ts`
- `tests/spaces.mjs`
- `tests/step1.2-motion.json`
- `tests/structure-freeze.json`
- `tests/structure-freeze.test.ts`

### Added QA evidence (39)

- `qa/A1-plan.png`
- `qa/A2-photo-2.png`
- `qa/A2-plan.png`
- `qa/A3-photo-3.png`
- `qa/A3-plan.png`
- `qa/A4-photo-8.png`
- `qa/A4-plan.png`
- `qa/Ground-map.png`
- `qa/Ground.png`
- `qa/North-after.webp`
- `qa/North-before.webp`
- `qa/North-comparison.jpg`
- `qa/Pending.png`
- `qa/QA.md`
- `qa/Reception-photo.png`
- `qa/Reception.png`
- `qa/after.csv`
- `qa/basement-2-plan.png`
- `qa/basement-2.png`
- `qa/basement-plan.png`
- `qa/basement.png`
- `qa/before.csv`
- `qa/checks.txt`
- `qa/exterior-1.png`
- `qa/exterior-10.png`
- `qa/exterior-2.png`
- `qa/exterior-7.png`
- `qa/landscape-compact.png`
- `qa/load-overview.png`
- `qa/load-plan.png`
- `qa/metrics.json`
- `qa/mobile-banquet.png`
- `qa/mobile-ground-map.png`
- `qa/mobile-ground.png`
- `qa/mobile-photo.png`
- `qa/mobile-plan.png`
- `qa/mobile-rooms.png`
- `qa/overview.png`
- `qa/restore.json`

### Added source media and drawings (71)

- `incoming/A1/A1.01_Living_and_Drawing.png`
- `incoming/A1/A1.02_Dining_and_Kitchen.png`
- `incoming/A1/A1.03_Master_Bedroom_and_Dressing.png`
- `incoming/A1/A1.04_Master_Toilet.png`
- `incoming/A1/A1.05_Childrens_Bedroom.png`
- `incoming/A1/A1.06_Guest_Bedroom.png`
- `incoming/A1/A1.07_Pooja.png`
- `incoming/A1/A1.08_Outdoor_Balcony.png`
- `incoming/A1/A1_Prompts.txt`
- `incoming/A1/Flat_A1_4K.webp`
- `incoming/A2/A2.01_Living_and_Drawing.png`
- `incoming/A2/A2.02_Dining_and_Kitchen.png`
- `incoming/A2/A2.03_Master_Bedroom_and_Dressing.png`
- `incoming/A2/A2.04_Master_Toilet.png`
- `incoming/A2/A2.05_Childrens_Bedroom.png`
- `incoming/A2/A2.06_Guest_Bedroom.png`
- `incoming/A2/A2.07_Pooja.png`
- `incoming/A2/A2.08_Dining_Balcony.png`
- `incoming/A2/A2_Prompts.txt`
- `incoming/A2/Flat_A2_4K.webp`
- `incoming/A2/Guides/A2.01.jpg`
- `incoming/A2/Guides/A2.02.jpg`
- `incoming/A2/Guides/A2.03.jpg`
- `incoming/A2/Guides/A2.04.jpg`
- `incoming/A2/Guides/A2.05.jpg`
- `incoming/A2/Guides/A2.06.jpg`
- `incoming/A2/Guides/A2.07.jpg`
- `incoming/A2/Guides/A2.08.jpg`
- `incoming/A3/A3.01_Living_and_Drawing.png`
- `incoming/A3/A3.02_Dining_and_Kitchen.png`
- `incoming/A3/A3.03_Master_Bedroom_and_Dressing.png`
- `incoming/A3/A3.04_Master_Toilet.png`
- `incoming/A3/A3.05_Childrens_Bedroom.png`
- `incoming/A3/A3.06_Guest_Bedroom.png`
- `incoming/A3/A3.07_Puja.png`
- `incoming/A3/A3.08_Outdoor_Living.png`
- `incoming/A3/A3_Prompts.txt`
- `incoming/A3/Flat_A3_4K.webp`
- `incoming/A4/A4.01_Living_and_Drawing.png`
- `incoming/A4/A4.02_Dining_and_Kitchen.png`
- `incoming/A4/A4.03_Master_Bedroom_and_Dressing.png`
- `incoming/A4/A4.04_Master_Toilet.png`
- `incoming/A4/A4.05_Childrens_Bedroom.png`
- `incoming/A4/A4.06_Guest_Bedroom.png`
- `incoming/A4/A4.07_Pooja.png`
- `incoming/A4/A4.08_Outdoor_Living.png`
- `incoming/A4/A4_Prompts.txt`
- `incoming/A4/Flat_A4_4K.webp`
- `incoming/A4/Guides/A4.01.jpg`
- `incoming/A4/Guides/A4.02.jpg`
- `incoming/A4/Guides/A4.03.jpg`
- `incoming/A4/Guides/A4.04.jpg`
- `incoming/A4/Guides/A4.05.jpg`
- `incoming/A4/Guides/A4.06.jpg`
- `incoming/A4/Guides/A4.07.jpg`
- `incoming/A4/Guides/A4.08.jpg`
- `incoming/basement/Basement-layout.webp`
- `incoming/common/03_Reception_01.jpeg`
- `incoming/common/04_Reception_02.jpeg`
- `incoming/common/05_Reception_03.jpeg`
- `incoming/common/06_Waiting_Area_01.jpeg`
- `incoming/common/07_Banquet_Hall_01.jpeg`
- `incoming/common/08_Banquet_Hall_02.jpeg`
- `incoming/common/09_Banquet_Hall_03.jpeg`
- `incoming/common/10_Banquet_Hall_04.jpeg`
- `incoming/common/11_Banquet_Hall_05.jpeg`
- `incoming/common/Ground-plan.png`
- `incoming/drawings/ALLFLOORS.pdf`
- `incoming/drawings/APARTMENT SERILINGAMPALLY DESIGN PRESENTATION 15-12-2026 copy.pdf`
- `incoming/drawings/common.pdf`
- `incoming/drawings/full.pdf`

### Added browser derivatives (376)

- `public/flats/a1/a1-1-5cef6f1e7188d3-1280.avif`
- `public/flats/a1/a1-1-5cef6f1e7188d3-1280.webp`
- `public/flats/a1/a1-1-5cef6f1e7188d3-2048.avif`
- `public/flats/a1/a1-1-5cef6f1e7188d3-2048.webp`
- `public/flats/a1/a1-1-5cef6f1e7188d3-24.webp`
- `public/flats/a1/a1-1-5cef6f1e7188d3-320.webp`
- `public/flats/a1/a1-1-5cef6f1e7188d3-640.avif`
- `public/flats/a1/a1-1-5cef6f1e7188d3-640.webp`
- `public/flats/a1/a1-2-349b5ca8036df2-1280.avif`
- `public/flats/a1/a1-2-349b5ca8036df2-1280.webp`
- `public/flats/a1/a1-2-349b5ca8036df2-2048.avif`
- `public/flats/a1/a1-2-349b5ca8036df2-2048.webp`
- `public/flats/a1/a1-2-349b5ca8036df2-24.webp`
- `public/flats/a1/a1-2-349b5ca8036df2-320.webp`
- `public/flats/a1/a1-2-349b5ca8036df2-640.avif`
- `public/flats/a1/a1-2-349b5ca8036df2-640.webp`
- `public/flats/a1/a1-3-b193d6619ec254-1280.avif`
- `public/flats/a1/a1-3-b193d6619ec254-1280.webp`
- `public/flats/a1/a1-3-b193d6619ec254-2048.avif`
- `public/flats/a1/a1-3-b193d6619ec254-2048.webp`
- `public/flats/a1/a1-3-b193d6619ec254-24.webp`
- `public/flats/a1/a1-3-b193d6619ec254-320.webp`
- `public/flats/a1/a1-3-b193d6619ec254-640.avif`
- `public/flats/a1/a1-3-b193d6619ec254-640.webp`
- `public/flats/a1/a1-4-d6fed45c488e0b-1280.avif`
- `public/flats/a1/a1-4-d6fed45c488e0b-1280.webp`
- `public/flats/a1/a1-4-d6fed45c488e0b-2048.avif`
- `public/flats/a1/a1-4-d6fed45c488e0b-2048.webp`
- `public/flats/a1/a1-4-d6fed45c488e0b-24.webp`
- `public/flats/a1/a1-4-d6fed45c488e0b-320.webp`
- `public/flats/a1/a1-4-d6fed45c488e0b-640.avif`
- `public/flats/a1/a1-4-d6fed45c488e0b-640.webp`
- `public/flats/a1/a1-5-e9543dd6952609-1280.avif`
- `public/flats/a1/a1-5-e9543dd6952609-1280.webp`
- `public/flats/a1/a1-5-e9543dd6952609-2048.avif`
- `public/flats/a1/a1-5-e9543dd6952609-2048.webp`
- `public/flats/a1/a1-5-e9543dd6952609-24.webp`
- `public/flats/a1/a1-5-e9543dd6952609-320.webp`
- `public/flats/a1/a1-5-e9543dd6952609-640.avif`
- `public/flats/a1/a1-5-e9543dd6952609-640.webp`
- `public/flats/a1/a1-6-7b3bca0cd0b554-1280.avif`
- `public/flats/a1/a1-6-7b3bca0cd0b554-1280.webp`
- `public/flats/a1/a1-6-7b3bca0cd0b554-2048.avif`
- `public/flats/a1/a1-6-7b3bca0cd0b554-2048.webp`
- `public/flats/a1/a1-6-7b3bca0cd0b554-24.webp`
- `public/flats/a1/a1-6-7b3bca0cd0b554-320.webp`
- `public/flats/a1/a1-6-7b3bca0cd0b554-640.avif`
- `public/flats/a1/a1-6-7b3bca0cd0b554-640.webp`
- `public/flats/a1/a1-7-123559f43a8726-1280.avif`
- `public/flats/a1/a1-7-123559f43a8726-1280.webp`
- `public/flats/a1/a1-7-123559f43a8726-2048.avif`
- `public/flats/a1/a1-7-123559f43a8726-2048.webp`
- `public/flats/a1/a1-7-123559f43a8726-24.webp`
- `public/flats/a1/a1-7-123559f43a8726-320.webp`
- `public/flats/a1/a1-7-123559f43a8726-640.avif`
- `public/flats/a1/a1-7-123559f43a8726-640.webp`
- `public/flats/a1/a1-8-2e7d223baede87-1280.avif`
- `public/flats/a1/a1-8-2e7d223baede87-1280.webp`
- `public/flats/a1/a1-8-2e7d223baede87-2048.avif`
- `public/flats/a1/a1-8-2e7d223baede87-2048.webp`
- `public/flats/a1/a1-8-2e7d223baede87-24.webp`
- `public/flats/a1/a1-8-2e7d223baede87-320.webp`
- `public/flats/a1/a1-8-2e7d223baede87-640.avif`
- `public/flats/a1/a1-8-2e7d223baede87-640.webp`
- `public/flats/a1/plan-8ecffaa1de2d15-1280.avif`
- `public/flats/a1/plan-8ecffaa1de2d15-1280.webp`
- `public/flats/a1/plan-8ecffaa1de2d15-2048.avif`
- `public/flats/a1/plan-8ecffaa1de2d15-2048.webp`
- `public/flats/a1/plan-8ecffaa1de2d15-24.webp`
- `public/flats/a1/plan-8ecffaa1de2d15-320.webp`
- `public/flats/a1/plan-8ecffaa1de2d15-640.avif`
- `public/flats/a1/plan-8ecffaa1de2d15-640.webp`
- `public/flats/a2/a2-1-e191ac18d3d649-1280.avif`
- `public/flats/a2/a2-1-e191ac18d3d649-1280.webp`
- `public/flats/a2/a2-1-e191ac18d3d649-2048.avif`
- `public/flats/a2/a2-1-e191ac18d3d649-2048.webp`
- `public/flats/a2/a2-1-e191ac18d3d649-24.webp`
- `public/flats/a2/a2-1-e191ac18d3d649-320.webp`
- `public/flats/a2/a2-1-e191ac18d3d649-640.avif`
- `public/flats/a2/a2-1-e191ac18d3d649-640.webp`
- `public/flats/a2/a2-2-53cfdb79b9ee58-1280.avif`
- `public/flats/a2/a2-2-53cfdb79b9ee58-1280.webp`
- `public/flats/a2/a2-2-53cfdb79b9ee58-2048.avif`
- `public/flats/a2/a2-2-53cfdb79b9ee58-2048.webp`
- `public/flats/a2/a2-2-53cfdb79b9ee58-24.webp`
- `public/flats/a2/a2-2-53cfdb79b9ee58-320.webp`
- `public/flats/a2/a2-2-53cfdb79b9ee58-640.avif`
- `public/flats/a2/a2-2-53cfdb79b9ee58-640.webp`
- `public/flats/a2/a2-3-61d691e0338473-1280.avif`
- `public/flats/a2/a2-3-61d691e0338473-1280.webp`
- `public/flats/a2/a2-3-61d691e0338473-2048.avif`
- `public/flats/a2/a2-3-61d691e0338473-2048.webp`
- `public/flats/a2/a2-3-61d691e0338473-24.webp`
- `public/flats/a2/a2-3-61d691e0338473-320.webp`
- `public/flats/a2/a2-3-61d691e0338473-640.avif`
- `public/flats/a2/a2-3-61d691e0338473-640.webp`
- `public/flats/a2/a2-4-789ba9782b81f1-1280.avif`
- `public/flats/a2/a2-4-789ba9782b81f1-1280.webp`
- `public/flats/a2/a2-4-789ba9782b81f1-2048.avif`
- `public/flats/a2/a2-4-789ba9782b81f1-2048.webp`
- `public/flats/a2/a2-4-789ba9782b81f1-24.webp`
- `public/flats/a2/a2-4-789ba9782b81f1-320.webp`
- `public/flats/a2/a2-4-789ba9782b81f1-640.avif`
- `public/flats/a2/a2-4-789ba9782b81f1-640.webp`
- `public/flats/a2/a2-5-42425ddf8d0a6d-1280.avif`
- `public/flats/a2/a2-5-42425ddf8d0a6d-1280.webp`
- `public/flats/a2/a2-5-42425ddf8d0a6d-2048.avif`
- `public/flats/a2/a2-5-42425ddf8d0a6d-2048.webp`
- `public/flats/a2/a2-5-42425ddf8d0a6d-24.webp`
- `public/flats/a2/a2-5-42425ddf8d0a6d-320.webp`
- `public/flats/a2/a2-5-42425ddf8d0a6d-640.avif`
- `public/flats/a2/a2-5-42425ddf8d0a6d-640.webp`
- `public/flats/a2/a2-6-b74d18c615d57b-1280.avif`
- `public/flats/a2/a2-6-b74d18c615d57b-1280.webp`
- `public/flats/a2/a2-6-b74d18c615d57b-2048.avif`
- `public/flats/a2/a2-6-b74d18c615d57b-2048.webp`
- `public/flats/a2/a2-6-b74d18c615d57b-24.webp`
- `public/flats/a2/a2-6-b74d18c615d57b-320.webp`
- `public/flats/a2/a2-6-b74d18c615d57b-640.avif`
- `public/flats/a2/a2-6-b74d18c615d57b-640.webp`
- `public/flats/a2/a2-7-880e26c0bf3809-1280.avif`
- `public/flats/a2/a2-7-880e26c0bf3809-1280.webp`
- `public/flats/a2/a2-7-880e26c0bf3809-2048.avif`
- `public/flats/a2/a2-7-880e26c0bf3809-2048.webp`
- `public/flats/a2/a2-7-880e26c0bf3809-24.webp`
- `public/flats/a2/a2-7-880e26c0bf3809-320.webp`
- `public/flats/a2/a2-7-880e26c0bf3809-640.avif`
- `public/flats/a2/a2-7-880e26c0bf3809-640.webp`
- `public/flats/a2/a2-8-3e06bee9a1d394-1280.avif`
- `public/flats/a2/a2-8-3e06bee9a1d394-1280.webp`
- `public/flats/a2/a2-8-3e06bee9a1d394-2048.avif`
- `public/flats/a2/a2-8-3e06bee9a1d394-2048.webp`
- `public/flats/a2/a2-8-3e06bee9a1d394-24.webp`
- `public/flats/a2/a2-8-3e06bee9a1d394-320.webp`
- `public/flats/a2/a2-8-3e06bee9a1d394-640.avif`
- `public/flats/a2/a2-8-3e06bee9a1d394-640.webp`
- `public/flats/a2/plan-ff7293a2350214-1280.avif`
- `public/flats/a2/plan-ff7293a2350214-1280.webp`
- `public/flats/a2/plan-ff7293a2350214-2048.avif`
- `public/flats/a2/plan-ff7293a2350214-2048.webp`
- `public/flats/a2/plan-ff7293a2350214-24.webp`
- `public/flats/a2/plan-ff7293a2350214-320.webp`
- `public/flats/a2/plan-ff7293a2350214-640.avif`
- `public/flats/a2/plan-ff7293a2350214-640.webp`
- `public/flats/a3/a3-1-ce8c86ee0fad94-1280.avif`
- `public/flats/a3/a3-1-ce8c86ee0fad94-1280.webp`
- `public/flats/a3/a3-1-ce8c86ee0fad94-2048.avif`
- `public/flats/a3/a3-1-ce8c86ee0fad94-2048.webp`
- `public/flats/a3/a3-1-ce8c86ee0fad94-24.webp`
- `public/flats/a3/a3-1-ce8c86ee0fad94-320.webp`
- `public/flats/a3/a3-1-ce8c86ee0fad94-640.avif`
- `public/flats/a3/a3-1-ce8c86ee0fad94-640.webp`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-1280.avif`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-1280.webp`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-2048.avif`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-2048.webp`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-24.webp`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-320.webp`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-640.avif`
- `public/flats/a3/a3-2-2f1d22ecb8eb55-640.webp`
- `public/flats/a3/a3-3-989a1323d63576-1280.avif`
- `public/flats/a3/a3-3-989a1323d63576-1280.webp`
- `public/flats/a3/a3-3-989a1323d63576-2048.avif`
- `public/flats/a3/a3-3-989a1323d63576-2048.webp`
- `public/flats/a3/a3-3-989a1323d63576-24.webp`
- `public/flats/a3/a3-3-989a1323d63576-320.webp`
- `public/flats/a3/a3-3-989a1323d63576-640.avif`
- `public/flats/a3/a3-3-989a1323d63576-640.webp`
- `public/flats/a3/a3-4-da4a5dcfeffb29-1280.avif`
- `public/flats/a3/a3-4-da4a5dcfeffb29-1280.webp`
- `public/flats/a3/a3-4-da4a5dcfeffb29-2048.avif`
- `public/flats/a3/a3-4-da4a5dcfeffb29-2048.webp`
- `public/flats/a3/a3-4-da4a5dcfeffb29-24.webp`
- `public/flats/a3/a3-4-da4a5dcfeffb29-320.webp`
- `public/flats/a3/a3-4-da4a5dcfeffb29-640.avif`
- `public/flats/a3/a3-4-da4a5dcfeffb29-640.webp`
- `public/flats/a3/a3-5-7d9cde31343b80-1280.avif`
- `public/flats/a3/a3-5-7d9cde31343b80-1280.webp`
- `public/flats/a3/a3-5-7d9cde31343b80-2048.avif`
- `public/flats/a3/a3-5-7d9cde31343b80-2048.webp`
- `public/flats/a3/a3-5-7d9cde31343b80-24.webp`
- `public/flats/a3/a3-5-7d9cde31343b80-320.webp`
- `public/flats/a3/a3-5-7d9cde31343b80-640.avif`
- `public/flats/a3/a3-5-7d9cde31343b80-640.webp`
- `public/flats/a3/a3-6-40c6a9980d9ed7-1280.avif`
- `public/flats/a3/a3-6-40c6a9980d9ed7-1280.webp`
- `public/flats/a3/a3-6-40c6a9980d9ed7-2048.avif`
- `public/flats/a3/a3-6-40c6a9980d9ed7-2048.webp`
- `public/flats/a3/a3-6-40c6a9980d9ed7-24.webp`
- `public/flats/a3/a3-6-40c6a9980d9ed7-320.webp`
- `public/flats/a3/a3-6-40c6a9980d9ed7-640.avif`
- `public/flats/a3/a3-6-40c6a9980d9ed7-640.webp`
- `public/flats/a3/a3-7-4e6a87c76178a6-1280.avif`
- `public/flats/a3/a3-7-4e6a87c76178a6-1280.webp`
- `public/flats/a3/a3-7-4e6a87c76178a6-2048.avif`
- `public/flats/a3/a3-7-4e6a87c76178a6-2048.webp`
- `public/flats/a3/a3-7-4e6a87c76178a6-24.webp`
- `public/flats/a3/a3-7-4e6a87c76178a6-320.webp`
- `public/flats/a3/a3-7-4e6a87c76178a6-640.avif`
- `public/flats/a3/a3-7-4e6a87c76178a6-640.webp`
- `public/flats/a3/a3-8-725f5fcc43a4cd-1280.avif`
- `public/flats/a3/a3-8-725f5fcc43a4cd-1280.webp`
- `public/flats/a3/a3-8-725f5fcc43a4cd-2048.avif`
- `public/flats/a3/a3-8-725f5fcc43a4cd-2048.webp`
- `public/flats/a3/a3-8-725f5fcc43a4cd-24.webp`
- `public/flats/a3/a3-8-725f5fcc43a4cd-320.webp`
- `public/flats/a3/a3-8-725f5fcc43a4cd-640.avif`
- `public/flats/a3/a3-8-725f5fcc43a4cd-640.webp`
- `public/flats/a3/plan-dbbb7bee4c0a77-1280.avif`
- `public/flats/a3/plan-dbbb7bee4c0a77-1280.webp`
- `public/flats/a3/plan-dbbb7bee4c0a77-2048.avif`
- `public/flats/a3/plan-dbbb7bee4c0a77-2048.webp`
- `public/flats/a3/plan-dbbb7bee4c0a77-24.webp`
- `public/flats/a3/plan-dbbb7bee4c0a77-320.webp`
- `public/flats/a3/plan-dbbb7bee4c0a77-640.avif`
- `public/flats/a3/plan-dbbb7bee4c0a77-640.webp`
- `public/flats/a4/a4-1-6916c61e2d849c-1280.avif`
- `public/flats/a4/a4-1-6916c61e2d849c-1280.webp`
- `public/flats/a4/a4-1-6916c61e2d849c-2048.avif`
- `public/flats/a4/a4-1-6916c61e2d849c-2048.webp`
- `public/flats/a4/a4-1-6916c61e2d849c-24.webp`
- `public/flats/a4/a4-1-6916c61e2d849c-320.webp`
- `public/flats/a4/a4-1-6916c61e2d849c-640.avif`
- `public/flats/a4/a4-1-6916c61e2d849c-640.webp`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-1280.avif`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-1280.webp`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-2048.avif`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-2048.webp`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-24.webp`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-320.webp`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-640.avif`
- `public/flats/a4/a4-2-c8f2072a9f4ef8-640.webp`
- `public/flats/a4/a4-3-4e032ba20e7026-1280.avif`
- `public/flats/a4/a4-3-4e032ba20e7026-1280.webp`
- `public/flats/a4/a4-3-4e032ba20e7026-2048.avif`
- `public/flats/a4/a4-3-4e032ba20e7026-2048.webp`
- `public/flats/a4/a4-3-4e032ba20e7026-24.webp`
- `public/flats/a4/a4-3-4e032ba20e7026-320.webp`
- `public/flats/a4/a4-3-4e032ba20e7026-640.avif`
- `public/flats/a4/a4-3-4e032ba20e7026-640.webp`
- `public/flats/a4/a4-4-6bd6cd688c7d61-1280.avif`
- `public/flats/a4/a4-4-6bd6cd688c7d61-1280.webp`
- `public/flats/a4/a4-4-6bd6cd688c7d61-2048.avif`
- `public/flats/a4/a4-4-6bd6cd688c7d61-2048.webp`
- `public/flats/a4/a4-4-6bd6cd688c7d61-24.webp`
- `public/flats/a4/a4-4-6bd6cd688c7d61-320.webp`
- `public/flats/a4/a4-4-6bd6cd688c7d61-640.avif`
- `public/flats/a4/a4-4-6bd6cd688c7d61-640.webp`
- `public/flats/a4/a4-5-3813d44518788d-1280.avif`
- `public/flats/a4/a4-5-3813d44518788d-1280.webp`
- `public/flats/a4/a4-5-3813d44518788d-2048.avif`
- `public/flats/a4/a4-5-3813d44518788d-2048.webp`
- `public/flats/a4/a4-5-3813d44518788d-24.webp`
- `public/flats/a4/a4-5-3813d44518788d-320.webp`
- `public/flats/a4/a4-5-3813d44518788d-640.avif`
- `public/flats/a4/a4-5-3813d44518788d-640.webp`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-1280.avif`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-1280.webp`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-2048.avif`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-2048.webp`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-24.webp`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-320.webp`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-640.avif`
- `public/flats/a4/a4-6-b49b7dcf45c2b8-640.webp`
- `public/flats/a4/a4-7-0f8c1335b1370c-1280.avif`
- `public/flats/a4/a4-7-0f8c1335b1370c-1280.webp`
- `public/flats/a4/a4-7-0f8c1335b1370c-2048.avif`
- `public/flats/a4/a4-7-0f8c1335b1370c-2048.webp`
- `public/flats/a4/a4-7-0f8c1335b1370c-24.webp`
- `public/flats/a4/a4-7-0f8c1335b1370c-320.webp`
- `public/flats/a4/a4-7-0f8c1335b1370c-640.avif`
- `public/flats/a4/a4-7-0f8c1335b1370c-640.webp`
- `public/flats/a4/a4-8-3bb11cab10fbce-1280.avif`
- `public/flats/a4/a4-8-3bb11cab10fbce-1280.webp`
- `public/flats/a4/a4-8-3bb11cab10fbce-2048.avif`
- `public/flats/a4/a4-8-3bb11cab10fbce-2048.webp`
- `public/flats/a4/a4-8-3bb11cab10fbce-24.webp`
- `public/flats/a4/a4-8-3bb11cab10fbce-320.webp`
- `public/flats/a4/a4-8-3bb11cab10fbce-640.avif`
- `public/flats/a4/a4-8-3bb11cab10fbce-640.webp`
- `public/flats/a4/plan-1c341b514d0051-1280.avif`
- `public/flats/a4/plan-1c341b514d0051-1280.webp`
- `public/flats/a4/plan-1c341b514d0051-2048.avif`
- `public/flats/a4/plan-1c341b514d0051-2048.webp`
- `public/flats/a4/plan-1c341b514d0051-24.webp`
- `public/flats/a4/plan-1c341b514d0051-320.webp`
- `public/flats/a4/plan-1c341b514d0051-640.avif`
- `public/flats/a4/plan-1c341b514d0051-640.webp`
- `public/flats/basement/plan-6cd757902228a0-1280.avif`
- `public/flats/basement/plan-6cd757902228a0-1280.webp`
- `public/flats/basement/plan-6cd757902228a0-2048.avif`
- `public/flats/basement/plan-6cd757902228a0-2048.webp`
- `public/flats/basement/plan-6cd757902228a0-24.webp`
- `public/flats/basement/plan-6cd757902228a0-320.webp`
- `public/flats/basement/plan-6cd757902228a0-640.avif`
- `public/flats/basement/plan-6cd757902228a0-640.webp`
- `public/flats/common/common-1-f3e034cf507568-1280.avif`
- `public/flats/common/common-1-f3e034cf507568-1280.webp`
- `public/flats/common/common-1-f3e034cf507568-2048.avif`
- `public/flats/common/common-1-f3e034cf507568-2048.webp`
- `public/flats/common/common-1-f3e034cf507568-24.webp`
- `public/flats/common/common-1-f3e034cf507568-320.webp`
- `public/flats/common/common-1-f3e034cf507568-640.avif`
- `public/flats/common/common-1-f3e034cf507568-640.webp`
- `public/flats/common/common-2-f5662e9a53bf1f-1280.avif`
- `public/flats/common/common-2-f5662e9a53bf1f-1280.webp`
- `public/flats/common/common-2-f5662e9a53bf1f-2048.avif`
- `public/flats/common/common-2-f5662e9a53bf1f-2048.webp`
- `public/flats/common/common-2-f5662e9a53bf1f-24.webp`
- `public/flats/common/common-2-f5662e9a53bf1f-320.webp`
- `public/flats/common/common-2-f5662e9a53bf1f-640.avif`
- `public/flats/common/common-2-f5662e9a53bf1f-640.webp`
- `public/flats/common/common-3-dcfc8749cc2b8a-1280.avif`
- `public/flats/common/common-3-dcfc8749cc2b8a-1280.webp`
- `public/flats/common/common-3-dcfc8749cc2b8a-2048.avif`
- `public/flats/common/common-3-dcfc8749cc2b8a-2048.webp`
- `public/flats/common/common-3-dcfc8749cc2b8a-24.webp`
- `public/flats/common/common-3-dcfc8749cc2b8a-320.webp`
- `public/flats/common/common-3-dcfc8749cc2b8a-640.avif`
- `public/flats/common/common-3-dcfc8749cc2b8a-640.webp`
- `public/flats/common/common-4-adcb13554570ee-1280.avif`
- `public/flats/common/common-4-adcb13554570ee-1280.webp`
- `public/flats/common/common-4-adcb13554570ee-2048.avif`
- `public/flats/common/common-4-adcb13554570ee-2048.webp`
- `public/flats/common/common-4-adcb13554570ee-24.webp`
- `public/flats/common/common-4-adcb13554570ee-320.webp`
- `public/flats/common/common-4-adcb13554570ee-640.avif`
- `public/flats/common/common-4-adcb13554570ee-640.webp`
- `public/flats/common/common-5-a1b21ccea3596a-1280.avif`
- `public/flats/common/common-5-a1b21ccea3596a-1280.webp`
- `public/flats/common/common-5-a1b21ccea3596a-2048.avif`
- `public/flats/common/common-5-a1b21ccea3596a-2048.webp`
- `public/flats/common/common-5-a1b21ccea3596a-24.webp`
- `public/flats/common/common-5-a1b21ccea3596a-320.webp`
- `public/flats/common/common-5-a1b21ccea3596a-640.avif`
- `public/flats/common/common-5-a1b21ccea3596a-640.webp`
- `public/flats/common/common-6-3e4005785b5efa-1280.avif`
- `public/flats/common/common-6-3e4005785b5efa-1280.webp`
- `public/flats/common/common-6-3e4005785b5efa-2048.avif`
- `public/flats/common/common-6-3e4005785b5efa-2048.webp`
- `public/flats/common/common-6-3e4005785b5efa-24.webp`
- `public/flats/common/common-6-3e4005785b5efa-320.webp`
- `public/flats/common/common-6-3e4005785b5efa-640.avif`
- `public/flats/common/common-6-3e4005785b5efa-640.webp`
- `public/flats/common/common-7-51d16b9d2e61d3-1280.avif`
- `public/flats/common/common-7-51d16b9d2e61d3-1280.webp`
- `public/flats/common/common-7-51d16b9d2e61d3-2048.avif`
- `public/flats/common/common-7-51d16b9d2e61d3-2048.webp`
- `public/flats/common/common-7-51d16b9d2e61d3-24.webp`
- `public/flats/common/common-7-51d16b9d2e61d3-320.webp`
- `public/flats/common/common-7-51d16b9d2e61d3-640.avif`
- `public/flats/common/common-7-51d16b9d2e61d3-640.webp`
- `public/flats/common/common-8-29204f15836156-1280.avif`
- `public/flats/common/common-8-29204f15836156-1280.webp`
- `public/flats/common/common-8-29204f15836156-2048.avif`
- `public/flats/common/common-8-29204f15836156-2048.webp`
- `public/flats/common/common-8-29204f15836156-24.webp`
- `public/flats/common/common-8-29204f15836156-320.webp`
- `public/flats/common/common-8-29204f15836156-640.avif`
- `public/flats/common/common-8-29204f15836156-640.webp`
- `public/flats/common/common-9-19a31679238492-1280.avif`
- `public/flats/common/common-9-19a31679238492-1280.webp`
- `public/flats/common/common-9-19a31679238492-2048.avif`
- `public/flats/common/common-9-19a31679238492-2048.webp`
- `public/flats/common/common-9-19a31679238492-24.webp`
- `public/flats/common/common-9-19a31679238492-320.webp`
- `public/flats/common/common-9-19a31679238492-640.avif`
- `public/flats/common/common-9-19a31679238492-640.webp`
- `public/flats/common/plan-be90d827fbcd0a-1280.avif`
- `public/flats/common/plan-be90d827fbcd0a-1280.webp`
- `public/flats/common/plan-be90d827fbcd0a-2048.avif`
- `public/flats/common/plan-be90d827fbcd0a-2048.webp`
- `public/flats/common/plan-be90d827fbcd0a-24.webp`
- `public/flats/common/plan-be90d827fbcd0a-320.webp`
- `public/flats/common/plan-be90d827fbcd0a-640.avif`
- `public/flats/common/plan-be90d827fbcd0a-640.webp`

## Step 10 — A3 author-supplied interiors and live terrace

- Imported the uploaded A3 Blender model as a single reusable 2.1 MB meshopt GLB for floors 2–11. Preserved the source metre scale and orientation; cut elevated geometry at 1.36 m to expose the furnished room layout. Camera context and ceilings are excluded. The model uses source material colours rather than full Cycles shaders.
- A3 now lifts as real geometry in residential floor selection and opens a live 3D room view. The remaining three flats and Floor 1 retain their previous photo presentation. Full plan and new A3 photo gallery are separately accessible. New spatial deep links return to the same live view when a photo closes.
- Extracted PDF pages 2–14: page 2 overhead, 11 original photographs on pages 3–10 and 12–14, and page 11 dimensioned plan. Page 1 is excluded. The original PDF and Blender file are included in incoming.
- Terrace selection now stays on the existing live roof mesh, with unrestricted azimuth, zoom, pan and seven registered amenity hotspots linked to the supplied day/night photos. Software fallback retains the pre-existing static photo experience.
- Maintained the existing exterior, Ground, basements, floor schedule, inventory and photo data for all other residences. No new npm dependencies.
- Deliberately updated the tests for shared A3 media and old deep-link redirects, and added spatial picking and gallery routing coverage. See qa/step10 for the verification record.

## Step 11 · Blender sections throughout floors 1–11

- Floor 1 now uses the same A3 geometry, furnished plan, dimensioned drawing and eleven interior photos as every upper floor. Floor-specific sales data stays separate.
- All residential levels display the new A2 and A4 cutaways. Enter either flat to switch to its dedicated interior scene and explore the mapped rooms. The two flats retain their respective eight-photo galleries.
- Shared apartment instances use one depth reset per section and independent hover springs. Picking follows the camera projection through azimuth, tilt, pan and zoom. Hover retains the lifted lower edge.
- Added responsive room controls, room-to-photo numbering, live links, gallery returns and software fallback support. Both new pairs of web assets are embedded in the offline build.
- Updated route expectations in `tests/step7.test.ts` and `tests/showcase.test.ts`. Expanded `tests/spatial.test.ts` to verify all levels, assets, room links, picking and software fallback. Adjusted `tests/roof-tour.mjs` to expect only one photo in WebGL residential overviews. Added offline browser checks under `tests/step11*.mjs`.
- [File inventory](qa/step11/changes.md) and [QA notes](qa/step11/README.md)

## Step 18 · Lighting pilot for approval

A1, Ground reception and Basement 01 use registered lighting driven by the rooftop night transition. Added map generation, software rendering support and regression checks. See STEP18-PILOT.md for coverage, changes and test results.
