# Terrace and orbit verification

## Open the viewer

Select Terrace in the floor selector. Start with the pool wing at the top. Check that the western timber deck and southwest yoga lawn appear on the left. Try switching Day and Night with the roof turned. Select a pin or tap the highlighted part of the deck. Use the Day or Night button in the viewer to keep the same vantage point. Escape returns to the same angle. Full plan shows the original overhead render.

On a residential floor, press on a lifted photo or its label, then drag diagonally. Ground supports the same gesture starting on a courtyard or room. A tap or click should open the selected space. A drag should leave the floor selector active. Right-drag, Shift-drag and a two-finger slide pan. Press 45° to reset. The photo on each cutaway stays on a single registered plane. Content inside a photograph has no independent parallax.

## Capture index

| Folder | Checks |
| --- | --- |
| webgl | Chromium WebGL with SwiftShader at 860 × 600. Images 01–04 show the day and night overview and poolside. Images 05–08 pair Ground and Floor 6 at rest and after diagonal drag. |
| offline | Self-contained viewer with WebGL disabled. The filenames cover both lighting settings, the full plan, four viewpoint pairs, hover drags and the 390 px touch sequence. |
| production | HTTP-served Next.js production bundle, including a check of the 7680 px pool image on zoom. |
| motion | Floor and Ground after a drag during the selection transition with reduced motion off. |

See the refreshed desktop and phone captures in `qa/rotate/interaction-software` for A1–A4 hover, dimming, pan, zoom and Ground. The older Step 7 notes describe its historical camera limits. No physical phone or client GPU was available.

## Reproduce

Use a local installation of Chrome or Chromium. Supply the executable path in BROWSER_PATH. For production checks, run the built Next.js project and set SHOWCASE_URL to the local server root, including its trailing slash. The tests default to the standalone HTML where supported.

```sh
npm ci
npm run typecheck
npm test
npm run preview:offline
npm run build
node tests/terrace.mjs
node tests/hover-fade.mjs
node tests/rotation.mjs
npm run test:orbit
```

With SHOWCASE_URL set, run `node tests/terrace.mjs` and `node tests/photo-states.mjs` to exercise network-delivered assets, delayed responses and recovery. For live rendering set LIVE=1 on the terrace test. Mobile coverage uses Chromium touch emulation.

## Build checks

The Next.js production page reports 104 kB first-load JavaScript for the route shell. This number excludes lazy scene assets. The TypeScript check and all 64 unit tests passed. Browser tests exercise the 18 px lift, 0.60 exposure on neighbours, mobile pan and pinch, photo retries, Ground selection, both basements, tower rotation, all 11 floors, all four furnished plans and their room pins. The shared rendering path uses the original photographic images throughout a turn.

The sandbox prevented the Next CLI from listing network interfaces when starting a server. The production check served the compiled Next app via its request handler bound to localhost. No server changes are required in the distributed project.
