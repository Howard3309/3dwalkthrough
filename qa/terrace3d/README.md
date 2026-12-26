# 3D terrace verification

## Opening the tower

[Daylight opening](01-opening.jpg) and [night opening](06-night.jpg) show the complete tower. The camera looks down from the northeast. The scene contains the attached roof before any pointer interaction. There is no need to pick a floor first.

The WebGL check used Chromium with SwiftShader, the low quality setting and a 1280 × 800 viewport. On the initial frame both the selected and hovered levels were null. The terrace was visible at 41.62 m. The renderer reported 239 draw calls for the complete scene. This is one observed frame, not a hardware performance benchmark.

## Roof registration

[North close-up](02-north.webp) and [south close-up](03-south.webp) are direct camera captures from the tower scene. The main pool remains north of the bridge. The rectangular shallow pool is raised at its southwest edge. The two southern gardens, private dining deck, exercise equipment and western pool deck all remain in the Blender coordinate system.

The GLB contains seven batches and occupies 3,944,588 bytes. The opening test confirms the main water envelope at 21.336 m × 9.144 m, verifies the splash pool is higher and checks that no existing crown or screen instance breaks the water surface. Only the terrace entry changed in the structural baseline.

## Interaction

Clicking the main pool opens the [selected plan](04-selected.jpg). The first pin opens [Poolside](05-poolside.jpg). Esc steps back through the plan and returns to the tower. The 390 px software path uses the [portrait cache](07-cached-mobile.jpg) and [same terrace plan](08-mobile-terrace.jpg).

## Repeat the checks

Install the locked packages and set `BROWSER_PATH` to a Chromium executable. Run the commands from the project root.

```sh
npm run typecheck
npm test
npm run build
npm run preview:offline
node tests/roof.mjs
node tests/roof-tour.mjs
node tests/roof-mobile.mjs
```

The source building and render selection use different visual representations. The live tower uses the converted mesh in WebGL. Devices without WebGL step through exterior captures. Selecting Terrace uses the original photographs and hotspots in both cases.

## Recorded results

- Typecheck and production build succeeded. Next.js generated five static pages and reported 104 kB of first-load JavaScript for the main route. The GLB and media load separately.
- The unit run passed all 65 tests. The self-contained build completed, and the embedded model matches the standalone GLB byte for byte.
- The production WebGL drag test changed camera heading by about 88° without selecting a level. Choosing Floor 11 raised the terrace from 41.62 m to 54.62 m and reduced its opacity to 15%. Esc restored 41.62 m, full opacity and the previous orbit angle.
- The 390 × 844 touch check with WebGL disabled loaded the new portrait opening, selected Terrace from the floor sheet and opened the Poolside gallery from the first marker.
- The tests used Chromium on the build machine. Physical phones, Safari and a hardware GPU were not tested.
