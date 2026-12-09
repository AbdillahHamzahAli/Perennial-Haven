import type * as ThreeNamespace from 'three';
import {
  createBouquetWrapper,
  createFrontWrapper,
  createGerbera,
  createMiniDaisy,
  createRose,
  createTulip,
} from './proceduralFlowers';

type ThreeLib = typeof ThreeNamespace;

/*
 * Every stem passes through one binding point at the origin, where the ribbon ties.
 * An arrangement style decides where flower heads may sit (its placement surface)
 * and which way each head faces there:
 *
 *  - front: a one-sided florist bouquet. Heads sit on the front half of a tall
 *    ellipsoid and turn toward the viewer, so they spread over different heights.
 *  - round: a dome bouquet. Heads sit on a spherical cap and face straight out.
 */

export type ArrangementStyle = 'front' | 'round';
export type FlowerKind = 'rose' | 'gerbera' | 'tulip' | 'daisy';
export type Vec3 = [number, number, number];

export interface Placement {
  head: Vec3;
  /** Unit vector the flower face points along. */
  facing: Vec3;
}

export interface PlacedStem extends Placement {
  id: number;
  kind: FlowerKind;
  color: string;
  /** Fixed per stem so the petal pattern and roll stay the same on every rebuild. */
  seed: number;
  /** How far the head sits in front of (or behind) its surface point, along facing. */
  depth: number;
}

export const DEPTH_RANGE = { min: -0.2, max: 0.25 } as const;
export const DEPTH_STEP = 0.03;

/** Where the flower head actually is: its surface point moved along facing by depth. */
export function headOf({ head, facing, depth }: PlacedStem): Vec3 {
  return [head[0] + facing[0] * depth, head[1] + facing[1] * depth, head[2] + facing[2] * depth];
}

export interface ArrangementState {
  style: ArrangementStyle;
  stems: PlacedStem[];
  selectedId: number | null;
  nextId: number;
}

export type ArrangementAction =
  | { type: 'place'; kind: FlowerKind; color: string; placement: Placement; seed: number }
  | { type: 'remove'; id: number }
  | { type: 'removeLast' }
  | { type: 'clear' }
  | { type: 'nudgeDepth'; id: number; direction: 1 | -1 }
  | { type: 'select'; id: number | null }
  | { type: 'setStyle'; style: ArrangementStyle };

export const initialArrangement: ArrangementState = {
  style: 'front',
  stems: [],
  selectedId: null,
  nextId: 1,
};

/**
 * Ids are never reused, so a selectedId whose stem was removed matches nothing.
 * Read the selected stem with stems.find instead of trusting selectedId alone.
 */
export function arrangementReducer(state: ArrangementState, action: ArrangementAction): ArrangementState {
  switch (action.type) {
    case 'place': {
      const { kind, color, placement, seed } = action;
      const stem: PlacedStem = { id: state.nextId, kind, color, ...placement, seed, depth: 0 };
      return { ...state, stems: [...state.stems, stem], selectedId: null, nextId: state.nextId + 1 };
    }
    case 'remove':
      return { ...state, stems: state.stems.filter((stem) => stem.id !== action.id) };
    case 'removeLast':
      return { ...state, stems: state.stems.slice(0, -1) };
    case 'clear':
      return { ...state, stems: [] };
    case 'nudgeDepth':
      return {
        ...state,
        stems: state.stems.map((stem) => {
          if (stem.id !== action.id) {
            return stem;
          }
          const depth = clamp(stem.depth + action.direction * DEPTH_STEP, DEPTH_RANGE.min, DEPTH_RANGE.max);
          return depth === stem.depth ? stem : { ...stem, depth };
        }),
      };
    case 'select':
      return { ...state, selectedId: action.id };
    case 'setStyle':
      return { ...state, style: action.style, stems: [] };
  }
}

export const ARRANGEMENT_STYLES: Record<ArrangementStyle, { label: string }> = {
  front: { label: 'Front-facing' },
  round: { label: 'Round dome' },
};

export const FLOWER_KINDS: Record<
  FlowerKind,
  { label: string; headRadius: number; scale: number; colorable: boolean }
> = {
  rose: { label: 'Rose', headRadius: 0.16, scale: 0.9, colorable: true },
  gerbera: { label: 'Gerbera', headRadius: 0.19, scale: 0.92, colorable: true },
  tulip: { label: 'Tulip', headRadius: 0.12, scale: 0.88, colorable: true },
  daisy: { label: 'Daisy sprig', headRadius: 0.1, scale: 1, colorable: false },
};

export const FLOWER_COLORS = [
  { name: 'Blush', hex: '#f29eb6' },
  { name: 'Ivory', hex: '#faf7ee' },
  { name: 'Crimson', hex: '#b3263f' },
  { name: 'Peach', hex: '#f6a77a' },
  { name: 'Butter', hex: '#f9dfa2' },
] as const;

/** Round style: spherical cap around the binding point. */
export const DOME = { radius: 0.9, maxTilt: (50 * Math.PI) / 180 };

/**
 * Front style: front half of an ellipsoid, cut off below minUnitY so no head
 * sinks into the front fold of the wrap.
 */
export const FRONT_SURFACE = {
  center: [0, 0.82, -0.12] as Vec3,
  radii: [0.6, 0.64, 0.3] as Vec3,
  minUnitY: -0.55,
};

const HANDLE_BOTTOM_Y = -0.55;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function normalize([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

function distance(a: Vec3, b: Vec3) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function domePlacement(direction: Vec3): Placement {
  const [x, y, z] = normalize(direction);
  const phi = Math.min(Math.acos(clamp(y, -1, 1)), DOME.maxTilt);
  const theta = Math.atan2(z, x);
  const facing: Vec3 = [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
  return { head: facing.map((v) => v * DOME.radius) as Vec3, facing };
}

/**
 * Maps a point on the unit sphere (the ellipsoid before scaling) to a front placement.
 * The point is first pushed into the allowed front, upper region.
 */
function frontPlacement(unit: Vec3): Placement {
  let [ux, uy, uz] = normalize(unit);
  uz = Math.max(uz, 0);
  [ux, uy, uz] = normalize([ux, uy, uz]);
  if (uy < FRONT_SURFACE.minUnitY) {
    uy = FRONT_SURFACE.minUnitY;
    const ring = Math.hypot(ux, uz);
    const target = Math.sqrt(1 - uy * uy);
    if (ring < 1e-6) {
      uz = target;
    } else {
      ux *= target / ring;
      uz *= target / ring;
    }
  }

  const [cx, cy, cz] = FRONT_SURFACE.center;
  const [a, b, c] = FRONT_SURFACE.radii;
  const head: Vec3 = [cx + ux * a, cy + uy * b, cz + uz * c];
  // Ellipsoid surface normal, then turned toward the viewer and slightly up.
  const normal = normalize([ux / a, uy / b, uz / c]);
  const facing = normalize([normal[0], normal[1] + 0.35, normal[2] + 0.9]);
  return { head, facing };
}

/** Where a pointer ray lands on the style's placement surface, if it lands at all. */
export function placementFromRay(
  THREE: ThreeLib,
  style: ArrangementStyle,
  ray: ThreeNamespace.Ray,
): Placement | null {
  const hit = new THREE.Vector3();

  if (style === 'round') {
    const dome = new THREE.Sphere(new THREE.Vector3(), DOME.radius);
    return ray.intersectSphere(dome, hit) ? domePlacement([hit.x, hit.y, hit.z]) : null;
  }

  // Ray–ellipsoid: scale space so the ellipsoid becomes a unit sphere, intersect, done.
  const center = new THREE.Vector3(...FRONT_SURFACE.center);
  const radii = new THREE.Vector3(...FRONT_SURFACE.radii);
  const origin = ray.origin.clone().sub(center).divide(radii);
  const direction = ray.direction.clone().divide(radii).normalize();
  const unitRay = new THREE.Ray(origin, direction);
  const unitSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  if (!unitRay.intersectSphere(unitSphere, hit) || hit.z < -0.05) {
    return null;
  }
  return frontPlacement([hit.x, hit.y, hit.z]);
}

export function overlapsExisting(placement: Placement, kind: FlowerKind, stems: PlacedStem[]) {
  const ra = FLOWER_KINDS[kind].headRadius;
  return stems.some(
    (stem) => distance(placement.head, headOf(stem)) < (ra + FLOWER_KINDS[stem.kind].headRadius) * 0.85,
  );
}

/** Random free spot, sampled uniformly over the surface (before clamping). */
export function findFreeSpot(
  style: ArrangementStyle,
  kind: FlowerKind,
  stems: PlacedStem[],
  random = Math.random,
) {
  for (let attempt = 0; attempt < 300; attempt++) {
    let placement: Placement;
    if (style === 'round') {
      const cosPhi = 1 - random() * (1 - Math.cos(DOME.maxTilt));
      const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
      const theta = random() * Math.PI * 2;
      placement = domePlacement([sinPhi * Math.cos(theta), cosPhi, sinPhi * Math.sin(theta)]);
    } else {
      const uy = FRONT_SURFACE.minUnitY + random() * (1 - FRONT_SURFACE.minUnitY);
      const angle = random() * Math.PI;
      const ring = Math.sqrt(1 - uy * uy);
      placement = frontPlacement([ring * Math.cos(angle), uy, ring * Math.sin(angle)]);
    }
    if (!overlapsExisting(placement, kind, stems)) {
      return placement;
    }
  }
  return null;
}

function createDaisySprig(THREE: ThreeLib, seed: number) {
  const group = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: '#4f7a3f', roughness: 0.72 });
  const fork = new THREE.Vector3(0, -0.14, 0);
  const offsets: Vec3[] = [
    [0, 0, 0],
    [0.1, -0.05, 0.03],
    [-0.08, -0.07, -0.04],
  ];
  offsets.forEach(([x, y, z], i) => {
    const tip = new THREE.Vector3(x, y, z);
    const curve = new THREE.QuadraticBezierCurve3(fork, new THREE.Vector3(x * 0.3, y - 0.05, z * 0.3), tip);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.006, 5, false), stemMat));
    const daisy = createMiniDaisy(THREE, 1.05 - i * 0.12);
    daisy.position.copy(tip);
    daisy.rotation.set(Math.sin(seed * 7 + i) * 0.3, 0, Math.cos(seed * 5 + i) * 0.3);
    group.add(daisy);
  });
  return group;
}

export function createFlowerHead(THREE: ThreeLib, kind: FlowerKind, hex: string, seed: number) {
  const { scale } = FLOWER_KINDS[kind];
  const patternSeed = seed * 10;
  switch (kind) {
    case 'rose': {
      const inner = new THREE.Color(hex).offsetHSL(0, 0.04, -0.08);
      return createRose(THREE, hex, `#${inner.getHexString()}`, scale, patternSeed);
    }
    case 'gerbera':
      return createGerbera(THREE, hex, '#52290e', scale, patternSeed);
    case 'tulip':
      return createTulip(THREE, hex, scale, patternSeed);
    case 'daisy':
      return createDaisySprig(THREE, seed);
  }
}

/** Puts the head at its spot and points its local +Y (the flower face) along facing. */
export function orientHead(
  THREE: ThreeLib,
  head: ThreeNamespace.Object3D,
  placement: Placement,
  seed: number,
) {
  const up = new THREE.Vector3(0, 1, 0);
  head.position.set(...placement.head);
  head.quaternion
    .setFromUnitVectors(up, new THREE.Vector3(...placement.facing))
    .multiply(new THREE.Quaternion().setFromAxisAngle(up, seed * Math.PI * 2));
}

/** Stem curve: up from the handle, through the binding point, out to the head. */
export function stemCurvePoints(THREE: ThreeLib, placement: Placement) {
  const head = new THREE.Vector3(...placement.head);
  // Below the tie, a spiral stem leans the opposite way from its head.
  const bottom = new THREE.Vector3(-head.x * 0.08, HANDLE_BOTTOM_Y, -head.z * 0.08);
  return [bottom, new THREE.Vector3(0, 0, 0), head.clone().multiplyScalar(0.5), head.multiplyScalar(0.96)];
}

export function createStemObject(THREE: ThreeLib, stem: PlacedStem) {
  const group = new THREE.Group();
  group.userData.stemId = stem.id;

  const placement: Placement = { head: headOf(stem), facing: stem.facing };
  const curve = new THREE.CatmullRomCurve3(stemCurvePoints(THREE, placement));
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.014, 6, false),
      new THREE.MeshStandardMaterial({ color: '#3f6338', roughness: 0.72 }),
    ),
  );

  const head = createFlowerHead(THREE, stem.kind, stem.color, stem.seed);
  orientHead(THREE, head, placement, stem.seed);
  group.add(head);
  return group;
}

/** Wrap sized from the heads: wide enough for the outermost, tall enough for the highest. */
export function createArrangementWrapper(THREE: ThreeLib, style: ArrangementStyle, stems: PlacedStem[]) {
  if (style === 'front') {
    let spread = 0.3;
    let top = 0.8;
    for (const head of stems.map(headOf)) {
      spread = Math.max(spread, Math.abs(head[0]));
      top = Math.max(top, head[1]);
    }
    return createFrontWrapper(THREE, {
      backHex: '#f4f1e8',
      frontHex: '#f6d9cf',
      ribbonHex: '#f2e6dc',
      widthScale: clamp((spread + 0.25) / 0.7, 0.8, 1.4),
      heightScale: clamp((top + 0.05) / 1.3, 0.75, 1.2),
    });
  }

  let spread = 0;
  let lowestHead = DOME.radius;
  for (const head of stems.map(headOf)) {
    spread = Math.max(spread, Math.hypot(head[0], head[2]));
    lowestHead = Math.min(lowestHead, head[1]);
  }
  return createBouquetWrapper(THREE, {
    outerHex: '#b3cd92',
    innerHex: '#eee7cf',
    ribbonHex: '#c9dc9f',
    widthScale: clamp((spread + 0.06) / 0.62, 0.75, 1.5),
    heightScale: clamp((lowestHead - 0.04) / 0.62, 0.6, 1.05),
  });
}

/** Faint wireframe of the style's placement surface. */
export function createPlacementGuide(THREE: ThreeLib, style: ArrangementStyle) {
  const material = new THREE.MeshBasicMaterial({
    color: 0x294f3f,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  if (style === 'round') {
    return new THREE.Mesh(
      new THREE.SphereGeometry(DOME.radius, 36, 10, 0, Math.PI * 2, 0, DOME.maxTilt),
      material,
    );
  }
  // Front half (z >= 0) of the unit sphere down to minUnitY, then stretched into the ellipsoid.
  const guide = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 14, 0, Math.PI, 0, Math.acos(FRONT_SURFACE.minUnitY)),
    material,
  );
  guide.scale.set(...FRONT_SURFACE.radii);
  guide.position.set(...FRONT_SURFACE.center);
  return guide;
}
