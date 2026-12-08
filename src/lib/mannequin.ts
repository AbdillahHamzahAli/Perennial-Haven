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

/** Fraction of the bouquet's height, from the stem end, where the hands grip it. */
const GRIP_FRACTION = 0.3;
/** Forward lean of the bouquet away from the chest, in radians. */
const BOUQUET_LEAN = 0.22;

/**
 * The source file contains two identical rigged figures, a static copy of the
 * body and a light gizmo. Only the first rig and its skinned mesh are kept.
 */
const KEEP_NODE = 'rig_35';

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

  // Pose in the figure's own units: hands together in front of the navel,
  // right hand a little below the left as if gripping the stems, elbows out and down.
  const u = restHeight / 3.608;
  solveArm(THREE, left, new THREE.Vector3(0.05 * u, 2.4 * u, 0.42 * u), new THREE.Vector3(1, -1, -0.35));
  solveArm(THREE, right, new THREE.Vector3(-0.05 * u, 2.3 * u, 0.42 * u), new THREE.Vector3(-1, -1, -0.35));

  // Bouquet: normalise to real height, stem end at its local origin.
  const bouquetPivot = new THREE.Group();
  bouquetPivot.name = 'held-bouquet';
  const bounds = new THREE.Box3().setFromObject(bouquet);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const bouquetScale = size.y > 0 ? bouquetHeightCm / 100 / size.y : 1;
  bouquet.scale.multiplyScalar(bouquetScale);
  bouquet.position
    .sub(new THREE.Vector3(center.x, bounds.min.y, center.z))
    .multiplyScalar(bouquetScale);
  // Shift so the grip point sits at the pivot origin.
  bouquet.position.y -= (bouquetHeightCm / 100) * GRIP_FRACTION;
  bouquetPivot.add(bouquet);
  bouquetPivot.rotation.x = BOUQUET_LEAN;

  const root = new THREE.Group();
  root.add(person, bouquetPivot);

  const leftHand = new THREE.Vector3();
  const rightHand = new THREE.Vector3();
  const leftElbow = new THREE.Vector3();
  const rightElbow = new THREE.Vector3();
  const forearm = new THREE.Vector3();

  const setPersonHeight = (cm: number) => {
    const clamped = THREE.MathUtils.clamp(cm, PERSON_HEIGHT_MIN_CM, PERSON_HEIGHT_MAX_CM);
    person.scale.setScalar(clamped / 100 / restHeight);
    root.updateMatrixWorld(true);
    root.worldToLocal(left.hand.getWorldPosition(leftHand));
    root.worldToLocal(right.hand.getWorldPosition(rightHand));
    root.worldToLocal(left.elbow.getWorldPosition(leftElbow));
    root.worldToLocal(right.elbow.getWorldPosition(rightElbow));
    // Grip between the palms: past the wrists along the forearms by about half a hand.
    forearm.copy(leftHand).add(rightHand).sub(leftElbow).sub(rightElbow).normalize();
    bouquetPivot.position
      .copy(leftHand)
      .add(rightHand)
      .multiplyScalar(0.5)
      .addScaledVector(forearm, (0.06 * clamped) / 165);
  };

  setPersonHeight(personHeightCm);
  return { root, setPersonHeight };
}
