# Step 13 · Basement verification

Open [Compare.html](Compare.html) directly after extracting the ZIP. Select either level and drag the opacity slider. Both Blender views and the architect’s linework use the same rectangle on the sheet and the same number of pixels per drawing point. [Basement 01](register01.jpg) and [Basement 02](register02.jpg) are saved comparison views.

## Geometry

- The source is [the shared drawing](../../incoming/drawings/basement.pdf). The bay pass reads 39 grey five-segment paths and collapses two repeat plots with identical bounds. The duplicates start at PDF points (118.903, 425.862) and (118.903, 397.147). The drawing prints a count of 38. The model retains all 37 unique positions.
- Each scene has 2,277 mesh objects in 44 collections, plus three cameras and lighting. Each has 37 car and bay groups, two lifts, two staircases, a two-way ramp, a structural collection and a camera collection. Both files were reopened in Blender 4.3.2 with script execution disabled and rendered in Cycles. [01 proof](Serilingampally-Basement-01-cycles.jpg) and [02 proof](Serilingampally-Basement-02-cycles.jpg).
- The parking tests read the actual compressed GLBs. Each car group is checked against its surveyed centre. The tests cover all 84 interactive targets, lift and return, no overlap with pier traces or other bays, one complete orbit in 15° increments at four locations per deck, a raised transparent upper deck, URL restoration and gallery back navigation.
- Each GLB is 642,940 bytes. Geometry is assembled on first use. The selected deck is a single visible draw batch, with one depth reset and a shared upper-deck draw on Basement 02. This is the parking contribution, excluding the existing tower, surroundings and post-processing.

## Checks

| Verification | Record |
| --- | --- |
| TypeScript | [typecheck](typecheck.txt) |
| 74 Node tests, no failures | [regression](regression.txt) |
| Next production build | [build](build.txt) |
| Single-file preview and 70 verified embedded resources | [offline](offline.txt) and [hashes](embedded-assets.txt) |
| Offline Chromium WebGL and 390 px viewport | [browser](browser.txt) |
| Emulated touch input, orbit, reset and gallery | [touch](touch.txt) |
| WebGL disabled, existing apartment, Ground and both parking flows | [software](software.txt) |
| Added and modified project files | [manifest](changes.md) |

The offline runs use Chromium with the network disabled. WebGL tests use SwiftShader on low quality with reduced motion. The touch run uses emulation. Physical phones, Safari, hardware GPU frame rates and construction dimensions beyond the supplied drawing were outside these checks. The garage photograph is shared across all targets.

## Reproduce

Run from the project root after installing the locked packages. Point BROWSER_PATH to a local Chromium executable.

```sh
npm run typecheck
npm test
npm run build
npm run preview:offline
node scripts/check-offline-flats.mjs
node tests/step13.mjs
node tests/step13-touch.mjs
node tests/step13-fallback.mjs
node tests/step13-registration.mjs
```

To refresh proof images from the supplied models, use Blender and Python with PyMuPDF installed. The checked-in comparison works directly without these tools.

```sh
python scripts/blender13/registration.py
for scene in incoming/Serilingampally-Basement-*.blend
do
  blender --disable-autoexec -b "$scene" -P scripts/blender13/preview.py
  blender --disable-autoexec -b "$scene" -P scripts/blender13/registration.py
done
node scripts/blender13/compare.mjs
```
