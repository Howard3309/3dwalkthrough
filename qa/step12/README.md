# Step 12 verification

## Run locally

Run `npm ci`, `npm run typecheck`, `npm test`, `npm run build` and `npm run preview:offline` at the project root. The browser tests accept a Chromium executable in BROWSER_PATH and the offline file in HTML. The default input is preview/Serilingampally.html.

```sh
node scripts/check-offline-flats.mjs
BROWSER_PATH=/path/to/chromium node tests/step12.mjs
BROWSER_PATH=/path/to/chromium node tests/step12-fallback.mjs
```

- [TypeScript](typecheck.txt), [72 tests](tests.txt), [production build](build.txt), [offline build](preview.txt) and [66 embedded models and gallery assets checked byte-for-byte](assets.txt). npm reported an environment warning for the http-proxy configuration.
- [Blender reopened each new source](native.txt) with three cameras and no linked libraries. These are low-sample Cycles proofs of the native geometry. The WebGL version uses the scene lighting, compressed geometry and vertex swatches. [A1 cutaway](Flat-A1-Cutaway-cycles.jpg) · [A1 interior](Flat-A1-Interiors-cycles.jpg) · [Ground](Serilingampally-Common-cycles.jpg).
- [Live browser checks](browser.txt) run with networking disabled in Chromium using SwiftShader and reduced motion. The separate [software fallback](fallback.txt) checks all four furnished plan counts, A3 photo restoration and the Ground reception route.
- The A1 model is present in the southwest position on all eleven residential levels. The automated checks compare the compressed A1 slab bounds to the designated footprint, check every room link and test ray intersection from several angles. The Ground test decodes the actual GLB, checks 27 zone batches and four drive targets, follows every photo route and tests reception picking every 15° through a complete orbit with zoom and pan.
- Desktop verification uses 1080 × 710. The phone screenshots use a 390 × 844 browser viewport. No physical phone, Safari or hardware GPU benchmark was used. The tests cover A1 on the first and top residential floors in the browser and all eleven floors through unit checks. Earlier screenshot folders describe historical versions.

## A1

[Floor 1](floor-1.jpg) · [Hover](hover-a1.jpg) · [Interior](a1-interior.jpg) · [Reverse side](a1-opposite.jpg) · [Orbit](a1-orbit.jpg) · [Gallery](a1-gallery.jpg) · [Floor 11 mobile](a1-mobile.jpg)

## Ground

[Default](ground.jpg) · [Opposite heading](ground-opposite.jpg) · [Reception hover](ground-reception.jpg) · [Reception gallery](reception-gallery.jpg) · [After dragging](ground-orbit.jpg) · [Mobile](ground-mobile.jpg)

[Change list](changes.md) · [Model assumptions](../../ASSUMPTIONS.md)
