import type { Detail } from '@noshwick/models';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { PerspectiveCamera } from 'three';
import { Daylight, DAYLIGHT, DAYLIGHT_CANVAS } from '../models/Daylight.tsx';
import { Ground, GROUND_SIZE } from '../play/ground.ts';
import { HoleMeshes, type Worn } from '../play/hole.ts';
import { type Feeling, Mood } from '../play/mood.ts';
import { FIELD_OF_VIEW, smoothingShare } from '../play/view.ts';
import { type Act, gestureAt, lengthOf, poseOf } from './acts.ts';
import type { AvatarLook } from './appearance.ts';
import { Confetti } from './confetti.ts';
import type { AvatarFigure } from './figure.ts';
import { type Gesture, Performer } from './motions.ts';
import { type FigureStatus, useFigure } from './useFigure.ts';

/** What the camera shows: all of the Avatar, its face, or all of it with room to jump. */
export type Framing = 'whole' | 'face' | 'jump';

export interface StageProps {
  readonly look: AvatarLook;
  readonly detail: Detail;
  readonly framing?: Framing;
  /** Degrees to turn the Avatar about the vertical. */
  readonly turn?: number;
  /** The Cosmetics of Nosh, who is only there if they are given. */
  readonly nosh?: Worn | null;
  /** What Nosh feels about the results. Without it, Nosh idles. */
  readonly mood?: Feeling | null;
  /** Something to do once, or null to stand. */
  readonly act?: Act | null;
  /** Without motion, it holds one pose. */
  readonly still: boolean;
  /** Whether it can be seen. It stands still while it can't, which saves the battery. */
  readonly active?: boolean;
  readonly onStatus: (status: FigureStatus) => void;
}

const LONGEST_FRAME = 0.1;
/** Where Nosh is beside the Avatar, in metres. */
const NOSH = { x: 0.98, z: 0, radius: 0.44 };

/** The height of the middle of the view, how much it shows from top to bottom, and from side to side. */
function frame(framing: Framing, tall: number, hasNosh: boolean): { middle: number; height: number; width: number; across: number } {
  if (framing === 'face') return { middle: 1.27, height: 0.92, width: 0.72, across: 0 };
  const top = Math.max(tall, 1.6) + (framing === 'jump' ? 0.36 : 0.1);
  return { middle: top / 2 - (hasNosh ? 0.12 : 0.05), height: top + (hasNosh ? 0.3 : 0.22), width: hasNosh ? 2.35 : 1.35, across: hasNosh ? 0.42 : 0 };
}

function Camera({ framing, height, hasNosh, still }: { framing: Framing; height: number; hasNosh: boolean; still: boolean }) {
  const now = useRef<ReturnType<typeof frame> | null>(null);
  useFrame(({ camera: anyCamera, size }, seconds) => {
    const camera = anyCamera as PerspectiveCamera;
    const wanted = frame(framing, height, hasNosh);
    const share = still || !now.current ? 1 : smoothingShare(Math.min(seconds, LONGEST_FRAME), 0.18);
    const from = now.current ?? wanted;
    const between = (key: keyof typeof wanted) => from[key] + (wanted[key] - from[key]) * share;
    now.current = { middle: between('middle'), height: between('height'), width: between('width'), across: between('across') };
    const { middle, across } = now.current;
    const tall = Math.max(now.current.height, (now.current.width * size.height) / size.width);
    const distance = tall / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    // With Nosh it looks down more, into the hole.
    const angle = hasNosh ? 0.3 : 0.17;
    camera.position.set(across, middle + Math.sin(angle) * distance, Math.cos(angle) * distance);
    camera.near = distance / 50;
    camera.far = distance * 30;
    camera.lookAt(across, middle, 0);
    camera.updateProjectionMatrix();
  }, -1);
  return null;
}

/** Performs an act with one Avatar, whichever figure draws it. */
class Show {
  readonly #performer: Performer;
  readonly #act: Act | null;
  readonly #still: boolean;
  #time = 0;
  #gesture: Gesture | null = null;

  constructor(act: Act | null, still: boolean) {
    this.#performer = new Performer('idle', still);
    this.#act = act;
    this.#still = still;
  }

  /** Seconds since the start, while confetti flies. */
  get confetti(): number | null {
    if (!this.#act?.confetti) return null;
    return this.#still ? 0.75 : this.#time < lengthOf(this.#act) ? this.#time : null;
  }

  show(figure: AvatarFigure, seconds: number): void {
    this.#time += seconds;
    const act = this.#act;
    const wanted = act && (this.#still ? poseOf(act) : gestureAt(act, this.#time));
    if (wanted !== this.#gesture) {
      this.#gesture = wanted;
      if (wanted) this.#performer.perform(wanted, true);
      else this.#performer.stop();
    }
    figure.show(this.#performer.advance(seconds), seconds);
  }
}

function Nosh({ worn, feeling, still, ground }: { worn: Worn; feeling: Feeling | null; still: boolean; ground: Ground }) {
  const { skin, rim } = worn;
  // A trail needs a hole that moves.
  const meshes = useMemo(() => new HoleMeshes({ skin, rim, trail: null }, still), [skin, rim, still]);
  useEffect(() => () => meshes.dispose(), [meshes]);
  const mood = useMemo(() => {
    const made = new Mood(still);
    if (feeling) made.feel(feeling);
    return made;
  }, [feeling, still]);
  useFrame((_, seconds) => {
    const passed = Math.min(seconds, LONGEST_FRAME);
    meshes.draw(NOSH, Infinity, still ? 0 : passed, mood.advance(passed));
    ground.openAt(NOSH.x, NOSH.z, NOSH.radius);
  });
  return <primitive object={meshes.group} />;
}

function Figure({ look, detail, turn, framing, nosh, act, still, onStatus }: Required<Omit<StageProps, 'active' | 'mood'>>) {
  const figure = useFigure(look, detail, 'low', onStatus);
  // Its time runs only once there is an Avatar to see.
  const show = useMemo(() => new Show(act, still), [act, still]);
  const confetti = useMemo(() => (act?.confetti ? new Confetti() : null), [act]);
  useEffect(() => () => confetti?.dispose(), [confetti]);
  useFrame((_, seconds) => {
    if (!figure) return;
    show.show(figure, Math.min(seconds, LONGEST_FRAME));
    confetti?.show(show.confetti, NOSH.x, NOSH.z);
  });
  return (
    <>
      <Camera framing={framing} height={figure?.height ?? 1.9} hasNosh={nosh !== null} still={still} />
      {figure && <primitive object={figure.group} rotation={[0, (turn * Math.PI) / 180, 0]} />}
      {confetti && <primitive object={confetti.mesh} />}
    </>
  );
}

function Floor({ nosh, mood, still }: { nosh: Worn | null; mood: Feeling | null; still: boolean }) {
  const ground = useMemo(() => new Ground(GROUND_SIZE, GROUND_SIZE), []);
  useEffect(() => () => ground.dispose(), [ground]);
  return (
    <>
      {ground.meshes.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}
      {nosh && <Nosh worn={nosh} feeling={mood} still={still} ground={ground} />}
    </>
  );
}

/** Shows the player's Avatar outside a Level, in the game's own light. */
export function AvatarStage({ look, detail, framing = 'whole', turn = 0, nosh = null, mood = null, act = null, still, active = true, onStatus }: StageProps) {
  return (
    <Canvas {...DAYLIGHT_CANVAS} dpr={[1, 2]} camera={{ fov: FIELD_OF_VIEW }} frameloop={active ? 'always' : 'demand'}>
      <color attach="background" args={[DAYLIGHT.sky]} />
      <Daylight cover={() => ({ x: 0, z: 0, reach: 2 })} shadows={1024} />
      <Floor nosh={nosh} mood={mood} still={still} />
      <Figure look={look} detail={detail} turn={turn} framing={framing} nosh={nosh} act={act} still={still} onStatus={onStatus} />
    </Canvas>
  );
}
