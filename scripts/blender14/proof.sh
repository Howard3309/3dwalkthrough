#!/bin/sh
set -eu
for f in incoming/Serilingampally-Common.blend incoming/Serilingampally-Basement-0?.blend; do
  blender --disable-autoexec -b "$f" -t 4 --python-exit-code 1 -P scripts/blender14/proof.py
done
