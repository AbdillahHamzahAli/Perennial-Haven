# PerennialHaven 3D Models Directory

The bouquet `.glb` files here are generated. Do not edit or add them by hand.

To add or update a bouquet model:
1. Put the original `.glb` in `models-src/` (for example: `models-src/whisper.glb`). That folder is git-ignored.
2. Run `npm run optimize:models`. It writes a compressed copy to `public/models/` using meshopt geometry compression, mesh simplification, and 2048px WebP textures.
3. Add `modelSrc: '/models/<filename>.glb'` to the matching product in `src/data/products.ts`.

`SIMPLIFY_ERROR` sets how much the mesh is simplified. The default is `0.001`; use a lower value such as `0.0001` to keep more detail in a bigger file.

## Person for the size preview

`mannequin.glb` is the posable figure that holds the bouquet on the 3D page
("Show in hands"). It is "PLANAR HUMAN BASE RIGS" by dacancino, CC-BY-4.0; the
credit is shown on the page and the full notice is in `mannequin-LICENSE.txt`.
Set each product's real height with `heightCm` in `src/data/products.ts`.

`mannequin.glb` is committed as-is and is not generated: keep it out of
`models-src/`. The viewer loads it without the meshopt decoder.
