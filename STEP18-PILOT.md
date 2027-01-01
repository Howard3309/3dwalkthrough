# Serilingampally Step 18 · Lighting pilot

Historical sign-off record. For the completed release, see [STEP18-LIGHTING.md](STEP18-LIGHTING.md).

Switch to Night, select a residential level and open A1. Then select Ground and look at the reception desk by the ramp, or open Basement 01. Use the existing orbit, hover, full plan and gallery controls. Compare with Day in each location.

## What changed

| Pilot | Coverage | Lighting target |
| --- | --- | --- |
| A1 on Floors 1–11 | Drawing, living, dining, kitchen, store, pooja, master, children’s and guest bedrooms, dressing and closet, toilets and powder, service room, outdoor seating, balconies and utility | Warm 2,850 K. Pools at the existing lamps, soft coves, narrower downlight centres and vanity light |
| Ground | Reception desk, joinery, seating, room entry and marble within the surveyed reception boundary | Warm 3,200 K. Desk light and a graze across the return |
| Basement 01 | Driving aisles, 37 marked parking bays, the unmarked floor, ramp and its edges, lift doors and landings, both stairs | Neutral 4,000 K. Continuous fill with linear light and softer wayfinding markers |

These are visual colour targets white-balanced for the existing environment. They are not measured lux or colour temperature. The parking schedule still prints 38. The original survey contains 37 distinct marked bays. No bay or fixture geometry was added.

A2, A3, A4, the residential bridge and Basement 02 are unchanged. Ground areas held for approval include the entrance, lobby, waiting, co-working, offices, banquet hall, stage, games, multipurpose, dining, kitchen, washrooms, tot lots, corridors, lift and stair areas, driveways and all other ground zones. Terrace geometry, night party, lighting and day and night galleries are unchanged.

## How it works

- The existing rooftop dusk uniform drives the three material paths. Day uses 0.8% of the night light contribution in the live model. Baked indirect light is evaluated in the same local frame as contact shadows, before tone mapping. No new meshes, point lights, passes or animation loops are used.
- The red channel exactly preserves the existing contact map. The new green and blue channels carry light distribution and accents. They use the original texture sizes and the original single sample. Each family loads on selection. A1 uses one map on both model detail levels and on every storey.
- Five registered light layers were rendered for A1 and Ground software angled views, the A1 floor tile and furnished plan, and the furnished Ground plan. They travel with the original pictures and cannot intercept input. In software mode A1 and reception use their original images during daytime. The software parking rasterizer unprojects visible pixels into the same B01 map at night.
- The exterior-only orbit cache has no exposed pilot interiors. It remains unchanged. The source photos in the room and amenity galleries, printed drawings and walkthrough video are unchanged. No generated replacement photography is included.
- New implementation files include scene/sectionLight.ts, scene/softwareLight.ts, components/PlanLighting.tsx and scripts/lighting18.mjs. Integration touches scene/World.tsx, Selection.tsx, spatial.ts, commonModel.ts, parkingModel.ts, surfaceDetail.ts, projected.ts, software.ts, components/AngledImage.tsx, FloorPlans.tsx, Showcase.tsx, SharedSpaces.tsx and app/globals.css. No dependency or routing changes.

## Verification

The QA folder contains desktop WebGL captures from the same native cameras, with a crop transform for details. The before and after passes use the Step 17 and Step 18 offline builds in Chromium 158. They match positions, orientation, lens, crop, triangle counts, draw calls and texture counts in both day and night modes.

| View | Calls before and after | Textures | Mean absolute day change on 0–255 scale |
| --- | ---: | ---: | ---: |
| Floor 7 A1 | 195 | 31 | 0.90 |
| Reception | 188 | 32 | 0.36 |
| B01 | 156 | 33 | 0.72 |

No pixel in the three night comparison crops had all RGB channels above 249. Statistics concern these crops only. The offline file grew from 158,651,495 to 159,853,239 bytes, about 0.76%. Physical phone FPS and startup latency have not been measured. Phone views used Chromium at 390 × 844 with software WebGL and a separate WebGL-disabled run. See qa/step18/mobile, software, before, after, comparison.json and test logs. The full resolution comparison PNGs can be regenerated from those captures.

Typecheck, the 93-test suite, production build and offline preview passed. The production build reports 104 kB first-load JavaScript on the main route, excluding lazy scene assets. No outbound requests were observed in the offline browser checks.

## Rebuild

Use Node 24 and npm ci. The lighting maps are already included. Rebuild with node scripts/lighting18.mjs after a contact bake changes. Run npm run typecheck, npm test, npm run build and npm run preview:offline. The offline output is preview/Serilingampally.html.

For visual QA set BROWSER_PATH to a Chromium executable. Use node tests/step18-captures.mjs after for the live crops, node tests/step18-mobile.mjs for the mobile-size live view and node tests/step18-software.mjs for fallback. To refresh the baseline, use node tests/step18-captures.mjs before followed by the file URL of the unchanged Step 17 HTML as its second argument. Run node tests/step18-review.mjs to compare the captures. The release archive keeps the raw captures and logs. Generated comparison sheets are supplied separately.
