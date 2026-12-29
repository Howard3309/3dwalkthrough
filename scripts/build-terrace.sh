#!/bin/sh
set -eu
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
blender --factory-startup --disable-autoexec -b incoming/terrace_B_low_planting.blend -t 4 --python-exit-code 1 -P scripts/export-terrace.py -- "$temp/roof.glb"
"${GLTFPACK:-gltfpack}" -i "$temp/roof.glb" -o public/terrace/roof.glb -c -vp 16 -kn -km -si 0.46 -se 0.0005 -sp
