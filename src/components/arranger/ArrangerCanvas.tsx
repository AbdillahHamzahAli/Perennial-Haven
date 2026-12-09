import { useEffect, useRef, useState } from 'react';
import type * as ThreeNamespace from 'three';
import type { OrbitControls as OrbitControlsType } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  FLOWER_KINDS,
  createArrangementWrapper,
  createFlowerHead,
  createPlacementGuide,
  createStemObject,
  headOf,
  orientHead,
  overlapsExisting,
  placementFromRay,
  type ArrangementStyle,
  type FlowerKind,
  type PlacedStem,
  type Placement,
} from '../../lib/bouquetArranger';
import { disposeObject3D } from '../../lib/disposeObject3D';

export interface ArrangerCanvasProps {
  style: ArrangementStyle;
  stems: PlacedStem[];
  kind: FlowerKind;
  color: string;
  showGuides: boolean;
  selectedId: number | null;
  onPlace: (placement: Placement) => void;
  onSelect: (id: number | null) => void;
  /** Wheel over the canvas while a flower is selected: 1 brings it forward, -1 pushes it back. */
  onNudgeDepth: (direction: 1 | -1) => void;
}

interface Runtime {
  THREE: typeof ThreeNamespace;
  scene: ThreeNamespace.Scene;
  camera: ThreeNamespace.PerspectiveCamera;
  controls: OrbitControlsType;
  flowers: ThreeNamespace.Group;
  /** The stem each object was built from, so a changed stem gets rebuilt. */
  flowerById: Map<number, { stem: PlacedStem; object: ThreeNamespace.Object3D }>;
  wrapper: ThreeNamespace.Object3D | null;
  ghost: ThreeNamespace.Object3D | null;
  ghostLine: ThreeNamespace.Line;
  guide: ThreeNamespace.Object3D | null;
}

type Status = 'loading' | 'ready' | 'error';

/** What a pointer is over: a placed flower, an open spot on the placement surface, or neither. */
type PointerTarget =
  | { type: 'flower'; id: number }
  | { type: 'surface'; placement: Placement }
  | { type: 'empty' };

/** A press that moves less than this many pixels is a click, not an orbit drag. */
const CLICK_SLOP_PX = 6;
const WHEEL_STEP_PX = 100;
const WHEEL_LINE_PX = 40;
const BLOCKED_HEX = 0xb3263f;
const STEM_LINE_HEX = 0x294f3f;
const SELECTED_HEX = 0x294f3f;
const SELECTED_INTENSITY = 2.5;

/** Front bouquets are viewed head-on; dome bouquets read best from above. */
const CAMERA_VIEWS: Record<ArrangementStyle, { position: [number, number, number]; target: [number, number, number] }> = {
  front: { position: [0, 1.0, 3.3], target: [0, 0.55, 0] },
  round: { position: [0, 1.55, 2.75], target: [0, 0.35, 0] },
};

function styleGhost(ghost: ThreeNamespace.Object3D, THREE: typeof ThreeNamespace, blocked: boolean) {
  ghost.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) {
      return;
    }
    const material = node.material as ThreeNamespace.MeshStandardMaterial;
    material.transparent = true;
    material.opacity = 0.55;
    material.depthWrite = false;
    material.emissive.setHex(blocked ? BLOCKED_HEX : 0x000000);
    material.emissiveIntensity = blocked ? 0.7 : 0;
  });
}

function setHighlight(object: ThreeNamespace.Object3D, THREE: typeof ThreeNamespace, selected: boolean) {
  object.traverse((node) => {
    if (node instanceof THREE.Mesh && node.material instanceof THREE.MeshStandardMaterial) {
      node.material.emissive.setHex(selected ? SELECTED_HEX : 0x000000);
      node.material.emissiveIntensity = selected ? SELECTED_INTENSITY : 0;
    }
  });
}

export function ArrangerCanvas({
  style,
  stems,
  kind,
  color,
  showGuides,
  selectedId,
  onPlace,
  onSelect,
  onNudgeDepth,
}: ArrangerCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<Runtime | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  // The pointer handlers live inside the one-time scene setup, so they read props through refs.
  const styleRef = useRef(style);
  styleRef.current = style;
  const stemsRef = useRef(stems);
  const kindRef = useRef(kind);
  const onPlaceRef = useRef(onPlace);
  const onSelectRef = useRef(onSelect);
  const onNudgeDepthRef = useRef(onNudgeDepth);
  const selectedIdRef = useRef(selectedId);
  stemsRef.current = stems;
  kindRef.current = kind;
  onPlaceRef.current = onPlace;
  onSelectRef.current = onSelect;
  onNudgeDepthRef.current = onNudgeDepth;
  selectedIdRef.current = selectedId;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    let cancelled = false;
    let frameId = 0;
    let renderer: ThreeNamespace.WebGLRenderer | null = null;
    let controls: OrbitControlsType | null = null;
    let envTarget: ThreeNamespace.WebGLRenderTarget | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let removePointerListeners = () => {};

    async function init(container: HTMLDivElement) {
      try {
        const [THREE, { OrbitControls }, { RoomEnvironment }] = await Promise.all([
          import('three'),
          import('three/examples/jsm/controls/OrbitControls.js'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
        ]);
        if (cancelled) {
          return;
        }

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xe7eee0);

        const width = Math.max(container.clientWidth, 300);
        const height = Math.max(container.clientHeight, 300);
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 50);
        camera.position.set(...CAMERA_VIEWS[styleRef.current].position);

        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
        container.appendChild(renderer.domElement);

        const pmrem = new THREE.PMREMGenerator(renderer);
        envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envTarget.texture;
        scene.environmentIntensity = 0.48;
        pmrem.dispose();

        scene.add(new THREE.HemisphereLight(0xfffeed, 0xc7d6bc, 1.25));
        const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.48);
        keyLight.position.set(4, 6, 5);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0xffe9ef, 0.85);
        rimLight.position.set(-4, 3.5, -4);
        scene.add(rimLight);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.target.set(...CAMERA_VIEWS[styleRef.current].target);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.enablePan = false;
        controls.minDistance = 1.4;
        controls.maxDistance = 5;
        controls.maxPolarAngle = Math.PI * 0.55;
        controls.update();

        const flowers = new THREE.Group();
        scene.add(flowers);

        // Preview stem from the binding point to the ghost head, drawn over the wrap.
        const ghostLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
          new THREE.LineBasicMaterial({ color: STEM_LINE_HEX, depthTest: false, transparent: true }),
        );
        ghostLine.renderOrder = 10;
        ghostLine.visible = false;
        scene.add(ghostLine);

        const runtime: Runtime = {
          THREE,
          scene,
          camera,
          controls,
          flowers,
          flowerById: new Map(),
          wrapper: null,
          ghost: null,
          ghostLine,
          guide: null,
        };
        runtimeRef.current = runtime;

        const canvas = renderer.domElement;
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        const pick = (event: PointerEvent): PointerTarget => {
          const rect = canvas.getBoundingClientRect();
          pointer.set(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            -((event.clientY - rect.top) / rect.height) * 2 + 1,
          );
          raycaster.setFromCamera(pointer, camera);
          const [hit] = raycaster.intersectObjects(flowers.children, true);
          for (let node: ThreeNamespace.Object3D | null = hit?.object ?? null; node; node = node.parent) {
            if (typeof node.userData.stemId === 'number') {
              return { type: 'flower', id: node.userData.stemId };
            }
          }
          // A rose leaves a small gap between petals at its center, so a ray through a head's core counts too.
          let nearest: { id: number; distance: number } | null = null;
          for (const stem of stemsRef.current) {
            const head = new THREE.Vector3(...headOf(stem));
            const core = FLOWER_KINDS[stem.kind].headRadius * 0.5;
            const distance = head.distanceTo(raycaster.ray.origin);
            if (raycaster.ray.distanceSqToPoint(head) < core * core && (!nearest || distance < nearest.distance)) {
              nearest = { id: stem.id, distance };
            }
          }
          if (nearest) {
            return { type: 'flower', id: nearest.id };
          }
          const placement = placementFromRay(THREE, styleRef.current, raycaster.ray);
          return placement ? { type: 'surface', placement } : { type: 'empty' };
        };

        const hideGhost = () => {
          canvas.style.cursor = '';
          if (runtime.ghost) {
            runtime.ghost.visible = false;
          }
          ghostLine.visible = false;
        };

        const showGhost = (placement: Placement) => {
          const ghost = runtime.ghost;
          if (!ghost) {
            return;
          }
          const blocked = overlapsExisting(placement, kindRef.current, stemsRef.current);
          orientHead(THREE, ghost, placement, 0);
          styleGhost(ghost, THREE, blocked);
          ghost.visible = true;
          canvas.style.cursor = blocked ? 'not-allowed' : 'pointer';

          ghostLine.geometry.setFromPoints([new THREE.Vector3(0, 0, 0), ghost.position]);
          (ghostLine.material as ThreeNamespace.LineBasicMaterial).color.setHex(
            blocked ? BLOCKED_HEX : STEM_LINE_HEX,
          );
          ghostLine.visible = true;
        };

        let press: { x: number; y: number; id: number } | null = null;

        const onPointerDown = (event: PointerEvent) => {
          press = { x: event.clientX, y: event.clientY, id: event.pointerId };
        };

        const onPointerMove = (event: PointerEvent) => {
          if (event.buttons !== 0) {
            hideGhost();
            return;
          }
          const target: PointerTarget = event.pointerType === 'mouse' ? pick(event) : { type: 'empty' };
          if (target.type === 'surface') {
            showGhost(target.placement);
          } else {
            hideGhost();
            if (target.type === 'flower') {
              canvas.style.cursor = 'pointer';
            }
          }
        };

        const onPointerUp = (event: PointerEvent) => {
          const start = press;
          press = null;
          if (!start || start.id !== event.pointerId || event.button !== 0) {
            return;
          }
          if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > CLICK_SLOP_PX) {
            return;
          }
          const target = pick(event);
          if (target.type === 'flower') {
            onSelectRef.current(target.id);
          } else if (target.type === 'empty') {
            onSelectRef.current(null);
          } else if (!overlapsExisting(target.placement, kindRef.current, stemsRef.current)) {
            onPlaceRef.current(target.placement);
          }
        };

        // While a flower is selected, zoom is off and the wheel moves that flower instead.
        // Trackpads send many small deltas, so it moves one step per WHEEL_STEP_PX of scroll.
        let wheelPx = 0;
        let wheelId = selectedIdRef.current;
        const onWheel = (event: WheelEvent) => {
          const id = selectedIdRef.current;
          if (id === null) {
            return;
          }
          event.preventDefault();
          const unit = event.deltaMode === 1 ? WHEEL_LINE_PX : event.deltaMode === 2 ? canvas.clientHeight : 1;
          const px = event.deltaY * unit;
          if (px === 0) {
            return;
          }
          if (id !== wheelId || Math.sign(px) !== Math.sign(wheelPx)) {
            wheelId = id;
            wheelPx = 0;
          }
          wheelPx += px;
          const steps = Math.trunc(wheelPx / WHEEL_STEP_PX);
          wheelPx -= steps * WHEEL_STEP_PX;
          for (let i = 0; i < Math.abs(steps); i++) {
            onNudgeDepthRef.current(steps < 0 ? 1 : -1);
          }
        };

        canvas.addEventListener('pointerdown', onPointerDown);
        canvas.addEventListener('pointermove', onPointerMove);
        canvas.addEventListener('pointerup', onPointerUp);
        canvas.addEventListener('pointerleave', hideGhost);
        canvas.addEventListener('wheel', onWheel, { passive: false });
        removePointerListeners = () => {
          canvas.removeEventListener('pointerdown', onPointerDown);
          canvas.removeEventListener('pointermove', onPointerMove);
          canvas.removeEventListener('pointerup', onPointerUp);
          canvas.removeEventListener('pointerleave', hideGhost);
          canvas.removeEventListener('wheel', onWheel);
        };

        resizeObserver = new ResizeObserver(([entry]) => {
          if (!entry || !renderer) {
            return;
          }
          const w = Math.max(Math.floor(entry.contentRect.width), 1);
          const h = Math.max(Math.floor(entry.contentRect.height), 1);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        resizeObserver.observe(container);

        const loop = () => {
          if (cancelled || !renderer || !controls) {
            return;
          }
          frameId = window.requestAnimationFrame(loop);
          if (document.hidden) {
            return;
          }
          controls.update();
          renderer.render(scene, camera);
        };
        loop();

        setStatus('ready');
      } catch {
        if (!cancelled) {
          setStatus('error');
        }
      }
    }

    void init(host);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      removePointerListeners();
      resizeObserver?.disconnect();
      controls?.dispose();
      const runtime = runtimeRef.current;
      if (runtime) {
        disposeObject3D(runtime.scene, runtime.THREE);
      }
      envTarget?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      runtimeRef.current = null;
    };
  }, []);

  // Add, rebuild and remove flower objects to match the stem list, then refit the wrap.
  useEffect(() => {
    const runtime = runtimeRef.current;
    if (status !== 'ready' || !runtime) {
      return;
    }
    const { THREE, flowers, flowerById, scene } = runtime;

    const liveStems = new Set(stems);
    for (const [id, cached] of flowerById) {
      if (!liveStems.has(cached.stem)) {
        flowers.remove(cached.object);
        disposeObject3D(cached.object, THREE);
        flowerById.delete(id);
      }
    }
    for (const stem of stems) {
      if (!flowerById.has(stem.id)) {
        const object = createStemObject(THREE, stem);
        flowers.add(object);
        flowerById.set(stem.id, { stem, object });
      }
    }

    if (runtime.wrapper) {
      scene.remove(runtime.wrapper);
      disposeObject3D(runtime.wrapper, THREE);
    }
    runtime.wrapper = createArrangementWrapper(THREE, style, stems);
    scene.add(runtime.wrapper);
  }, [stems, style, status]);

  // Tint the selected flower. Every flower builds its own materials, so this touches no other flower.
  useEffect(() => {
    const runtime = runtimeRef.current;
    if (status !== 'ready' || !runtime) {
      return;
    }
    for (const [id, { object }] of runtime.flowerById) {
      setHighlight(object, runtime.THREE, id === selectedId);
    }
  }, [selectedId, stems, status]);

  useEffect(() => {
    if (status === 'ready' && runtimeRef.current) {
      runtimeRef.current.controls.enableZoom = selectedId === null;
    }
  }, [selectedId, status]);

  // Rebuild the translucent preview head when the chosen flower changes.
  useEffect(() => {
    const runtime = runtimeRef.current;
    if (status !== 'ready' || !runtime) {
      return;
    }
    const { THREE, scene } = runtime;
    if (runtime.ghost) {
      scene.remove(runtime.ghost);
      disposeObject3D(runtime.ghost, THREE);
    }
    const ghost = createFlowerHead(THREE, kind, color, 0);
    styleGhost(ghost, THREE, false);
    ghost.visible = false;
    runtime.ghost = ghost;
    runtime.ghostLine.visible = false;
    scene.add(ghost);
  }, [kind, color, status]);

  // Swap the placement-surface guide and reframe the camera when the style changes.
  useEffect(() => {
    const runtime = runtimeRef.current;
    if (status !== 'ready' || !runtime) {
      return;
    }
    const { THREE, scene, camera, controls } = runtime;
    if (runtime.guide) {
      scene.remove(runtime.guide);
      disposeObject3D(runtime.guide, THREE);
    }
    runtime.guide = createPlacementGuide(THREE, style);
    scene.add(runtime.guide);

    camera.position.set(...CAMERA_VIEWS[style].position);
    controls.target.set(...CAMERA_VIEWS[style].target);
    controls.update();
  }, [style, status]);

  useEffect(() => {
    if (runtimeRef.current?.guide) {
      runtimeRef.current.guide.visible = showGuides;
    }
  }, [showGuides, style, status]);

  return (
    <div className="relative min-h-[clamp(24rem,62svh,40rem)] w-full overflow-hidden rounded-md border border-rule bg-sage-soft">
      <div
        ref={hostRef}
        className="absolute inset-0 touch-none [&_canvas]:block [&_canvas]:h-full [&_canvas]:w-full"
        aria-label="Bouquet arranging canvas. Click the outlined surface to place the chosen flower, or click a placed flower to select it; drag to rotate."
      />

      {status === 'loading' ? (
        <div className="absolute inset-0 flex items-center justify-center p-6" role="status">
          <p className="text-sm font-medium text-forest">Preparing the florist table...</p>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="absolute inset-0 flex items-center justify-center p-6" role="alert">
          <p className="max-w-[40ch] text-center text-sm text-brown">
            WebGL could not start on this device or browser. Try updating your browser or enabling
            hardware acceleration.
          </p>
        </div>
      ) : null}

      {status === 'ready' && stems.length === 0 ? (
        <p className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-sm bg-ivory px-3 py-1.5 text-sm text-forest shadow-subtle">
          Click the outlined surface to place your first flower
        </p>
      ) : null}
    </div>
  );
}
