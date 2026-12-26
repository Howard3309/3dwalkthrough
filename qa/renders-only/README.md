# Furnished render checks

Open [the local screenshot gallery](index.html) after extracting the ZIP. All captures are from the offline build. Rotation is measured from the original 45° view for each level. The screenshots show WebGL first, followed by the apartment selections and the software viewer.

## What changed

The furnished cutaways keep their original images while the floor turns. The same image stays mounted on each flat. Ground uses the existing angled site render. A turn changes the perspective of the sheet and cannot reveal the backs of furniture. The structural core, tower and parking remain 3D.

The four reattached PNGs matched the previous masters byte for byte. Desktop uses the 4096 px WebP files derived from these images. The phone view uses 1440 px copies. The attached source ZIP has SHA-256 `5ca2b943831d23181da269e45f789f0e603033c759b1c5dc9cad5421ab355548`.

## Verification

| Test | Result |
| --- | --- |
| [TypeScript](typecheck.txt) | Passed |
| [Unit tests](unit.txt) | All 58 passed |
| [Production build](build.txt) | Next.js completed successfully |
| [WebGL with software GPU](orbit-webgl.txt) | Floor 7 and Ground completed full turns in 45° steps, large pointer drags and resets. The original images stayed visible. The scene check found no apartment or Ground interiors taking their place. |
| [Software viewer](orbit-software.txt) | Full turns in 15° steps. Verified all 11 level URLs and status text, each flat after a 90° turn, hover, keyboard shortcuts, individual plans, eight pins per flat, first room photo and return, and the phone image source. |
| [Ground interaction](ground.txt) | 31 active areas. Verified the rear service link, zoom, night mode and dining photo. |

## Repeat locally

With dependencies installed, run the commands below in the project root. Set `BROWSER_PATH` to your Chromium executable first.

```sh
npm run typecheck
npm test
npm run build
npm run preview:offline
npm run test:orbit
LIVE=1 QUICK=1 npm run test:orbit
node tests/ground-motion.mjs
```

To check WebGL at each 15° interval, omit `QUICK=1`. The separate Ground motion test writes its night capture to `qa/step7/cached-night.jpg`. The run in this review is saved as `fallback/ground-night.jpg` to preserve the earlier review.
