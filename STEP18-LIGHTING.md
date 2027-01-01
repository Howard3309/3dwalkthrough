# Step 18 · Architectural lighting

This release rolls out the approved A1, Reception and B01 pilot. Open the separate Serilingampally-Step18-Lighting.html in a current browser. WebGL 2 enables the live models. Select Night and a level. Switch back to Day at any time. Drag to orbit, hover to inspect, tap a space to see its photographs and use Full plan to inspect the drawings.

## Coverage

| Location | Visual target | Areas |
| --- | --- | --- |
| A1, A2, A3 and A4 on levels 1–11 | Warm 2,850 K | Drawing, living, dining, kitchen, wet kitchen where present, pooja, store, master bedroom, children's bedroom, guest bedroom, dressing and closet, toilets, powder room, service room, balconies, outdoor seating and utility. Light also follows the shared residential passage. |
| Ground arrival and work | Warm 3,200 K | Main entrance, reception, lobby, waiting, co-working and both offices. The original reception desk and feature wall retain the pilot treatment. The perimeter blends into the lit rooms next door. |
| Ground halls and services | Warm 3,200 K | Banquet hall, stage, dining, indoor games, multipurpose, kitchen, four washroom groups and rear service area. |
| Ground circulation and open space | Warm 3,200 K | Both tot lots, central passage and lift lobby, passenger and service lifts, both stairs, basement entry and exit, and the north, south, east and west driveways. The approach wash on the asphalt is active with Ground selected. |
| B01 and B02 | Neutral 4,000 K | Driving aisles, parking bays and open floor, ramps and their edges, stairs and landings, lift doors and lobbies. Each level retains its own cars and geometry. The supplied survey shows 37 marked bays against a schedule of 38. The unmarked floor receives fill light. |

The temperatures are visual targets for the existing exposure. No photometric survey was performed. No requested lighting area was intentionally skipped. The terrace remains the reference. Its models, night celebration and day and night images are unchanged. Individual room photographs, architectural drawings, the walkthrough video, and exterior-only orbit frames remain as supplied. The registered night layers affect the cutaway and plan views, including the Ground site studies. They do not relight people or change the original gallery photographs.

## Implementation

The existing day/night transition drives indirect light, cove and wall washes, lamps and linear lighting on existing surfaces. Live daylight retains 0.8% of the contribution. The original contact value is preserved in red. Green and blue store diffuse light and accent strength. The material reads all three from the same texture sample. There are no added light objects, geometry, render passes or animation loops.

Four flat maps serve all 44 instances and both model detail levels. Ground has one map. The parking models use one shared map because their coordinates and contact rasters match. Software parking reconstructs the visible surface position from depth. A set of 18 separate registrations covers angled views, individual plans, full-floor tiles, the passage, Ground plan and studies. These layers move with the underlying images. They are absent in daytime and never intercept clicks. The angled studies are registered from visible corners and can only approximate depth in the source artwork.

## Verification

The records are in qa/step18/release. The original pilot records in qa/step18 and STEP18-PILOT.md document the earlier sign-off.

| Low tier, selected view | Pilot and release draw calls | Release textures | Mean absolute day change on 0–255 scale |
| --- | ---: | ---: | ---: |
| A1 | 195 | 31 | 0.55 |
| A2 | 204 | 31 | 0.88 |
| A3 | 200 | 31 | 1.07 |
| A4 | 195 | 31 | 0.83 |
| Ground | 188 | 32 | 0.99 |
| B01 | 156 | 33 | 0.00 |
| B02 | 149 | 33 | 0.72 |

- Typecheck, 100 unit tests, production build and offline build passed. The root route reports 104 kB of first-load JS. The offline HTML is 162,457,451 bytes, 1.63% larger than the pilot.
- The pilot and final directories hold 16 matched day/night views each. Position, orientation, lens, crop, triangles and draw calls match for all 16. Texture counts held steady or fell. The reception close-up includes newly lit adjacent rooms. B01 was unchanged pixel for pixel. Under 0.04% of pixels in any tested night capture had all three channels above 249.
- Chromium 158 offline checks covered low-tier desktop and 390 × 844 touch emulation, single-flat room pins and galleries, hover, orbit, pinch and pan, keyboard shortcuts, Back, both parking decks, and switching the terrace gallery between day and night. WebGL-disabled checks covered desktop and phone layouts, furnished plans, Ground site views and parking. The touch test caught a label-hiding rule that also hid the light layers on Full plan. The rule now excludes the layers.
- The desktop capture uses Level 7 and the live mobile test uses Level 11. Automated data checks cover all 44 instances. Camera captures are representative. Each storey was not independently photographed.
- The cold-start comparison used a local file, low tier, a 1280 × 800 viewport and headless SwiftShader. The H1 LCP sample was 5.692 s for the pilot and 5.408 s here. The application ready signal was 25.01 s and 24.19 s respectively. Both had 231 resting calls and the same five orbit call counts. This single pair is a regression check. Physical mobile frame rates, real device load times and other browsers remain unmeasured.

## Reproduce

Use Node 24 and npm ci. The light assets are included. Run node scripts/lighting18.mjs to regenerate them when updating the lighting. Regenerate the standalone viewer with npm run preview:offline. The ZIP omits dependencies, build caches and the separately delivered HTML. It includes the original source media.

Set BROWSER_PATH to a Chromium executable for the browser checks. For a fresh baseline, supply the approved pilot HTML as an absolute file URL in PILOT_URL and the generated preview URL in FINAL_URL.

```sh
npm run typecheck
npm test
npm run build
npm run preview:offline
node tests/step18-release.mjs pilot "$PILOT_URL"
node tests/step18-release.mjs final
node tests/step18-compare.mjs
node tests/step18-mobile.mjs
node tests/step18-software.mjs
node tests/step18-startup.mjs "$PILOT_URL" "$FINAL_URL"
```

The original tests/step17-keys.mjs, tests/step17-journey.mjs and tests/step17-step15-night.mjs cover keyboard, touch and the roof. The release run redirected the latter two screenshot destinations into qa/step18/release/regression to preserve the prior captures.
