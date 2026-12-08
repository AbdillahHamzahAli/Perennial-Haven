import type * as ThreeNamespace from 'three';

type ThreeLib = typeof ThreeNamespace;

/**
 * Creates a soft organic curved petal mesh geometry (cupped and arched).
 */
function createOrganicPetalGeo(
  THREE: ThreeLib,
  length: number,
  width: number,
  cup: number,
  curl: number,
  ruffle = 0.012,
  seed = 0,
) {
  const uSegs = 10;
  const vSegs = 12;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const widthEnv = Math.sin(Math.min(v * 0.98, 0.99) * Math.PI) * (0.28 + 0.8 * Math.pow(v, 0.42));
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = (iu / uSegs) * 2 - 1;
      const x = u * (width * 0.5) * widthEnv;
      const y = v * length;
      const arch = Math.sin(v * Math.PI) * curl - Math.pow(v, 2.2) * curl * 0.5;
      const bowl = (1 - u * u) * cup * Math.sin(v * Math.PI);
      const wave = Math.sin(u * 4.2 + seed) * Math.pow(v, 2.1) * ruffle;
      const z = arch - bowl + wave;
      positions.push(x, y, z);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makePetalMaterial(THREE: ThreeLib, hex: string, sheenHex = '#fff7f8') {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness: 0.54,
    metalness: 0.0,
    sheen: 0.45,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(sheenHex),
    side: THREE.DoubleSide,
  });
}

function makeWrapMaterial(THREE: ThreeLib, hex: string, roughness = 0.76) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness,
    metalness: 0.0,
    sheen: 0.25,
    sheenRoughness: 0.8,
    side: THREE.DoubleSide,
  });
}

function makeRibbonMaterial(THREE: ThreeLib, hex: string, translucent = false) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness: 0.35,
    metalness: 0.05,
    sheen: 0.75,
    sheenRoughness: 0.4,
    transparent: translucent,
    opacity: translucent ? 0.62 : 1,
    side: THREE.DoubleSide,
  });
}

function createStem(
  THREE: ThreeLib,
  height: number,
  radius = 0.016,
  curveOffsetX = 0.03,
  curveOffsetZ = 0.02,
  colorHex = '#3f6338',
) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(curveOffsetX * 0.5, height * 0.5, curveOffsetZ * 0.5),
    new THREE.Vector3(curveOffsetX, height, curveOffsetZ),
  ]);
  const geo = new THREE.TubeGeometry(curve, 10, radius, 6, false);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness: 0.72 });
  return { mesh: new THREE.Mesh(geo, mat), tip: curve.getPointAt(1) };
}

/**
 * Layered spiral rose with cupped inner bud and gracefully reflexed outer petals.
 */
export function createRose(
  THREE: ThreeLib,
  outerHex: string,
  innerHex: string,
  scale = 1,
  seed = 0,
) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const innerMat = makePetalMaterial(THREE, innerHex, '#fff5f7');
  const outerMat = makePetalMaterial(THREE, outerHex, '#fff5f7');
  const sepalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a6e3f'),
    roughness: 0.7,
    side: THREE.DoubleSide,
  });

  // Inner tight spiral (6 petals)
  const innerGeo = createOrganicPetalGeo(THREE, 0.16, 0.14, 0.055, 0.02, 0.008, seed);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(innerGeo, innerMat);
    const pivot = new THREE.Group();
    pivot.rotation.y = i * 2.39996 + seed;
    p.rotation.x = 0.25 + i * 0.045;
    p.position.set(0, 0.01, 0.02 + i * 0.004);
    pivot.add(p);
    group.add(pivot);
  }

  // Middle cupped ring (7 petals)
  const midGeo = createOrganicPetalGeo(THREE, 0.21, 0.19, 0.06, 0.045, 0.012, seed + 1.1);
  for (let i = 0; i < 7; i++) {
    const p = new THREE.Mesh(midGeo, outerMat);
    const pivot = new THREE.Group();
    pivot.rotation.y = i * 2.39996 + 0.8 + seed;
    p.rotation.x = 0.56 + (i % 3) * 0.08;
    p.position.set(0, 0.0, 0.045);
    pivot.add(p);
    group.add(pivot);
  }

  // Outer blooming ring (7 petals)
  const outerGeo = createOrganicPetalGeo(THREE, 0.24, 0.22, 0.048, 0.075, 0.016, seed + 2.4);
  for (let i = 0; i < 7; i++) {
    const p = new THREE.Mesh(outerGeo, outerMat);
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 7) * Math.PI * 2 + seed;
    p.rotation.x = 0.96 + (i % 2) * 0.12;
    p.position.set(0, -0.01, 0.062);
    pivot.add(p);
    group.add(pivot);
  }

  // Calyx sepals underneath
  const sepalGeo = createOrganicPetalGeo(THREE, 0.13, 0.06, 0.01, 0.04, 0.004, seed);
  for (let s = 0; s < 5; s++) {
    const sep = new THREE.Mesh(sepalGeo, sepalMat);
    const pivot = new THREE.Group();
    pivot.rotation.y = (s / 5) * Math.PI * 2;
    sep.rotation.x = 1.65;
    sep.position.set(0, -0.02, 0.02);
    pivot.add(sep);
    group.add(pivot);
  }

  return group;
}

/**
 * Radiant Gerbera / Chrysanthemum daisy with double ring of ray petals.
 */
export function createGerbera(
  THREE: ThreeLib,
  petalHex: string,
  centerHex: string,
  scale = 1,
  seed = 0,
) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const petalMat = makePetalMaterial(THREE, petalHex);
  const centerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(centerHex),
    roughness: 0.82,
  });

  const disc = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), centerMat);
  disc.scale.set(1, 0.45, 1);
  disc.position.y = 0.02;
  group.add(disc);

  const outerRayGeo = createOrganicPetalGeo(THREE, 0.25, 0.068, 0.012, 0.032, 0.004, seed);
  const innerRayGeo = createOrganicPetalGeo(THREE, 0.18, 0.056, 0.014, 0.022, 0.004, seed + 1);

  for (let i = 0; i < 18; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 18) * Math.PI * 2 + seed;
    const petal = new THREE.Mesh(outerRayGeo, petalMat);
    petal.rotation.x = 1.38 + Math.sin(i * 1.7 + seed) * 0.08;
    petal.position.set(0, 0.01, 0.055);
    pivot.add(petal);
    group.add(pivot);
  }

  for (let i = 0; i < 14; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 14) * Math.PI * 2 + 0.18 + seed;
    const petal = new THREE.Mesh(innerRayGeo, petalMat);
    petal.rotation.x = 1.05 + Math.cos(i * 1.4 + seed) * 0.1;
    petal.position.set(0, 0.025, 0.042);
    pivot.add(petal);
    group.add(pivot);
  }

  return group;
}

/**
 * Lush ruffled peony or carnation bloom with dense multi-layered petals.
 */
function createPeonyCarnation(
  THREE: ThreeLib,
  outerHex: string,
  innerHex: string,
  scale = 1,
  seed = 0,
) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const innerMat = makePetalMaterial(THREE, innerHex);
  const outerMat = makePetalMaterial(THREE, outerHex);
  const pGeoInner = createOrganicPetalGeo(THREE, 0.17, 0.16, 0.04, 0.03, 0.028, seed);
  const pGeoOuter = createOrganicPetalGeo(THREE, 0.23, 0.21, 0.045, 0.06, 0.032, seed + 2);

  for (let i = 0; i < 14; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = i * 2.39996 + seed;
    const p = new THREE.Mesh(pGeoInner, innerMat);
    p.rotation.x = 0.28 + (i / 14) * 0.48;
    p.position.set(0, 0.025, 0.02 + (i % 3) * 0.01);
    pivot.add(p);
    group.add(pivot);
  }

  for (let i = 0; i < 14; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = i * 2.39996 + 1.1 + seed;
    const p = new THREE.Mesh(pGeoOuter, outerMat);
    p.rotation.x = 0.85 + (i % 4) * 0.12;
    p.position.set(0, 0.0, 0.05);
    pivot.add(p);
    group.add(pivot);
  }

  return group;
}

/**
 * Cupped silky tulip bloom (6 overlapping upward petals).
 */
export function createTulip(THREE: ThreeLib, hex: string, scale = 1, seed = 0) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const mat = makePetalMaterial(THREE, hex, '#ffffff');
  const geo = createOrganicPetalGeo(THREE, 0.28, 0.16, 0.075, -0.025, 0.006, seed);

  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 6) * Math.PI * 2 + seed;
    const p = new THREE.Mesh(geo, mat);
    p.rotation.x = i % 2 === 0 ? 0.22 : 0.34;
    p.position.set(0, 0, i % 2 === 0 ? 0.028 : 0.042);
    pivot.add(p);
    group.add(pivot);
  }

  return group;
}

/**
 * Tiny delicate chamomile / baby daisy filler flower.
 */
export function createMiniDaisy(THREE: ThreeLib, scale = 1) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#e6c242', roughness: 0.7 }),
  );
  center.scale.set(1, 0.55, 1);
  group.add(center);

  const petalMat = makePetalMaterial(THREE, '#fcfbf6');
  const petalGeo = createOrganicPetalGeo(THREE, 0.072, 0.026, 0.004, 0.008, 0.001, 0);
  for (let i = 0; i < 10; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 10) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.rotation.x = 1.45;
    p.position.set(0, 0, 0.02);
    pivot.add(p);
    group.add(pivot);
  }

  return group;
}

/**
 * Graceful botanical greenery leaf or filler sprig.
 */
function createLeafSprig(
  THREE: ThreeLib,
  height = 0.65,
  leafCount = 6,
  leafHex = '#486d42',
  seed = 0,
) {
  const group = new THREE.Group();
  const { mesh: stemMesh } = createStem(
    THREE,
    height,
    0.009,
    Math.sin(seed) * 0.07,
    Math.cos(seed) * 0.06,
    leafHex,
  );
  group.add(stemMesh);

  const leafMat = makePetalMaterial(THREE, leafHex, '#d4dfc9');
  const leafGeo = createOrganicPetalGeo(THREE, 0.14, 0.065, 0.015, 0.025, 0.004, seed);

  for (let i = 1; i <= leafCount; i++) {
    const t = i / (leafCount + 0.5);
    const side = i % 2 === 0 ? 1 : -1;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(Math.sin(seed) * 0.07 * t, height * t, Math.cos(seed) * 0.06 * t);
    leaf.rotation.set(0.65, side * 1.15 + seed, side * 0.55);
    leaf.scale.setScalar(1.1 - t * 0.35);
    group.add(leaf);
  }

  return group;
}

/**
 * Satin ribbon bow with two sculpted loops and softly curving trailing tails.
 */
function createRibbonBow(THREE: ThreeLib, hex: string, scale = 1, translucent = false) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  const mat = makeRibbonMaterial(THREE, hex, translucent);

  // Knot center
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), mat);
  knot.scale.set(1.15, 0.85, 0.9);
  group.add(knot);

  // Left and right sculpted loops
  for (const side of [-1, 1]) {
    const loopGeo = new THREE.TorusGeometry(0.11, 0.026, 8, 18);
    const loop = new THREE.Mesh(loopGeo, mat);
    loop.scale.set(1.35, 0.72, 0.55);
    loop.position.set(side * 0.14, 0.015, 0.02);
    loop.rotation.set(0.18, side * 0.25, side * -0.22);
    group.add(loop);

    // Trailing ribbon tail
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.02, -0.02, 0.03),
      new THREE.Vector3(side * 0.11, -0.22, 0.07),
      new THREE.Vector3(side * 0.16, -0.46, 0.04),
    ]);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 12, 0.024, 6, false);
    const tail = new THREE.Mesh(tailGeo, mat);
    tail.scale.set(1.1, 1, 0.28);
    group.add(tail);
  }

  return group;
}

/**
 * Multi-layered florist bouquet wrapper (folded flared sheets + gathered handle + ribbon).
 */
export function createBouquetWrapper(
  THREE: ThreeLib,
  opts: {
    outerHex: string;
    innerHex?: string;
    ribbonHex: string;
    ribbonTranslucent?: boolean;
    widthScale?: number;
    heightScale?: number;
  },
) {
  const group = new THREE.Group();
  const wScale = opts.widthScale ?? 1;
  const hScale = opts.heightScale ?? 1;

  const outerMat = makeWrapMaterial(THREE, opts.outerHex, 0.72);
  const innerMat = makeWrapMaterial(THREE, opts.innerHex ?? opts.outerHex, 0.82);

  // Gathered lower wrap skirt around handle
  const handleCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * wScale, 0.24 * wScale, 0.62 * hScale, 16, 1, false),
    outerMat,
  );
  handleCone.position.y = -0.34 * hScale;
  group.add(handleCone);

  // Upper flared collar cone wrapping the bouquet base
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62 * wScale, 0.17 * wScale, 0.68 * hScale, 20, 4, true),
    outerMat,
  );
  collar.position.y = 0.28 * hScale;
  group.add(collar);

  // Sculpted back fan sheets (layered origami-like florist folds)
  const sheetCount = 6;
  for (let i = 0; i < sheetCount; i++) {
    const angle = ((i / (sheetCount - 1)) - 0.5) * Math.PI * 1.15;
    const sheetGeo = createOrganicPetalGeo(
      THREE,
      0.95 * hScale,
      0.58 * wScale,
      0.09,
      -0.08,
      0.02,
      i * 1.3,
    );
    const sheet = new THREE.Mesh(sheetGeo, outerMat);
    sheet.position.set(
      Math.sin(angle) * 0.18 * wScale,
      0.02,
      -Math.cos(angle) * 0.22 * wScale - 0.08,
    );
    sheet.rotation.set(-0.24 - Math.abs(angle) * 0.12, angle * 0.58, -angle * 0.42);
    group.add(sheet);
  }

  // Soft inner tissue ruffles framing the blooms
  if (opts.innerHex) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const tissueGeo = createOrganicPetalGeo(
        THREE,
        0.58 * hScale,
        0.42 * wScale,
        0.08,
        0.04,
        0.032,
        i * 2.1,
      );
      const tissue = new THREE.Mesh(tissueGeo, innerMat);
      tissue.position.set(Math.sin(a) * 0.2 * wScale, 0.12, Math.cos(a) * 0.16 * wScale);
      tissue.rotation.set(0.32, a, 0.12);
      group.add(tissue);
    }
  }

  // Ribbon band + front bow at waist
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185 * wScale, 0.185 * wScale, 0.08, 16),
    makeRibbonMaterial(THREE, opts.ribbonHex, opts.ribbonTranslucent),
  );
  band.position.y = -0.02;
  group.add(band);

  const bow = createRibbonBow(THREE, opts.ribbonHex, 0.92 * wScale, opts.ribbonTranslucent);
  bow.position.set(0, -0.02, 0.19 * wScale);
  group.add(bow);

  return group;
}

/**
 * One-sided florist wrap: a tall fan of sheets behind the flowers and a soft fold
 * across the front that hides the stems, tied at the binding point (origin).
 */
export function createFrontWrapper(
  THREE: ThreeLib,
  opts: {
    backHex: string;
    frontHex: string;
    ribbonHex: string;
    widthScale?: number;
    heightScale?: number;
  },
) {
  const group = new THREE.Group();
  const wScale = opts.widthScale ?? 1;
  const hScale = opts.heightScale ?? 1;
  const backMat = makeWrapMaterial(THREE, opts.backHex, 0.82);
  const frontMat = makeWrapMaterial(THREE, opts.frontHex, 0.7);

  // Sleeve around the gathered stems below the tie
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.6, 16), backMat);
  sleeve.position.y = -0.32;
  group.add(sleeve);

  // Back fan: sheets rise from the tie and spread sideways behind the flowers
  const backCount = 7;
  for (let i = 0; i < backCount; i++) {
    const spread = (i / (backCount - 1) - 0.5) * 1.6;
    const sheet = new THREE.Mesh(
      createOrganicPetalGeo(THREE, 1.3 * hScale, 0.66 * wScale, 0.12, 0.08, 0.03, i * 1.7),
      backMat,
    );
    sheet.position.set(0, -0.08, -0.1 - (0.8 - Math.abs(spread)) * 0.04);
    sheet.rotation.set(-0.04, 0, -spread);
    group.add(sheet);
  }

  // Front fold: cupped toward the stems and leaning out toward the viewer
  for (let i = 0; i < 3; i++) {
    const spread = (i - 1) * 0.5;
    const fold = new THREE.Mesh(
      createOrganicPetalGeo(THREE, 0.46, 0.62 * wScale, 0.16, 0.05, 0.035, i * 2.3 + 0.5),
      frontMat,
    );
    fold.position.set(0, -0.1, 0.08);
    fold.rotation.set(0.42, Math.PI, -spread);
    group.add(fold);
  }

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.07, 16),
    makeRibbonMaterial(THREE, opts.ribbonHex),
  );
  band.position.y = -0.1;
  group.add(band);

  const bow = createRibbonBow(THREE, opts.ribbonHex, 0.85);
  bow.position.set(0, -0.12, 0.17);
  group.add(bow);

  return group;
}

function mountFlowerOnStem(
  THREE: ThreeLib,
  parent: ThreeNamespace.Group,
  flower: ThreeNamespace.Group,
  pos: [number, number, number],
  rot: [number, number, number],
  stemBaseY = 0.05,
) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(pos[0] * 0.18, stemBaseY, pos[2] * 0.18),
    new THREE.Vector3(pos[0] * 0.55, (stemBaseY + pos[1]) * 0.52, pos[2] * 0.55),
    new THREE.Vector3(pos[0], pos[1], pos[2]),
  ]);
  const stemGeo = new THREE.TubeGeometry(curve, 8, 0.015, 6, false);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#3f6338', roughness: 0.72 });
  parent.add(new THREE.Mesh(stemGeo, stemMat));

  flower.position.set(pos[0], pos[1], pos[2]);
  flower.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(flower);
}

/**
 * 1. Whisper — Deep burgundy wrapping with pink/blush blooms, tulips, and white carnation.
 */
function buildWhisper(THREE: ThreeLib) {
  const root = new THREE.Group();
  root.add(
    createBouquetWrapper(THREE, {
      outerHex: '#4f1e2c',
      innerHex: '#632838',
      ribbonHex: '#6b3341',
      widthScale: 0.9,
      heightScale: 0.9,
    }),
  );

  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#faf8f4', '#f0ece2', 0.95, 1), [-0.04, 0.56, 0.24], [0.65, 0, 0]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f2afc3', '#e8b99d', 0.92, 2), [0.24, 0.62, 0.18], [0.58, 0.35, -0.25]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f29eb6', '#e67c9a', 0.85, 3), [-0.18, 0.74, 0.12], [0.42, -0.3, 0.2]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f5b8ca', '#e58ba5', 0.78, 4), [0.05, 0.86, 0.02], [0.32, 0.1, -0.1]);
  mountFlowerOnStem(THREE, root, createTulip(THREE, '#f6d2d8', 0.88, 5), [-0.42, 0.68, 0.08], [0.25, 0, 0.78]);
  mountFlowerOnStem(THREE, root, createTulip(THREE, '#f4c8cf', 0.86, 6), [0.34, 0.92, -0.04], [0.2, 0, -0.42]);

  for (let i = 0; i < 4; i++) {
    const sprig = createLeafSprig(THREE, 0.62, 5, '#466a3c', i * 1.4);
    sprig.position.set((i - 1.5) * 0.18, 0.25, -0.06);
    sprig.rotation.set(-0.18, i * 0.7, (i - 1.5) * 0.22);
    root.add(sprig);
  }
  return root;
}

/**
 * 2. Bloom — Fresh sage-green wrap with cream inner paper, orange gerberas & butter-cream roses.
 */
function buildBloom(THREE: ThreeLib) {
  const root = new THREE.Group();
  root.add(
    createBouquetWrapper(THREE, {
      outerHex: '#b3cd92',
      innerHex: '#eee7cf',
      ribbonHex: '#c9dc9f',
      widthScale: 1.05,
      heightScale: 1.02,
    }),
  );

  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#ee811e', '#52290e', 0.96, 1), [-0.18, 0.84, 0.1], [0.42, -0.2, 0.22]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f39821', '#5a2f10', 0.98, 2), [0.18, 0.96, 0.0], [0.35, 0.22, -0.18]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#e86f18', '#4a240b', 0.92, 3), [0.02, 0.56, 0.28], [0.78, 0.05, 0]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f9dfa2', '#f1c268', 0.96, 4), [-0.24, 0.64, 0.22], [0.62, -0.35, 0.22]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f7dd9c', '#edb95c', 0.92, 5), [0.04, 0.74, 0.18], [0.55, 0.15, -0.1]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#faf7ee', '#f2e8c9', 0.94, 6), [0.28, 0.62, 0.2], [0.66, 0.3, -0.25]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#fcfaf2', '#f1e7cc', 0.86, 7), [0.24, 0.8, 0.08], [0.46, 0.25, -0.2]);

  // Green button pom-pom accents
  const pomMat = new THREE.MeshStandardMaterial({ color: '#7ea83e', roughness: 0.78 });
  for (const [x, y, z] of [
    [-0.04, 0.92, 0.06],
    [0.08, 0.86, 0.08],
    [0.36, 0.84, 0.04],
  ]) {
    const pom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.062, 1), pomMat);
    pom.position.set(x, y, z);
    root.add(pom);
  }

  for (let i = 0; i < 5; i++) {
    const sprig = createLeafSprig(THREE, 0.72, 6, '#396234', i * 1.1);
    sprig.position.set((i - 2) * 0.18, 0.28, -0.05);
    sprig.rotation.set(-0.2, i * 0.5, (i - 2) * 0.2);
    root.add(sprig);
  }
  return root;
}

/**
 * 3. Blossom — Big white/blush bouquet with dramatic crimson peony & pastel pink roses.
 */
function buildBlossom(THREE: ThreeLib) {
  const root = new THREE.Group();
  root.add(
    createBouquetWrapper(THREE, {
      outerHex: '#f4f0ee',
      innerHex: '#f6d8e1',
      ribbonHex: '#f0b6c8',
      ribbonTranslucent: true,
      widthScale: 1.24,
      heightScale: 1.12,
    }),
  );

  // Flagship deep crimson peony
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#be143f', '#8e0a2b', 1.32, 1), [-0.24, 0.64, 0.28], [0.68, -0.28, 0.18]);

  // Cluster of pastel pink roses
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f3b7c8', '#e38ca6', 1.0, 2), [0.02, 0.8, 0.2], [0.55, 0.05, 0]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f6c5d3', '#e79ab0', 0.98, 3), [0.26, 0.78, 0.18], [0.58, 0.25, -0.18]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#efb0c2', '#df859f', 0.94, 4), [-0.04, 0.96, 0.04], [0.35, -0.1, 0.1]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f5c0d0', '#e694ac', 0.9, 5), [-0.28, 0.86, 0.12], [0.46, -0.3, 0.2]);
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#ef8cab', '#d86588', 0.86, 6), [-0.46, 0.72, 0.16], [0.58, -0.45, 0.35]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f7f3ee', '#7b4f56', 0.84, 7), [0.16, 0.56, 0.32], [0.85, 0.2, -0.1]);
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#d589ac', '#b6678c', 0.82, 8), [0.46, 0.7, 0.14], [0.58, 0.45, -0.3]);

  for (let i = 0; i < 6; i++) {
    const sprig = createLeafSprig(THREE, 0.95, 7, '#5a6e58', i * 1.3);
    sprig.position.set((i - 2.5) * 0.18, 0.32, -0.1);
    sprig.rotation.set(-0.22, i * 0.4, (i - 2.5) * 0.22);
    root.add(sprig);
  }
  return root;
}

/**
 * 4. Custom Size — Extra-large cream-wrapped bouquet abundant with magenta roses, pink & white gerberas.
 */
function buildCustomSize(THREE: ThreeLib) {
  const root = new THREE.Group();
  root.add(
    createBouquetWrapper(THREE, {
      outerHex: '#e5e0d4',
      innerHex: '#f1ede4',
      ribbonHex: '#f0b6c9',
      ribbonTranslucent: true,
      widthScale: 1.38,
      heightScale: 1.2,
    }),
  );

  // Pink & cream gerberas
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#ed6998', '#c64270', 1.12, 1), [-0.06, 0.86, 0.24], [0.55, 0, 0]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f6f3e4', '#e0d9a8', 1.12, 2), [-0.16, 1.15, 0.02], [0.3, -0.15, 0.15]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f6f3e4', '#e0d9a8', 1.05, 3), [0.22, 0.96, 0.12], [0.44, 0.2, -0.12]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f7f4e6', '#d8d2a2', 1.04, 4), [0.2, 0.56, 0.34], [0.82, 0.2, -0.12]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#ef749f', '#b53966', 0.98, 5), [-0.46, 0.7, 0.22], [0.68, -0.4, 0.3]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#ea5e8e', '#aa2f5b', 0.98, 6), [-0.08, 0.52, 0.36], [0.9, -0.1, 0.05]);

  // Rich magenta roses
  mountFlowerOnStem(THREE, root, createRose(THREE, '#d83a7c', '#aa1958', 1.0, 7), [0.22, 1.12, -0.02], [0.32, 0.15, -0.1]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#c92166', '#971048', 0.98, 8), [-0.14, 0.68, 0.28], [0.7, -0.2, 0.1]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#d83878', '#a31652', 0.96, 9), [0.06, 0.68, 0.28], [0.7, 0.15, -0.1]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#e4528d', '#b82563', 0.95, 10), [-0.34, 0.82, 0.2], [0.55, -0.35, 0.2]);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#de4683', '#b01e5b', 0.94, 11), [0.42, 0.76, 0.18], [0.6, 0.35, -0.25]);

  // Soft pink carnations
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#f8b9ce', '#ec8fae', 0.9, 12), [0.42, 0.94, 0.08], [0.45, 0.35, -0.25]);
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#f6b3c9', '#e888a8', 0.88, 13), [-0.3, 0.6, 0.3], [0.78, -0.3, 0.2]);

  for (let i = 0; i < 7; i++) {
    const sprig = createLeafSprig(THREE, 1.05, 8, '#4a703f', i * 1.2);
    sprig.position.set((i - 3) * 0.19, 0.34, -0.08);
    sprig.rotation.set(-0.2, i * 0.45, (i - 3) * 0.2);
    root.add(sprig);
  }
  return root;
}

/**
 * 5. Petite — White waffle wrap with blush inner tissue, 1 focal peach rose & 2 coral fillers + tiny daisies.
 */
function buildPetite(THREE: ThreeLib) {
  const root = new THREE.Group();
  root.add(
    createBouquetWrapper(THREE, {
      outerHex: '#f1efea',
      innerHex: '#f6dde2',
      ribbonHex: '#efd7cf',
      widthScale: 0.82,
      heightScale: 0.92,
    }),
  );

  // 1 focal peach-cream rose
  mountFlowerOnStem(THREE, root, createRose(THREE, '#fae0b8', '#f2bd82', 1.12, 1), [0.0, 0.56, 0.2], [0.62, 0, 0]);
  // 2 coral-peach fillers
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#e78772', '#b85046', 0.78, 2), [-0.22, 0.78, 0.06], [0.42, -0.25, 0.25]);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#eb8e7a', '#be574c', 0.74, 3), [0.22, 0.68, 0.1], [0.52, 0.25, -0.2]);

  // Tiny chamomile daisies nestled around focal rose
  for (const [x, y, z] of [
    [-0.18, 0.56, 0.24],
    [-0.08, 0.44, 0.29],
    [0.08, 0.42, 0.3],
    [0.2, 0.48, 0.25],
  ]) {
    const d = createMiniDaisy(THREE, 0.92);
    d.position.set(x, y, z);
    d.rotation.set(0.85, x * 2, 0);
    root.add(d);
  }

  // Tall airy green filler sprigs
  for (let i = 0; i < 5; i++) {
    const sprig = createLeafSprig(THREE, 0.88, 9, '#3c6835', i * 1.5);
    sprig.position.set((i - 2) * 0.14, 0.26, -0.04);
    sprig.rotation.set(-0.15, i * 0.4, (i - 2) * 0.24);
    root.add(sprig);
  }
  return root;
}

/**
 * 6. Single — Single premium pink rose inside a clear cellophane cone wrap with pink ribbon bow.
 */
function buildSingle(THREE: ThreeLib) {
  const root = new THREE.Group();

  // Long slender stem
  const { mesh: stemMesh, tip } = createStem(THREE, 1.55, 0.017, 0.03, 0.02, '#3c6c34');
  stemMesh.position.y = -0.75;
  root.add(stemMesh);

  // Two rose leaves halfway up stem
  const leafMat = makePetalMaterial(THREE, '#3a6f33', '#9bc28c');
  const leafGeo = createOrganicPetalGeo(THREE, 0.22, 0.12, 0.02, 0.04, 0.006, 1);
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(0.015, 0.26 + side * 0.04, 0.01);
    leaf.rotation.set(0.75, side * 1.15, side * 0.45);
    root.add(leaf);
  }

  // Single pink rose bud
  const rose = createRose(THREE, '#f6a8c6', '#eb74a3', 1.05, 1);
  rose.position.set(tip.x, tip.y - 0.75, tip.z);
  rose.rotation.set(0.12, 0.2, 0);
  root.add(rose);

  // Clear transparent cellophane cone wrap
  const celloMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef7ff'),
    roughness: 0.08,
    metalness: 0.0,
    transmission: 0.72,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const upperCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.085, 1.32, 24, 1, true),
    celloMat,
  );
  upperCone.position.y = 0.44;
  root.add(upperCone);

  const lowerCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.16, 0.62, 20, 1, true),
    celloMat,
  );
  lowerCone.position.y = -0.52;
  root.add(lowerCone);

  // Pastel pink satin bow tied at waist
  const bow = createRibbonBow(THREE, '#f6c2d7', 0.92, false);
  bow.position.set(0, -0.2, 0.095);
  root.add(bow);

  return root;
}

/**
 * 7. Bag O' Joy — Crisp white square gift bag with cord handles & pastel tulip/poppy/gerbera arrangement.
 */
function buildBagOJoy(THREE: ThreeLib) {
  const root = new THREE.Group();

  const bagMat = new THREE.MeshStandardMaterial({ color: '#f5f4f0', roughness: 0.65 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.74, 0.48), bagMat);
  bag.position.y = -0.3;
  root.add(bag);

  // Gold minimal emblem strip on front
  const emblemMat = new THREE.MeshStandardMaterial({
    color: '#c8a962',
    roughness: 0.35,
    metalness: 0.65,
  });
  const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.012), emblemMat);
  emblem.position.set(0, -0.34, 0.244);
  root.add(emblem);

  // Cord handles front & back
  const cordMat = new THREE.MeshStandardMaterial({ color: '#ece9e1', roughness: 0.85 });
  for (const zSign of [-1, 1]) {
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, 0.04, zSign * 0.25),
      new THREE.Vector3(-0.22, -0.34, zSign * 0.27),
      new THREE.Vector3(0, -0.5, zSign * 0.27),
      new THREE.Vector3(0.22, -0.34, zSign * 0.27),
      new THREE.Vector3(0.2, 0.04, zSign * 0.25),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 20, 0.016, 6, false), cordMat));
  }

  // White satin bow on front-left rim
  const bow = createRibbonBow(THREE, '#faf9f5', 0.75, false);
  bow.position.set(-0.26, 0.05, 0.26);
  root.add(bow);

  // Pastel mixed flowers rising out of the gift bag
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#df82b5', '#b8558c', 0.92, 1), [0.0, 0.24, 0.2], [0.75, 0, 0], -0.05);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#a8cdf0', '#c7d85e', 0.85, 2), [-0.26, 0.32, 0.16], [0.65, -0.3, 0.15], -0.05);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#fcfbf8', '#9eb84c', 0.98, 3), [0.34, 0.28, 0.16], [0.68, 0.35, -0.2], -0.05);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f6b3c6', '#e787a2', 0.88, 4), [0.16, 0.48, 0.1], [0.48, 0.2, -0.1], -0.05);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f7bfd0', '#e592ab', 0.86, 5), [-0.14, 0.56, 0.06], [0.42, -0.2, 0.15], -0.05);
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#f9c7d6', '#eb98b2', 0.92, 6), [0.06, 0.86, -0.04], [0.22, 0, 0], -0.05);
  mountFlowerOnStem(THREE, root, createTulip(THREE, '#f499ad', 0.92, 7), [-0.52, 0.56, 0.08], [0.25, 0, 0.82], -0.05);
  mountFlowerOnStem(THREE, root, createTulip(THREE, '#f8d7be', 0.9, 8), [-0.46, 0.28, 0.18], [0.4, 0, 0.95], -0.05);
  mountFlowerOnStem(THREE, root, createTulip(THREE, '#f9d4c4', 0.92, 9), [0.5, 0.62, 0.04], [0.2, 0, -0.78], -0.05);

  // Soft fluffy wheat/bunny-tail accents
  const bunnyMat = new THREE.MeshStandardMaterial({ color: '#e6ccb0', roughness: 0.95 });
  for (const [x, y, z, rz] of [
    [-0.08, 1.0, -0.06, 0.15],
    [0.34, 0.82, -0.04, -0.35],
    [-0.28, 0.78, -0.04, 0.32],
  ]) {
    const puff = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.14, 6, 10), bunnyMat);
    puff.position.set(x, y, z);
    puff.rotation.z = rz;
    root.add(puff);
  }

  for (let i = 0; i < 4; i++) {
    const sprig = createLeafSprig(THREE, 0.65, 5, '#4b7a3d', i * 1.4);
    sprig.position.set((i - 1.5) * 0.22, 0.04, -0.08);
    root.add(sprig);
  }
  return root;
}

/**
 * 8. Bloombox — Olive-green cylindrical box with cream bow, lush peach peony, roses, gerberas & tall spire.
 */
function buildBloombox(THREE: ThreeLib) {
  const root = new THREE.Group();

  const boxMat = new THREE.MeshStandardMaterial({ color: '#4c6a2b', roughness: 0.68 });
  const boxBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.37, 0.56, 28), boxMat);
  boxBody.position.y = -0.36;
  root.add(boxBody);

  const boxRim = new THREE.Mesh(new THREE.CylinderGeometry(0.395, 0.395, 0.11, 28), boxMat);
  boxRim.position.y = -0.58;
  root.add(boxRim);

  // Cream woven ribbon band + bow
  const bandMat = makeRibbonMaterial(THREE, '#e8e2d0', false);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.386, 0.386, 0.095, 28), bandMat);
  band.position.y = -0.26;
  root.add(band);

  const bow = createRibbonBow(THREE, '#ece7d8', 0.85, false);
  bow.position.set(0, -0.26, 0.39);
  root.add(bow);

  // Lush front peach peony + coral & blush roses
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#fbe0bd', '#f4be84', 1.28, 1), [0.22, 0.24, 0.26], [0.68, 0.22, -0.12], -0.1);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#de4a60', '#c83430', 0.96, 2), [-0.26, 0.08, 0.32], [0.82, -0.28, 0.15], -0.1);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#e7b5b4', '#d18a8e', 0.92, 3), [0.06, 0.02, 0.36], [0.9, 0.08, 0], -0.1);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#f6f0e2', '#e8d9bd', 0.86, 4), [-0.06, 0.42, 0.14], [0.46, -0.1, 0], -0.1);

  // Mid-level orange & yellow gerberas + peach tulips
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#e87620', '#703410', 0.84, 5), [-0.36, 0.86, -0.02], [0.32, -0.25, 0.25], -0.1);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f2d35e', '#b68e28', 0.88, 6), [0.08, 0.78, 0.06], [0.45, 0.1, -0.1], -0.1);
  mountFlowerOnStem(THREE, root, createTulip(THREE, '#e8a88b', 0.82, 7), [-0.22, 0.66, 0.08], [0.25, 0, 0.22], -0.1);
  mountFlowerOnStem(THREE, root, createTulip(THREE, '#f2e8c9', 0.76, 8), [0.36, 0.56, 0.04], [0.25, 0, -0.35], -0.1);

  // Tall cream delphinium spire rising at the back
  const spireBaseX = 0.1;
  const { mesh: spireStem } = createStem(THREE, 1.52, 0.015, 0.06, -0.1, '#6a8446');
  spireStem.position.set(spireBaseX, -0.08, -0.12);
  root.add(spireStem);

  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const floret = createMiniDaisy(THREE, 1.25 - t * 0.45);
    floret.position.set(
      spireBaseX + 0.06 * t + Math.sin(i * 2.1) * 0.055,
      0.66 + t * 0.72,
      -0.1 - 0.05 * t + Math.cos(i * 2.1) * 0.045,
    );
    floret.rotation.set(0.65, i * 1.1, 0);
    root.add(floret);
  }

  for (let i = 0; i < 5; i++) {
    const sprig = createLeafSprig(THREE, 0.55, 6, '#588233', i * 1.3);
    sprig.position.set((i - 2) * 0.22, -0.04, 0.05);
    sprig.rotation.set(0.35, i * 0.8, (i - 2) * 0.35);
    root.add(sprig);
  }
  return root;
}

/**
 * 9. Flower Hampers — Red carrier box with jute band, gold-foil bottle, red roses, berries & pine greenery.
 */
function buildFlowerHampers(THREE: ThreeLib) {
  const root = new THREE.Group();

  const redMat = new THREE.MeshStandardMaterial({ color: '#b51c22', roughness: 0.62 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.54), redMat);
  box.position.y = -0.36;
  root.add(box);

  // Center carrier handle panel
  const handlePanel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.055), redMat);
  handlePanel.position.set(0.05, 0.04, -0.04);
  root.add(handlePanel);

  // Natural jute band wrapping the red carrier
  const juteMat = new THREE.MeshStandardMaterial({ color: '#cbb698', roughness: 0.92 });
  const jute = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.14, 0.56), juteMat);
  jute.position.y = -0.34;
  root.add(jute);

  // Festive bottle with dark glass body & gold foil neck on right
  const bottleGroup = new THREE.Group();
  bottleGroup.position.set(0.28, -0.1, -0.06);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#203b25',
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.9,
  });
  const foilMat = new THREE.MeshStandardMaterial({
    color: '#d8b454',
    roughness: 0.26,
    metalness: 0.78,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.125, 0.58, 20), glassMat);
  body.position.y = 0.12;
  bottleGroup.add(body);
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.28, 20), foilMat);
  shoulder.position.y = 0.55;
  bottleGroup.add(shoulder);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.22, 16), foilMat);
  neck.position.y = 0.78;
  bottleGroup.add(neck);
  root.add(bottleGroup);

  // Deep crimson roses
  mountFlowerOnStem(THREE, root, createRose(THREE, '#a80d1d', '#750610', 0.98, 1), [0.14, 0.04, 0.24], [0.85, 0.25, -0.1], -0.2);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#990b18', '#68050d', 0.92, 2), [-0.24, 0.06, 0.2], [0.52, -0.25, 0.15], -0.2);
  mountFlowerOnStem(THREE, root, createRose(THREE, '#a40e1c', '#700610', 0.9, 3), [-0.46, 0.12, 0.02], [0.62, -0.65, 0.35], -0.2);

  // Tall & mid red gerberas
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#9b0d1b', '#3f050a', 0.88, 4), [-0.14, 0.86, 0.04], [0.35, -0.1, 0.05], -0.2);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#a61120', '#42050a', 0.84, 5), [0.1, 0.54, 0.08], [0.55, 0.15, -0.1], -0.2);

  // Red bow on tall stem
  const stemBow = createRibbonBow(THREE, '#c91f2e', 0.52, false);
  stemBow.position.set(-0.14, 0.62, 0.09);
  root.add(stemBow);

  // Glossy red holly berries
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: '#c81422',
    roughness: 0.18,
    clearcoat: 0.9,
  });
  for (const [x, y, z] of [
    [-0.1, 0.42, 0.14],
    [-0.18, 0.32, 0.16],
    [-0.08, 0.26, 0.18],
    [-0.02, 0.36, 0.15],
    [-0.14, 0.2, 0.2],
  ]) {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), berryMat);
    berry.position.set(x, y, z);
    root.add(berry);
  }

  // Lush evergreen pine sprigs
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const sprig = createLeafSprig(THREE, 0.58, 9, '#2b5329', i * 1.3);
    sprig.position.set(-0.14 + Math.cos(angle) * 0.22, -0.16, Math.sin(angle) * 0.18);
    sprig.rotation.set(0.35 + Math.sin(angle) * 0.2, angle, 0.38);
    root.add(sprig);
  }
  return root;
}

/**
 * 10. Cup & Flower — Kraft dual-cup carrier holding 2 pink cups (one with lid, one filled with white/blush blooms & treats).
 */
function buildCupAndFlower(THREE: ThreeLib) {
  const root = new THREE.Group();

  // Kraft cardboard carrier base
  const kraftMat = new THREE.MeshStandardMaterial({ color: '#b08862', roughness: 0.88 });
  const carrier = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 0.56), kraftMat);
  carrier.position.y = -0.44;
  root.add(carrier);

  const cupMat = new THREE.MeshPhysicalMaterial({
    color: '#e592ae',
    roughness: 0.38,
    clearcoat: 0.25,
  });

  // Left flower cup
  const leftCup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.48, 24), cupMat);
  leftCup.position.set(-0.26, -0.22, 0);
  root.add(leftCup);

  // Right beverage cup with lid
  const rightCup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.48, 24), cupMat);
  rightCup.position.set(0.28, -0.22, 0);
  root.add(rightCup);

  const lidBase = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.23, 0.06, 24), cupMat);
  lidBase.position.set(0.28, 0.04, 0);
  root.add(lidBase);

  const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.055, 24), cupMat);
  lidTop.position.set(0.28, 0.09, 0);
  root.add(lidTop);

  // Two chocolate treat bars tucked behind flowers in left cup
  const barMatA = new THREE.MeshStandardMaterial({ color: '#9c5b34', roughness: 0.55 });
  const barMatB = new THREE.MeshStandardMaterial({ color: '#a82b50', roughness: 0.55 });
  const barA = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.68, 0.06), barMatA);
  barA.position.set(-0.36, 0.32, -0.08);
  barA.rotation.z = 0.14;
  root.add(barA);

  const barB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.055), barMatB);
  barB.position.set(-0.14, 0.28, -0.1);
  barB.rotation.z = -0.12;
  root.add(barB);

  // White & pale lime gerberas + blush pink carnations + white chrysanthemums
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f6f7df', '#d9e096', 0.94, 1), [-0.66, 0.68, 0.04], [0.55, -0.4, 0.42], -0.05);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#f6f7df', '#d9e096', 0.86, 2), [0.16, 0.48, 0.02], [0.48, 0.35, -0.35], -0.05);
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#f9d3df', '#efb0c4', 0.98, 3), [-0.26, 0.04, 0.24], [0.85, 0, 0], -0.05);
  mountFlowerOnStem(THREE, root, createPeonyCarnation(THREE, '#f8ccda', '#ec9db7', 0.78, 4), [-0.22, 0.58, 0.06], [0.45, 0.1, 0], -0.05);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#fbfbf7', '#a8cc58', 0.8, 5), [-0.14, 0.34, 0.18], [0.65, 0.15, -0.1], -0.05);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#fbfbf7', '#a8cc58', 0.76, 6), [-0.4, 0.22, 0.2], [0.72, -0.25, 0.15], -0.05);
  mountFlowerOnStem(THREE, root, createGerbera(THREE, '#fbfbf7', '#a8cc58', 0.7, 7), [0.02, 0.16, 0.2], [0.76, 0.3, -0.15], -0.05);

  // Pink bow accent on tall left gerbera stem
  const pinkBow = createRibbonBow(THREE, '#f3b2c8', 0.62, false);
  pinkBow.position.set(-0.54, 0.54, 0.1);
  root.add(pinkBow);

  for (let i = 0; i < 4; i++) {
    const sprig = createLeafSprig(THREE, 0.62, 6, '#4a7a38', i * 1.4);
    sprig.position.set(-0.26 + (i - 1.5) * 0.14, 0.02, -0.06);
    root.add(sprig);
  }
  return root;
}

const MODEL_BUILDERS: Record<string, (THREE: ThreeLib) => ThreeNamespace.Group> = {
  whisper: buildWhisper,
  bloom: buildBloom,
  blossom: buildBlossom,
  'custom-size': buildCustomSize,
  petite: buildPetite,
  single: buildSingle,
  'bag-o-joy': buildBagOJoy,
  bloombox: buildBloombox,
  'flower-hampers': buildFlowerHampers,
  'cup-and-flower': buildCupAndFlower,
};

export function hasProceduralProductModel(slug?: string): boolean {
  return Boolean(slug && slug in MODEL_BUILDERS);
}

export function createProceduralProductModel(
  THREE: ThreeLib,
  slug: string,
): ThreeNamespace.Group | null {
  const builder = MODEL_BUILDERS[slug];
  if (!builder) {
    return null;
  }
  return builder(THREE);
}
