#!/bin/sh
set -eu
mkdir -p public/parking-live incoming
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for n in 01 02; do
  if [ "${BAKE_ONLY:-0}" != 1 ]; then
    blender --disable-autoexec -b -t 4 --python-exit-code 1 -P scripts/blender13/model.py -- "$n"
  fi
  blender --disable-autoexec -b "incoming/Serilingampally-Basement-$n.blend" -t 4 --python-exit-code 1 -P scripts/blender12/export.py -- "$work/export.glb"
  "${GLTFPACK:-gltfpack}" -i "$work/export.glb" -o "public/parking-live/b$n.glb" -c -vp 16 -kn -km -si 0.76 -se 0.0005 -sp
done
