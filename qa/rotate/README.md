# Residential alignment and rotation

Use Floor 6 to reproduce the original report. North-up shows A2 and A3 in the back row and A1 and A4 in front. A3 extends farther north in the floorplate data. The passage edges should remain parallel, the flat badges should stay upright and the photos should rotate together.

## Repeat the checks

Build the offline version with `npm run preview:offline`. Set `BROWSER_PATH` to Chromium or Chrome. For a server build set `SHOWCASE_URL` to the server root with a trailing slash.

- `node tests/rotation.mjs` checks the desktop layout at 2048 × 1176, a full turn using the four 90° steps, the 15° keyboard control, a 45° mouse drag, reset and a phone swipe at 390 × 844. `LIVE=1 node tests/rotation.mjs` checks the WebGL camera and the compact touch toolbar at 1280 × 800.
- `npm run test:orbit` checks the hover height, exposure, hit areas, zoom, pan and navigation. Add `LIVE=1` for WebGL. Use `node tests/photo-states.mjs` against the running HTTP build to exercise delayed photos, retry, touch, Ground and old flat URLs.
- `npm test` checks all four mapped edges at multiple headings, including headings close to the north-up position, the hover displacement and the inverse picking map.

The captures are organised by renderer. The older photo-views folder records the earlier fixed-camera version. These are browser checks with simulated touch input. The supplied cutouts show only their original furniture surfaces, even after a turn.

## Verification results

The offline build, Next.js production build, typecheck and all 61 unit tests passed. The production build reported 104 kB first-load JavaScript for the root route.

- Floor 6 completed 90°, 180°, 270° and 360° turns in both WebGL and software rendering. The 15° keyboard step, 45° drag and reset were checked separately. The final compact tablet layout left 33.7 CSS pixels between the toolbar and the front flats.
- All eleven levels passed selection and URL checks. All four photos opened the correct plan with eight markers after a 105° turn, zoom and pan. The 18 px lift and 60% brightness behaviour passed on both desktop and 390 px viewports.
- The mobile test caught a touch compatibility click propagating to the newly opened A2 plan. The repeat test confirmed the tap ends on the plan and a single Esc returns to the floor. Loading, retry, 4K upgrade, Full plan, Ground, both basements, tower and legacy links passed in the production server checks.

The WebGL checks used headless Chromium with SwiftShader. Touch and phone sizes were emulated. The north and right-15 WebGL captures show the revised compact toolbar clearance. The other WebGL rotation captures and the hover series precede that spacing adjustment.
