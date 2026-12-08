# PerennialHaven 3D Models Directory

The `.glb` files here are generated. Do not edit or add them by hand.

To add or update a bouquet model:
1. Put the original `.glb` in `models-src/` (for example: `models-src/whisper.glb`). That folder is git-ignored.
2. Run `npm run optimize:models`. It writes a compressed copy to `public/models/` using meshopt geometry compression, mesh simplification, and 2048px WebP textures.
3. Add `modelSrc: '/models/<filename>.glb'` to the matching product in `src/data/products.ts`.

`SIMPLIFY_ERROR` sets how much the mesh is simplified. The default is `0.001`; use a lower value such as `0.0001` to keep more detail in a bigger file.
