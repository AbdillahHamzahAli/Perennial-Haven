import type * as ThreeNamespace from 'three';

/** Frees the GPU buffers, materials and textures of every mesh under root. */
export function disposeObject3D(root: ThreeNamespace.Object3D, THREE: typeof ThreeNamespace) {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh || node instanceof THREE.Line)) {
      return;
    }

    node.geometry?.dispose();

    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      if (!material) {
        continue;
      }

      for (const value of Object.values(material)) {
        if (value && typeof value === 'object' && 'isTexture' in value && value.isTexture) {
          (value as ThreeNamespace.Texture).dispose();
        }
      }
      material.dispose();
    }
  });
}
