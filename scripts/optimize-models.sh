#!/usr/bin/env sh
# Compress the source GLBs in models-src/ (kept out of git) into public/models/.
# Meshopt geometry compression + mesh simplification + 2048px WebP textures.
# The viewer decodes meshopt via MeshoptDecoder in ModelViewer.
set -eu

SIMPLIFY_ERROR="${SIMPLIFY_ERROR:-0.001}"
OUT_DIR="${OUT_DIR:-public/models}"
mkdir -p "$OUT_DIR"

for src in models-src/*.glb; do
  gltf-transform optimize "$src" "$OUT_DIR/$(basename "$src")" \
    --compress meshopt \
    --texture-compress webp \
    --texture-size 2048 \
    --simplify-error "$SIMPLIFY_ERROR"
done
