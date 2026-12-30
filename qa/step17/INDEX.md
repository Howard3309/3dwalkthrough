# Step 17 · Visual review

Extract the entire QA archive. Open qa/step17/index.html in a current browser. Use the selector to choose a view, then drag the divider. Step 16 is on the left. Step 17 is on the right. The links below the viewer open the full-size captures. The review uses only the local before and after folders. It is separate from the standalone interactive website.

## What to inspect

- Arrival and elevations show terracotta variation, screen positions, glass response, trees and planting. The entrance capture shows the road, gate, vehicle and kerbs.
- Floors 1, 7 and 11 share the registered apartment layout. Four hover and four room views show selection, room labels and the faded adjoining wings.
- The Ground and two basement views can be checked against the annotated original drawings in drawings/. The 38-space discrepancy is explained in ASSUMPTIONS.md.
- Compare the day and night terrace, the night tower, the mobile tower and the mobile floor. The live 3D lighting is an approximation of the photographic interiors and roof gallery.
- Where responsive framing has changed, the before and after files use the same viewport and navigation inputs. Use the camera coordinates in the two metrics.json files to check framing. The north, east, south, west and entrance captures use explicit fixed camera transforms.

## Checks for this release

All 20 route-based views matched in level, lens and position within 0.0001 degrees and 0.0001 m. The five fixed exterior cameras use the same transforms in both runs. The toolbar and responsive spacing may differ between the two versions.

The file browser/step15.log records every C01–C15 morning and night photo loaded in a browser with WebGL disabled. browser/step15-night.log covers the live evening roof, clickable amenity targets and a round trip between day and night at the yoga photograph. The filenames retain the name of the earlier terrace test they extend.

browser/retry.jpg shows an intentionally damaged image inserted by the test in memory. browser/restored.jpg shows the same gallery item after a tap on Retry. The source photograph was unchanged.

## Evidence

| Location | Contents |
| --- | --- |
| before/ and after/ | Production screenshots, fixed WebGL captures and per-state renderer statistics |
| poses.json | Position and field-of-view differences recorded for the 20 route-based pairs |
| phases/ | TypeScript, unit suite, offline and Next.js build transcripts for each increment, plus browser evidence |
| browser/ | Offline navigation, software fallback, 15 morning and 15 night photos, view resizing, touch, failed photo retry and selected photo checks |
| drawings/ | Source plan annotations, 37 unique parking positions and registered Ground controls |
| drawing.log | Raw vector counts and coordinate residuals |
| changes.md and integrity.json | Release file comparison and selected source digests |
| PERFORMANCE.md at the archive root | Timing, renderer limits and the five review scores |

Phase 0 is the original project. Phases 1–8 use cumulative source snapshots, and phase 9 is the integrated release. The smoke captures are individual checks with smaller viewports. Use before/ and after/ for direct visual comparisons. Build and capture work overlapped. Some jobs were resumed from saved snapshots after workspace interruptions. The baseline screenshot series was completed in two browser sessions, so compare geometry and framing across those views and avoid treating the full baseline frame sequence as a single continuous timeline. The failed phase 4 shader candidate was excluded and the corrected phase was tested again. Logs are from the successful checks unless explicitly noted.

Most browser runs use the low tier, reduced motion and inspection mode to get reproducible end positions. They establish reachability, resource counts and image decoding. They cannot measure the feel of real-time camera easing on a GPU. The tests use Chromium, touch emulation and a separate no-WebGL browser context. Physical phones and tablets, native Safari, GPU frame rates, WebGL context recovery under sustained memory pressure and real-user network conditions remain unverified.
