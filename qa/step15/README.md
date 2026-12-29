# Terrace B · verification

The source for this update was Serilingampally Step 14 Alignment. Only the Terrace entry changed in the structural snapshot. The site, apartments, common areas and parking keep their Step 14 assets.

## Source and asset checks

- [Original upload hashes](originals.sha256) cover the Blender file and the 15 full-size morning photos, all copied byte for byte. Check with `sha256sum -c qa/step15/originals.sha256` from the project root.
- [The Blender export](mesh-batches.log) records the uncompressed triangle counts and bounds for the ten roof batches. The GLB is 6,252,132 bytes after compression. The tower still owns the slab and the roof datum of 41.62 m.
- [Terrace verification](terrace-assets.log) checks the 37 embedded terrace files, including the GLB, and all 96 day and night [orbit frames](orbit-cache.log). [Existing galleries and models](other-assets.log) checks another 70 embedded files. Both logs end with the offline HTML digest.
- [Changed files](changes.md) includes the previous terrace photos removed from the public folder. Screenshots inside earlier QA folders document older releases and are separate from the website.

## Build and regression checks

| Command | Result |
| --- | --- |
| [npm run typecheck](typecheck.log) | Passed |
| [npm test](unit.log) | 78 passed, 0 failed |
| [npm run build](build.log) | Next.js production build passed |
| [npm run preview:offline](preview.log) | Standalone HTML built and checked |

The controls were exercised from a local HTML file in offline Chromium. The fallback run disabled WebGL entirely. The live run used the low quality tier and software WebGL 2. The small-screen check uses Chromium touch emulation at 390 × 844. Physical handsets were not tested.

## Browser walkthrough

- [Live WebGL log](webgl.log) covers the [opening view](terrace.jpg), [rotation](terrace-orbit.jpg) and the glass gym marker [before](gym-hover.jpg) and [after](gym-orbit-hover.jpg) a measured 365.55° turn. The marker opened [C05](glass-gym.jpg). Pool and lobby links opened C02 and C13. The viewer decoded all 15 photographs in sequence through [C15](infinity-edge.jpg) with no network requests or page errors.
- [Software mode](fallback.log) exercised all 11 markers and all 15 full-size photos offline. Compare [day](fallback.jpg), [night](fallback-night.jpg) and [the final shot](fallback-infinity-edge.jpg).
- The final stylesheet improves night contrast and moves the mobile card clear of the plan controls. JavaScript and assets match the orbit test byte for byte. See [the follow-up check](night-touch.log) and the [desktop](night.jpg), [portrait](mobile.jpg) and [yoga gallery](mobile-yoga.jpg) captures.

To reproduce these checks, use the commands in the [project README](../../README.md).
