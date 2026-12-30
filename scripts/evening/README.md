# Terrace B · evening shoot

The packaged website already includes the night WebPs. You do not need Blender to use or build the viewer.

## Edit the staging

Open `incoming/terrace-evening/Terrace-Evening.blend`. Choose **02 • Night** and select a frame from 1 to 15. Each marker uses the matching original camera. Frame 2 looks across the swimming pool. Frame 9 looks across the lawn and dining deck. The camera-facing groups turn on the numbered frames. Scrubbing between views is intended for editing, not animation.

The collection **21  |  Evening gathering** contains the guests, contact shadows, strings of bulbs, lanterns, floating lights and fill lights. The two new transparent guest sheets are packed into the file and also supplied beside it. Original pavement, planting, equipment, furniture, glass, water and skyline stay in their source locations. The live website uses the existing lightweight rooftop mesh. The new celebration belongs to the gallery photographs.

The editable file is configured for 48 samples per pixel with denoising. A normal Cycles build with Intel Open Image Denoise can render the selected camera with F12. Use the matching `B_C01_night.png` through `B_C15_night.png` filenames under `preview/night/` for your new pictures. After editing the staged file, render from that copy. Re-running the staging script with `--save` will replace your edits.

## Rebuild from the unmodified source

Run these commands at the project root after installing the website dependencies. The first command checks the supplied file against the included evening copy. The second recreates staging from the original and renders only missing PNGs. To rerender a particular image, move that PNG out of the output directory first and add, for example, `--shots 2,9` after `--samples 16`. The packaging command accepts space-separated view numbers if only some masters have changed.

```sh
blender --factory-startup --disable-autoexec -b --python-exit-code 1 -P scripts/evening/check-cameras.py
blender --factory-startup --disable-autoexec -b incoming/terrace_B_low_planting.blend --python-exit-code 1 -P scripts/evening/terrace.py -- --samples 16
node scripts/evening/package-photos.cjs
npm run preview:offline
node scripts/check-offline-terrace.mjs
```

The distributed set uses Blender 4.3.2 CPU Cycles at native 2048 × 1152, a five-sample cap, and Intel Open Image Denoise guided by the normal and albedo passes. Fine details such as grass and distant water reflections can look soft at high zoom. More samples improve those details at the cost of render time. The original was saved by a newer Blender version and is included untouched. The staged copy uses direct Cycles output with no inherited compositor.

Blender builds with integrated OIDN use the default path. For a build without it, an optional bridge reads the three linear passes and returns the denoised result before Blender applies its own view transform. With Intel OIDN 1.4.3 installed, run the following before the Blender batch command.

```sh
mkdir -p preview
g++ -O2 scripts/evening/oidn.cpp -lOpenImageDenoise -o preview/denoise
export OIDN_BRIDGE="$PWD/preview/denoise"
```

The standalone renders archive contains the PNG masters. The project uses full-dimension WebPs and 336 × 189 thumbnails for delivery. Changes to the night set leave the morning originals alone.
