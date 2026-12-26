# Step 10 verification

- TypeScript check completed successfully.
- Node regression suite: 67 tests passed, 0 failures. Updated expectations are limited to A3 shared interior data and legacy A3 spatial links. All prior architecture freeze, floor motion, Ground, basement and roof data tests passed.
- Next production build completed successfully; 104 kB initial route JS as reported by Next (the lazy WebGL bundle and media are additional).
- Standalone HTML builds successfully and embeds model, images, textures and cached fallback.
- Preliminary Chromium / SwiftShader offline check confirmed Floor 7 visible, A3 clickable and live room cutaway visible. Preliminary screenshots document the original depth-order problem, which was corrected by setting the nested GLB render group order and keeping opaque source materials opaque.
- A full browser orbit and gallery sweep takes significantly longer under software WebGL. Final browser test source is included; no unobserved test is claimed as passed.
- Camera hotspots were registered using the source model coordinates and existing roof registration, not an architectural site survey. Room camera images are the exact supplied images rather than newly generated imagery.
