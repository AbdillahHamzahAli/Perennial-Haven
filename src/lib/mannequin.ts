import type * as ThreeNamespace from 'three';

/**
 * Posable human figure that holds a bouquet, used by the 3D viewer to show an
 * arrangement at real-world scale next to a person of adjustable height.
 *
 * Model: "PLANAR HUMAN BASE RIGS" by dacancino, CC-BY-4.0
 * https://sketchfab.com/3d-models/planar-human-base-rigs-15a1d670d29b4195a10c23dca0d13da9
 */
export const MANNEQUIN_SRC = '/models/mannequin.glb';

export const MANNEQUIN_CREDIT = {
  title: 'PLANAR HUMAN BASE RIGS',
  author: 'dacancino',
  url: 'https://sketchfab.com/3d-models/planar-human-base-rigs-15a1d670d29b4195a10c23dca0d13da9',
  license: 'CC-BY-4.0',
  licenseUrl: 'http://creativecommons.org/licenses/by/4.0/',
} as const;

export const PERSON_HEIGHT_MIN_CM = 140;
export const PERSON_HEIGHT_MAX_CM = 200;
export const PERSON_HEIGHT_DEFAULT_CM = 165;

/** Fallback grip height, as a fraction of the bouquet's height, when the neck can't be measured. */
const GRIP_FRACTION = 0.3;
/** Range of heights (fractions from the stem end) searched for the bouquet's narrowest neck. */
const GRIP_SEARCH_MIN = 0.12;
const GRIP_SEARCH_MAX = 0.42;
const GRIP_BANDS = 12;
/** Most vertices sampled when measuring the neck; large scans are thinned evenly. */
const GRIP_SAMPLE_LIMIT = 60000;
/** Forward lean of the bouquet away from the chest, in radians. */
const BOUQUET_LEAN = 0.22;

/**
 * The source file contains two identical rigged figures, a static copy of the
 * body and a light gizmo. Only the first rig and its skinned mesh are kept.
 */
const KEEP_NODE = 'rig_35';

interface GripMeasure {
  /** Stem axis and grip height in the bouquet's source units. */
  axisX: number;
  axisZ: number;
  gripY: number;
  /** Radius of the wrap at the grip, source units. */
  radius: number;
}

interface ArmBones {
  shoulder: ThreeNamespace.Bone;
  elbow: ThreeNamespace.Bone;
  hand: ThreeNamespace.Bone;
}

export interface HeldBouquetRig {
  /** Root to add to the scene; units are metres, feet at y = 0, facing +Z. */
  root: ThreeNamespace.Group;
  /** Rescales the person to this height and re-seats the bouquet in their hands. */
  setPersonHeight(cm: number): void;
}

function findBone(root: ThreeNamespace.Object3D, prefix: string): ThreeNamespace.Bone {
  let found: ThreeNamespace.Bone | undefined;
  root.traverse((node) => {
    if (!found && (node as ThreeNamespace.Bone).isBone && node.name.startsWith(prefix)) {
      found = node as ThreeNamespace.Bone;
    }
  });
  if (!found) {
    throw new Error(`Mannequin rig is missing bone "${prefix}"`);
  }
  return found;
}

/**
 * Finds where hands would hold the bouquet: the narrowest band of the wrap in
 * its lower part, with the stem axis taken from that band rather than from the
 * bounding box (wide or lopsided arrangements are rarely centred on their stems).
 */
function measureGrip(THREE: typeof ThreeNamespace, bouquet: ThreeNamespace.Object3D): GripMeasure {
  bouquet.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(bouquet);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const fallback: GripMeasure = {
    axisX: center.x,
    axisZ: center.z,
    gripY: bounds.min.y + size.y * GRIP_FRACTION,
    radius: Math.min(size.x, size.z) * 0.25,
  };
  if (!(size.y > 0)) {
    return fallback;
  }

  let total = 0;
  bouquet.traverse((node) => {
    const mesh = node as ThreeNamespace.Mesh;
    if (mesh.isMesh && mesh.geometry.attributes.position) {
      total += mesh.geometry.attributes.position.count;
    }
  });
  const step = Math.max(1, Math.ceil(total / GRIP_SAMPLE_LIMIT));

  const bands: { x: number[]; z: number[] }[] = Array.from({ length: GRIP_BANDS }, () => ({ x: [], z: [] }));
  const lo = bounds.min.y + size.y * GRIP_SEARCH_MIN;
  const bandHeight = (size.y * (GRIP_SEARCH_MAX - GRIP_SEARCH_MIN)) / GRIP_BANDS;
  const v = new THREE.Vector3();
  bouquet.traverse((node) => {
    const mesh = node as ThreeNamespace.Mesh;
    const position = mesh.isMesh ? mesh.geometry.attributes.position : undefined;
    if (!position) {
      return;
    }
    for (let i = 0; i < position.count; i += step) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      const band = Math.floor((v.y - lo) / bandHeight);
      if (band >= 0 && band < GRIP_BANDS) {
        bands[band].x.push(v.x);
        bands[band].z.push(v.z);
      }
    }
  });

  let best: GripMeasure | undefined;
  bands.forEach((band, index) => {
    const n = band.x.length;
    if (n < 20) {
      return;
    }
    let sx = 0;
    let sz = 0;
    for (let i = 0; i < n; i += 1) {
      sx += band.x[i];
      sz += band.z[i];
    }
    const axisX = sx / n;
    const axisZ = sz / n;
    const radii = band.x.map((x, i) => Math.hypot(x - axisX, band.z[i] - axisZ)).sort((a, b) => a - b);
    // 85th percentile: the wrap's surface, ignoring stray leaves and ribbon tails.
    const radius = radii[Math.floor(n * 0.85)];
    if (!best || radius < best.radius) {
      best = { axisX, axisZ, gripY: lo + bandHeight * (index + 0.5), radius };
    }
  });
  return best ?? fallback;
}

/** Rotates `bone` so the direction from it to `tipWorld` turns to point at `targetWorld`. */
function aimBone(
  THREE: typeof ThreeNamespace,
  bone: ThreeNamespace.Bone,
  tipWorld: ThreeNamespace.Vector3,
  targetWorld: ThreeNamespace.Vector3,
) {
  const origin = bone.getWorldPosition(new THREE.Vector3());
  const from = tipWorld.clone().sub(origin).normalize();
  const to = targetWorld.clone().sub(origin).normalize();
  const swing = new THREE.Quaternion().setFromUnitVectors(from, to);

  const boneWorld = bone.getWorldQuaternion(new THREE.Quaternion());
  const parentWorld = bone.parent
    ? bone.parent.getWorldQuaternion(new THREE.Quaternion())
    : new THREE.Quaternion();

  bone.quaternion.copy(parentWorld.invert().multiply(swing).multiply(boneWorld));
  bone.updateMatrixWorld(true);
}

interface HandShape {
  /** Centre of the hand's vertices, in the hand bone's local frame. */
  tip: ThreeNamespace.Vector3;
  /** Unit normal of the hand's flat side (its thinnest direction), in the hand bone's local frame. */
  normal: ThreeNamespace.Vector3;
}

/** Largest-eigenvalue eigenvector of a symmetric 3x3 matrix (row-major), by power iteration. */
function principalAxis(THREE: typeof ThreeNamespace, c: number[]): ThreeNamespace.Vector3 {
  const v = new THREE.Vector3(1, 0.7, 0.3).normalize();
  for (let i = 0; i < 64; i += 1) {
    v.set(
      c[0] * v.x + c[1] * v.y + c[2] * v.z,
      c[3] * v.x + c[4] * v.y + c[5] * v.z,
      c[6] * v.x + c[7] * v.y + c[8] * v.z,
    );
    if (v.lengthSq() === 0) {
      return new THREE.Vector3(1, 0, 0);
    }
    v.normalize();
  }
  return v;
}

/** Centre and flat-side normal of the vertices mostly carried by `hand`, in its local frame (rest pose). */
function handShapeLocal(
  THREE: typeof ThreeNamespace,
  figure: ThreeNamespace.Object3D,
  hand: ThreeNamespace.Bone,
): HandShape {
  const points: ThreeNamespace.Vector3[] = [];
  const v = new THREE.Vector3();
  figure.traverse((node) => {
    const mesh = node as ThreeNamespace.SkinnedMesh;
    if (!mesh.isSkinnedMesh) {
      return;
    }
    const boneIndex = mesh.skeleton.bones.indexOf(hand);
    const { skinIndex, skinWeight } = mesh.geometry.attributes;
    if (boneIndex < 0 || !skinIndex || !skinWeight) {
      return;
    }
    for (let i = 0; i < skinIndex.count; i += 1) {
      let weight = 0;
      for (let j = 0; j < 4; j += 1) {
        if (skinIndex.getComponent(i, j) === boneIndex) {
          weight += skinWeight.getComponent(i, j);
        }
      }
      if (weight > 0.5) {
        mesh.getVertexPosition(i, v);
        points.push(hand.worldToLocal(v.applyMatrix4(mesh.matrixWorld).clone()));
      }
    }
  });
  if (points.length < 3) {
    // No skinned hand found: point a short way along the forearm, palm unchanged.
    return { tip: new THREE.Vector3(0, 0.1, 0), normal: new THREE.Vector3(0, 0, 1) };
  }

  const tip = points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(points.length);
  const c = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  points.forEach((p) => {
    const d = [p.x - tip.x, p.y - tip.y, p.z - tip.z];
    for (let r = 0; r < 3; r += 1) {
      for (let col = 0; col < 3; col += 1) {
        c[r * 3 + col] += d[r] * d[col];
      }
    }
  });
  // Normal of the flat side = cross of the two largest principal axes.
  const first = principalAxis(THREE, c);
  const firstValue = first.dot(
    new THREE.Vector3(
      c[0] * first.x + c[1] * first.y + c[2] * first.z,
      c[3] * first.x + c[4] * first.y + c[5] * first.z,
      c[6] * first.x + c[7] * first.y + c[8] * first.z,
    ),
  );
  const deflated = c.map((value, index) => {
    const a = [first.x, first.y, first.z];
    return value - firstValue * a[Math.floor(index / 3)] * a[index % 3];
  });
  const second = principalAxis(THREE, deflated);
  const normal = first.clone().cross(second).normalize();
  return { tip, normal };
}

/** Turns `hand` about its own long axis (wrist to `tipLocal`) so its flat side faces `towardWorld`. */
function twistHand(
  THREE: typeof ThreeNamespace,
  hand: ThreeNamespace.Bone,
  shape: HandShape,
  towardWorld: ThreeNamespace.Vector3,
) {
  const wrist = hand.getWorldPosition(new THREE.Vector3());
  const axis = hand.localToWorld(shape.tip.clone()).sub(wrist).normalize();
  const handWorld = hand.getWorldQuaternion(new THREE.Quaternion());
  const normal = shape.normal.clone().applyQuaternion(handWorld);
  const want = towardWorld.clone().projectOnPlane(axis);
  const have = normal.projectOnPlane(axis);
  if (want.lengthSq() < 1e-10 || have.lengthSq() < 1e-10) {
    return;
  }
  want.normalize();
  have.normalize();
  // Either side of the hand may face the stems: take the smaller turn.
  if (have.dot(want) < 0) {
    have.negate();
  }
  const angle = Math.atan2(have.clone().cross(want).dot(axis), have.dot(want));
  const turn = new THREE.Quaternion().setFromAxisAngle(axis, angle);
  const parentWorld = hand.parent ? hand.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
  hand.quaternion.copy(parentWorld.invert().multiply(turn).multiply(handWorld));
  hand.updateMatrixWorld(true);
}

/** Two-bone IK: bends the arm so the hand lands on `target`, elbow pushed toward `pole`. */
function solveArm(
  THREE: typeof ThreeNamespace,
  arm: ArmBones,
  target: ThreeNamespace.Vector3,
  pole: ThreeNamespace.Vector3,
) {
  const s = arm.shoulder.getWorldPosition(new THREE.Vector3());
  const e = arm.elbow.getWorldPosition(new THREE.Vector3());
  const h = arm.hand.getWorldPosition(new THREE.Vector3());
  const upper = s.distanceTo(e);
  const lower = e.distanceTo(h);

  const toTarget = target.clone().sub(s);
  const reach = THREE.MathUtils.clamp(toTarget.length(), 1e-4, (upper + lower) * 0.999);
  const axis = toTarget.normalize();

  const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
  const out = Math.sqrt(Math.max(upper * upper - along * along, 0));
  const bend = pole.clone().sub(axis.clone().multiplyScalar(pole.dot(axis))).normalize();

  const elbowTarget = s.clone().addScaledVector(axis, along).addScaledVector(bend, out);
  const handTarget = s.clone().addScaledVector(axis, reach);

  aimBone(THREE, arm.shoulder, e, elbowTarget);
  aimBone(THREE, arm.elbow, arm.hand.getWorldPosition(new THREE.Vector3()), handTarget);
}

/**
 * Builds the person + bouquet group. `bouquet` is the arrangement as loaded
 * (any scale); it is resized to `bouquetHeightCm` and placed in the hands.
 */
export function createHeldBouquetRig(
  THREE: typeof ThreeNamespace,
  mannequinScene: ThreeNamespace.Object3D,
  bouquet: ThreeNamespace.Object3D,
  bouquetHeightCm: number,
  personHeightCm: number,
): HeldBouquetRig {
  const keep = mannequinScene.getObjectByName(KEEP_NODE);
  if (!keep) {
    throw new Error(`Mannequin file is missing node "${KEEP_NODE}"`);
  }

  const person = new THREE.Group();
  person.name = 'mannequin';
  keep.removeFromParent();
  keep.position.set(0, 0, 0);
  person.add(keep);

  keep.traverse((node) => {
    const mesh = node as ThreeNamespace.SkinnedMesh;
    if (mesh.isMesh) {
      // Skinned bounds don't follow the pose; never cull the figure.
      mesh.frustumCulled = false;
      mesh.material = new THREE.MeshStandardMaterial({
        color: 0xf2efe8,
        roughness: 0.82,
        metalness: 0,
      });
    }
  });
  person.updateMatrixWorld(true);

  // Rest-pose height of the figure in its own units (head top).
  const restHeight = new THREE.Box3().setFromObject(person).max.y;

  const left: ArmBones = {
    shoulder: findBone(keep, 'upperArmL'),
    elbow: findBone(keep, 'foreArmL'),
    hand: findBone(keep, 'handL'),
  };
  const right: ArmBones = {
    shoulder: findBone(keep, 'upperArmR'),
    elbow: findBone(keep, 'foreArmR'),
    hand: findBone(keep, 'handR'),
  };

  // The figure has no finger bones, so each hand is aimed as a whole. Its
  // "tip" is the centre of the vertices it carries, fixed in the hand bone's frame.
  const leftShape = handShapeLocal(THREE, keep, left.hand);
  const rightShape = handShapeLocal(THREE, keep, right.hand);
  const restPose = [left, right].flatMap((arm) => [arm.shoulder, arm.elbow, arm.hand]).map((bone) => ({
    bone,
    quaternion: bone.quaternion.clone(),
  }));

  // Bouquet: normalise to real height, with its grip point (stem axis at the
  // narrowest neck) at the pivot origin.
  const bouquetPivot = new THREE.Group();
  bouquetPivot.name = 'held-bouquet';
  const grip = measureGrip(THREE, bouquet);
  const sourceHeight = new THREE.Box3().setFromObject(bouquet).getSize(new THREE.Vector3()).y;
  const bouquetScale = sourceHeight > 0 ? bouquetHeightCm / 100 / sourceHeight : 1;
  const gripRadius = grip.radius * bouquetScale;
  bouquet.scale.multiplyScalar(bouquetScale);
  bouquet.position.sub(new THREE.Vector3(grip.axisX, grip.gripY, grip.axisZ)).multiplyScalar(bouquetScale);
  bouquetPivot.add(bouquet);
  bouquetPivot.rotation.x = BOUQUET_LEAN;

  const root = new THREE.Group();
  root.add(person, bouquetPivot);

  const target = new THREE.Vector3();
  const tip = new THREE.Vector3();
  const toStem = new THREE.Vector3();

  const setPersonHeight = (cm: number) => {
    const clamped = THREE.MathUtils.clamp(cm, PERSON_HEIGHT_MIN_CM, PERSON_HEIGHT_MAX_CM);
    person.scale.setScalar(clamped / 100 / restHeight);
    restPose.forEach(({ bone, quaternion }) => bone.quaternion.copy(quaternion));
    root.updateMatrixWorld(true);

    // Metres per figure unit at this height, and a size factor for hand-sized gaps.
    const m = clamped / 100 / 3.608;
    const k = clamped / PERSON_HEIGHT_DEFAULT_CM;

    // Neck of the bouquet in front of the navel, clear of the torso (front at ~0.25 units).
    bouquetPivot.position.set(0, 2.34 * m, 0.25 * m + gripRadius + 0.035 * k);
    bouquetPivot.updateMatrixWorld(true);

    // Offsets are in the bouquet's own (leaning) frame so the hands follow its tilt.
    // The figure's hands are rigid paddles about three times as long as the neck
    // is wide, so they can't curl round it: each lies flat across the front of
    // the neck instead, wrist out to its own side, left hand a little above the right.
    const side = Math.max(gripRadius, 0.075 * k);
    const lift = 0.03 * k;
    const front = gripRadius + 0.012 * k;
    const hold = (arm: ArmBones, shape: HandShape, sign: 1 | -1, pole: ThreeNamespace.Vector3) => {
      const y = sign * lift;
      solveArm(THREE, arm, bouquetPivot.localToWorld(target.set(sign * side, y, front)), pole);
      aimBone(
        THREE,
        arm.hand,
        arm.hand.localToWorld(tip.copy(shape.tip)),
        bouquetPivot.localToWorld(target.set(-sign * (side + 0.05 * k), y, front)),
      );
      // Lay the hand's flat side against the wrap: face it toward the stem axis.
      arm.hand.localToWorld(tip.copy(shape.tip));
      toStem.copy(bouquetPivot.localToWorld(target.set(0, y, 0))).sub(tip);
      twistHand(THREE, arm.hand, shape, toStem);
    };
    hold(left, leftShape, 1, new THREE.Vector3(1, -1, -0.35));
    hold(right, rightShape, -1, new THREE.Vector3(-1, -1, -0.35));
  };

  setPersonHeight(personHeightCm);
  return { root, setPersonHeight };
}
