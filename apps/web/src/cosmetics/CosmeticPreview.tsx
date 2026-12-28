import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { PerspectiveCamera } from 'three';
import { Daylight, DAYLIGHT, DAYLIGHT_CANVAS } from '../models/Daylight.tsx';
import { Ground, GROUND_SIZE } from '../play/ground.ts';
import { HoleMeshes, type Worn } from '../play/hole.ts';
import { Mood } from '../play/mood.ts';
import { cameraOffset, FIELD_OF_VIEW } from '../play/view.ts';
import { useStillness } from '../stillness.ts';

/** Seconds that the hole takes to go once around its path. */
const LAP = 3.6;
/** Metres from the camera, which is a little closer than in a Level. */
const DISTANCE = 6;
/** Seconds of the path that are behind the hole when it stands still for players who prefer less motion. */
const RUN_UP = 1.6;
const STEP = 1 / 60;

/** A path in the shape of an eight, so that a trail can be seen from every side. */
function placeAt(seconds: number) {
  const angle = (seconds / LAP) * Math.PI * 2;
  return { x: 1.9 * Math.sin(angle), z: 0.7 * Math.sin(angle * 2), radius: 1 };
}

function Hole({ worn, still }: { worn: Worn; still: boolean }) {
  const ground = useMemo(() => new Ground(GROUND_SIZE, GROUND_SIZE), []);
  useEffect(() => () => ground.dispose(), [ground]);
  const { skin, trail, rim } = worn;
  const meshes = useMemo(() => new HoleMeshes({ skin, trail, rim }, still), [skin, trail, rim, still]);
  useEffect(() => () => meshes.dispose(), [meshes]);
  const mood = useMemo(() => new Mood(still), [still]);
  const clockRef = useRef({ time: 0, drawn: null as HoleMeshes | null });

  useFrame(({ camera: anyCamera, size }, seconds) => {
    const clock = clockRef.current;
    const camera = anyCamera as PerspectiveCamera;
    const distance = DISTANCE * Math.max(1, 1.7 / (size.width / size.height));
    camera.position.set(...cameraOffset(distance));
    camera.lookAt(0, 0, 0);
    if (clock.drawn !== meshes) {
      // The trail is there from the start, however lately it was chosen.
      for (let before = RUN_UP; before > 0; before -= STEP) meshes.draw(placeAt(clock.time - before), Infinity, STEP);
      clock.drawn = meshes;
    }
    const passed = still ? 0 : Math.min(seconds, 0.1);
    // It licks its lips once on every lap.
    if (!still && Math.floor((clock.time + passed) / LAP) > Math.floor(clock.time / LAP)) mood.feel('lick');
    clock.time += passed;
    const hole = placeAt(clock.time);
    meshes.draw(hole, Infinity, passed, mood.advance(passed));
    ground.openAt(hole.x, hole.z, hole.radius);
  });
  return (
    <>
      {ground.meshes.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}
      <primitive object={meshes.group} />
    </>
  );
}

/** Shows Cosmetics on a hole that moves about by itself, drawn as in a Level. */
export function CosmeticPreview({ worn, label }: { worn: Worn; label: string }) {
  const still = useStillness();
  return (
    <div className="picture-3d" role="img" aria-label={label}>
      <Canvas {...DAYLIGHT_CANVAS} dpr={[1, 2]} camera={{ fov: FIELD_OF_VIEW }}>
        <color attach="background" args={[DAYLIGHT.sky]} />
        <Daylight cover={() => ({ x: 0, z: 0, reach: 6 })} />
        <Hole worn={worn} still={still} />
      </Canvas>
    </div>
  );
}
