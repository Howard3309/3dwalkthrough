# Terrace evening gallery

## Source verification

[The scene comparison](camera-check.log) opens both the original terrace file and the editable evening copy. The supplied file reports a newer Blender build. The comparison uses object transforms and parent data because Blender may leave cached world matrices unevaluated for viewport-hidden objects.

- All 15 morning and night markers agree on the camera transform, focal length, sensor width, sensor fit and lens shift. The [camera report](camera-check.json) records each view.
- All 2,017 original mesh objects in the night scene match the staged file on geometry fingerprints, material assignments, names, authored transforms, parent relationships and render visibility. The 26 added mesh objects comprise eight guest groups, their contact shadows and grouped party props. Both new guest textures are packed.
- [Render settings and instructions](../../scripts/evening/README.md) describe how to edit the evening copy and how to regenerate the gallery from the original. [Cycles run](blender.log) records the rendered cameras. [Encoding log](encode.log) lists the full-size WebPs and thumbnails.
- To recheck the source assets, run `sha256sum -c qa/step15/originals.sha256` and `sha256sum -c qa/step16/new.sha256` at the project root. [PNG checksums](renders.sha256) apply to the separate package of full-resolution renders.
- See [the file manifest](changes.md) for changes since Step 15. The archived QA folders for prior steps refer to those releases.

## Viewer checks

| Check | Result |
| --- | --- |
| [TypeScript](typecheck.log) | Passed |
| [Unit tests](tests.log) | 78 passed, 0 failed, 0 skipped |
| [Next.js production](build.log) | Passed, 104 kB first load on the home route |
| [Offline preview](preview.log) | Built with both sets and both plans |
| [Terrace](terrace-assets.log) | 67 terrace assets and 96 exterior frames byte-checked in the offline file |
| [Other areas](other-assets.log) | 70 models, photos and plans checked in the offline file |

All browser checks use local HTML with networking disabled. The [software fallback](fallback.log) opened every hotspot in both modes and decoded all 30 photographs, both plans and matching thumbnails. In the [normal motion check](motion.log), the direct link to the swimming pool retained a 140% zoom and a 64 px right, 42 px upward pan through three lighting switches. Each transition settled to a single image, kept its URL and returned to the roof in the chosen lighting mode.

The [live roof](terrace.jpg) uses the same ten mesh batches as Step 15. The [gym hover](gym-hover.jpg) stays on the glass pavilion [after a 365.55° turn](gym-orbit-hover.jpg). The corresponding numbered markers opened the gym, pool and lift lobby. The [pool gallery](fallback-night-C2.jpg) and [lawn and private dining](fallback-night-C9.jpg) show the evening photographs in the software viewer.

The [Chromium WebGL run](webgl.log) exercised the low tier in offline mode with SwiftShader. It verified both plans, every full-size image and thumbnail source, the photo count, a mode switch at 140% on C09, and night hotspot links back to the pool, party lawn and lift lobby. It also checked all 11 marker centres at 390 × 844 and opened [C07 from the narrow view](mobile-yoga.jpg). The WebGL and software runs finished without page errors or network requests.

The [touch run](night-touch.log) selected Night on the building, tapped the yoga garden and switched C07 to Day and back to Night in the gallery. All 13 controls checked at 390 × 844 and 1200 × 760 were reachable. These checks use Chromium device emulation. Physical phones, Safari and hardware GPU performance remain untested. See the [desktop night view](touch-night.jpg) and [mobile view](touch-mobile.jpg).

Blender reported a newer-source-version warning, CPU topology discovery notices and 0.02 MB of unreleased memory on exit. It returned exit code 0 after saving all 15 frames. The PNGs were decoded and dimension-checked before packaging.
