import type { Detail } from '@noshwick/models';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import type { PerspectiveCamera } from 'three';
import { Ground, GROUND_SIZE } from '../play/ground.ts';
import { CAMERA_ANGLE, cameraDistance, FIELD_OF_VIEW } from '../play/view.ts';
import { models } from './catalogue.ts';
import { Daylight, DAYLIGHT, DAYLIGHT_CANVAS } from './Daylight.tsx';
import { loadModel, type LoadedModel } from './load.ts';

export interface View {
  /** One kind of object, or undefined to show all of them. */
  readonly kind: string | undefined;
  readonly detail: Detail;
  /** Degrees to turn each model about the vertical. */
  readonly turn: number;
  /** Degrees that the camera looks down. */
  readonly tilt: number;
  /** 1 is the closest view that the game allows. */
  readonly zoom: number;
  readonly showShape: boolean;
}

export const GAME_VIEW = { tilt: CAMERA_ANGLE, zoom: 1 };

/** How far to zoom in for a model to fill a square view from any side. */
export function fillingZoom(kind: string): number {
  const [width, height, depth] = models.get(kind)!.record.collision.size;
  // Anything tall is seen slightly from above, which needs more room.
  const room = height > Math.hypot(width, depth) ? 78 : 90;
  const zoom = Math.round(room / Math.hypot(width, height, depth)) / 10;
  // The game's own zoom looks at the ground, not at the model's middle, so it would cut the top off.
  return zoom === GAME_VIEW.zoom ? zoom - 0.1 : zoom;
}

/** Where each model stands when all are shown: in a square, more or less, with the tallest at the back. */
export function arrange(): { kind: string; x: number; z: number }[] {
  const kinds = [...models.values()].toSorted((a, b) => b.record.collision.size[1] - a.record.collision.size[1]);
  const columns = Math.max(2, Math.round(Math.sqrt(kinds.length)));
  const placed: { kind: string; x: number; z: number }[] = [];
  let z = 0;
  for (let start = 0; start < kinds.length; start += columns) {
    const row = kinds.slice(start, start + columns);
    const widths = row.map(({ record: { collision } }) => Math.max(collision.size[0], collision.size[2]));
    let x = -(widths.reduce((sum, width) => sum + width, 0) + 0.7 * (row.length - 1)) / 2;
    const depth = Math.max(...widths);
    row.forEach(({ kind }, index) => {
      placed.push({ kind, x: x + widths[index]! / 2, z: z + depth / 2 });
      x += widths[index]! + 0.7;
    });
    z += depth + 0.4;
  }
  return placed.map((place) => ({ ...place, z: place.z - z / 2 }));
}

/** Looks at the ground beneath a model, as the game looks at the hole at the first Tier, which is as close as it ever gets. Any other zoom raises the view to its middle. */
function Camera({ tilt, zoom, height }: { tilt: number; zoom: number; height: number }) {
  useFrame(({ camera: anyCamera, size }) => {
    const camera = anyCamera as PerspectiveCamera;
    const distance = cameraDistance(1, size.width / size.height) / zoom;
    const angle = (tilt * Math.PI) / 180;
    const middle = zoom === GAME_VIEW.zoom ? 0 : height / 2;
    camera.position.set(0, middle + Math.sin(angle) * distance, Math.cos(angle) * distance);
    camera.near = distance / 50;
    camera.far = distance * 20;
    camera.lookAt(0, middle, 0);
    camera.updateProjectionMatrix();
  }, -1);
  return null;
}

/** How many models load at once. All of them together would wait so long for each other that the last ones count as lost. */
const AT_ONCE = 6;
let loading = 0;
const waiting: (() => void)[] = [];

/** Does a task as soon as fewer than that many others are being done. */
async function inTurn<Result>(task: () => Promise<Result>): Promise<Result> {
  if (loading >= AT_ONCE) await new Promise<void>((resolve) => waiting.push(resolve));
  else loading += 1;
  try {
    return await task();
  } finally {
    // The next one takes over the place.
    const next = waiting.shift();
    if (next) next();
    else loading -= 1;
  }
}

interface PlacedProps {
  readonly kind: string;
  readonly view: View;
  readonly x: number;
  readonly z: number;
  readonly onLoad: (kind: string, detail: Detail, model: LoadedModel) => void;
  readonly onError: (error: unknown) => void;
}

function Placed({ kind, view, x, z, onLoad, onError }: PlacedProps) {
  const renderer = useThree(({ gl }) => gl);
  const [model, setModel] = useState<LoadedModel>();
  const { shape, size } = models.get(kind)!.record.collision;

  useEffect(() => {
    let wanted = true;
    inTurn(async () => (wanted ? loadModel(renderer, kind, view.detail) : undefined)).then((result) => {
      if (!wanted || !result) return;
      setModel(result);
      onLoad(kind, view.detail, result);
    }, onError);
    return () => {
      wanted = false;
    };
  }, [renderer, kind, view.detail, onLoad, onError]);

  return (
    <group position={[x, size[1] / 2, z]} rotation={[0, (view.turn * Math.PI) / 180, 0]}>
      {model && <mesh geometry={model.geometry} material={model.material} castShadow receiveShadow />}
      {view.showShape && (
        <mesh scale={[...size]}>
          {shape === 'box' && <boxGeometry />}
          {shape === 'sphere' && <sphereGeometry args={[0.5, 24, 16]} />}
          {shape === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
          <meshBasicMaterial wireframe color="#1d5c49" />
        </mesh>
      )}
    </group>
  );
}

export function ModelScene({ view, visible = true, onLoad, onError }: { view: View; visible?: boolean; onLoad: PlacedProps['onLoad']; onError: PlacedProps['onError'] }) {
  const ground = useMemo(() => new Ground(GROUND_SIZE, GROUND_SIZE), []);
  useEffect(() => () => ground.dispose(), [ground]);
  const placed = useMemo(() => (view.kind === undefined ? arrange() : [{ kind: view.kind, x: 0, z: 0 }]), [view.kind]);
  const height = view.kind === undefined ? 1 : models.get(view.kind)!.record.collision.size[1];
  return (
    <Canvas {...DAYLIGHT_CANVAS} dpr={[1, 2]} camera={{ fov: FIELD_OF_VIEW }}>
      <color attach="background" args={[DAYLIGHT.sky]} />
      <Daylight cover={() => ({ x: 0, z: 0, reach: 8 })} />
      <Camera tilt={view.tilt} zoom={view.zoom} height={height} />
      {ground.meshes.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}
      {/* Drawing hundreds of models again after each one that loads would take far longer than loading them. */}
      <group visible={visible}>
        {placed.map((place) => (
          <Placed key={place.kind} {...place} view={view} onLoad={onLoad} onError={onError} />
        ))}
      </group>
    </Canvas>
  );
}
