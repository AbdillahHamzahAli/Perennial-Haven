# PerennialHaven 3D Models Directory

Place official bouquet `.glb` or `.gltf` models in this folder (for example: `public/models/whisper.glb`).

To connect a model to a catalogue item:
1. Open `src/data/products.ts`.
2. Add `modelSrc: '/models/<filename>.glb'` to the matching product entry.
3. Open `/3d/<slug>` or click `Explore in 3D` from the catalogue or product detail page.

## Person for the size preview

`mannequin.glb` is the posable figure that holds the bouquet on the 3D page
("Show in hands"). It is "PLANAR HUMAN BASE RIGS" by dacancino, CC-BY-4.0; the
credit is shown on the page and the full notice is in `mannequin-LICENSE.txt`.
Set each product's real height with `heightCm` in `src/data/products.ts`.
