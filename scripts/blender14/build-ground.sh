#!/bin/sh
set -eu
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
node --import tsx scripts/blender12/survey.mjs
blender --disable-autoexec -b -t 4 --python-exit-code 1 -P scripts/blender12/model.py -- Ground
blender --disable-autoexec -b incoming/Serilingampally-Common.blend -t 4 --python-exit-code 1 -P scripts/blender12/export.py -- "$work/g.glb"
"${GLTFPACK:-gltfpack}" -i "$work/g.glb" -o public/common-live/model.glb -c -vp 16 -kn -km -si 0.76 -se 0.0005 -sp
