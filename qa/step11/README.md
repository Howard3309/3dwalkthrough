# Step 11 verification

## Reproduce

Run the build commands in the project README. Point BROWSER_PATH to Chromium with WebGL 2 and run the two Step 11 browser scripts from the project root. The default input is the output of npm run preview:offline. The HTML environment variable can point to a copy in another directory. The tests run with networking disabled.

## Coverage

- TypeScript, 70 automated tests and the Next.js production build. See [typecheck](typecheck.txt), [tests](tests.txt) and [build](build.txt).
- Navigation and asset checks cover A2, A3 and A4 on each level from 1 through 11. Unit tests cover every room link, four picking directions and five parallel projection headings with pan and zoom.
- Chromium with software WebGL checks Floor 1, projection-based pointer selection, model visibility, the gallery and its return path, then Floor 11. The browser run uses reduced motion for repeatable stills.
- A separate browser run disables WebGL and checks the A3 room link plus all four furnished plans. See [fallback results](fallback.txt).
- [Offline asset check](assets.txt) covers the five compressed models, eleven A3 photos, A3 furnished and dimensioned plans, eight A2 photos and eight A4 photos. Run `node scripts/check-offline-flats.mjs` to compare their embedded bytes to the project files.
- The 390 px phone view uses Chromium viewport emulation. No physical phone, Safari or client GPU benchmark was used. The screenshots represent selected states. Per-floor navigation tests cover the intermediate levels.

## Views

[First floor](floor-1.jpg) · [A2 hover](hover-A2.jpg) · [Eleventh floor](floor-11.jpg)

[A2](A2.jpg) · [A3](A3.jpg) · [A4](A4.jpg) · [A4 after orbit](A4-orbit.jpg)

[First-floor A3 gallery](A3-first-floor-gallery.jpg) · [A3 software gallery](A3-fallback-gallery.jpg) · [A3 mobile](A3-mobile.jpg) · [Plan on mobile](plan-mobile.jpg)

[Changed files](changes.md)

## Source integrity

[Originals and model checksums](sources.txt) document the four uploaded files and five GLBs. The project preserves all 1,481 original paths. Of those, 1,457 files are byte-identical to Step 10 and 24 files were edited. The newly supplied models and their derivatives have their own paths.

[Offline browser run](browser.txt) passed on the final HTML in Chromium, including room selection, gallery return, orbit, mobile framing and the Floor 11 plan.
