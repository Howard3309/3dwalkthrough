#!/bin/sh
set -eu
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for id in A2 A4; do
  dir=public/$(echo "$id" | tr A a)-live
  mkdir -p "$dir"
  for input in Cutaway Interiors; do
    name=model
    if [ "$input" = Interiors ]; then name=interior; fi
    blender --disable-autoexec -b "incoming/Flat-$id-$input.blend" -t 3 --python-exit-code 1 -P scripts/export-flats.py -- "$work/input.glb"
    "${GLTFPACK:-gltfpack}" -i "$work/input.glb" -o "$dir/$name.glb" -c -vp 16 -kn -km -si 0.62 -se 0.0005 -sp
  done
done
