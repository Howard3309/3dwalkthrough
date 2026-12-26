# Photo-only floor checks

Open [index.html](index.html) after extracting the project. Choose WebGL or Software viewer, then a state. The two columns pair 1280 × 800 and 390 × 844. Select an image to enlarge it.

## Measurements and evidence

| Check | Observed result |
| --- | --- |
| [TypeScript](typecheck.txt) | Exit 0 |
| [Unit tests](unit.txt) | 61 passed, 0 failed, 0 skipped |
| [Offline HTML](offline.txt) | Exit 0. The build produced 133,582,693 bytes |
| [Next.js production build](build.txt) | Exit 0. Static pages 5 of 5, first load for / reported as 104 kB |
| [WebGL](webgl.txt) and [software](software.txt) | Floor 7 and Ground on both screen sizes. All four hover lifts measured 18 CSS px, each neighbour at 0.60 brightness. The card remained clear at rest and hover. The pointer retained the active flat along the lifted lower edge. |
| Drag and reset | Checked the compass, and the actual camera direction in WebGL. Four pointer moves per drag, with one visible image per flat or one for Ground. No duplicate image or apartment geometry appeared. The 45° button restored the original coordinates and 1440 px source after pan and 4096 px zoom. |
| [Software interactions](software.txt) | Floor URLs and announcements 1 through 11. Clicked all four panned images, opened the first room and returned. Keys 1–4 and Escape passed. |
| [Loading and touch](states.txt) | Blocked A1, failed the initial request, retried, and repeated with Ground. No 4K request before zoom. A4 kept its 1440 px image during a failed 4K upgrade. One-finger pan, pinch, tap, wheel, Full plan, both basement rotations and tower rotation passed in Chromium. |
| [Level motion](floor-motion.txt) and [Ground motion](ground-motion.txt) | Checked normal motion, interrupted floor selection, hover, return and all 31 exposed Ground areas. Tested the rear service and dining room links, zoom and night mode. |
| [Offline WebGL links](offline-links.txt) and [production links](states.txt) | A3 with and without a legacy 3D pin opens the furnished plan with eight markers. An ordinary gallery URL opens its photo and returns to the plan. The offline WebGL check also exercised Escape, a pan and selectFlat for A4. |

## Coverage

The side-by-side overview captures use the offline build. The failure captures use controlled HTTP responses against the production app. The overview checks ran before the final deep-link change. The final build was checked again for those links, touch behavior, load errors and a WebGL drag. No galleries or project images were regenerated.

The tests used Chromium with SwiftShader for WebGL and a separate run with WebGL disabled. Phone hover was simulated with a pointer at 390 px. Touch gestures used Chromium touch emulation. Physical devices, GPU frame times, Safari and Firefox were not tested. The longer combined test:step7 suite was updated but was not run end to end. The focused checks above ran separately.

## Reproduce

Run from the project root with dependencies installed and BROWSER_PATH pointing to Chromium. The command name test:orbit is retained for compatibility.

```sh
npm run typecheck
npm test
npm run preview:offline
npm run test:orbit
LIVE=1 npm run test:orbit
node tests/floor-motion.mjs
node tests/ground-motion.mjs
npm run build
npm run start -- -p 3399 -H 127.0.0.1
```

In a second terminal run the HTTP checks.

```sh
SHOWCASE_URL=http://127.0.0.1:3399/ node tests/photo-states.mjs
```

The original Ground test writes its night capture to qa/step7/cached-night.jpg. Its new capture is stored here in software/cached-night.jpg to preserve the previous release.
