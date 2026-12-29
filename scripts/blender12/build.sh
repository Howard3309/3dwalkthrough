#!/bin/sh
set -eu
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p public/a1-live public/common-live incoming
if [ "${BAKE_ONLY:-0}" != 1 ]; then
  node --import tsx scripts/blender12/survey.mjs
fi
for name in Cutaway Interiors Ground; do
  case "$name" in
    Cutaway) stem=Flat-A1-Cutaway; out=public/a1-live/model.glb ;;
    Interiors) stem=Flat-A1-Interiors; out=public/a1-live/interior.glb ;;
    Ground) stem=Serilingampally-Common; out=public/common-live/model.glb ;;
  esac
  if [ "${BAKE_ONLY:-0}" != 1 ]; then
    blender --disable-autoexec -b -t 4 --python-exit-code 1 -P scripts/blender12/model.py -- "$name"
  fi
  blender --disable-autoexec -b "incoming/$stem.blend" -t 4 --python-exit-code 1 -P scripts/blender12/export.py -- "$work/export.glb"
  "${GLTFPACK:-gltfpack}" -i "$work/export.glb" -o "$out" -c -vp 16 -kn -km -si 0.76 -se 0.0005 -sp
done
