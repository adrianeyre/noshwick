import type { Detail } from '@noshwick/models';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PerspectiveCamera } from 'three';
import { Daylight, DAYLIGHT, DAYLIGHT_CANVAS } from '../models/Daylight.tsx';
import { loadModel, type LoadedModel } from '../models/load.ts';
import { Ground, GROUND_SIZE } from '../play/ground.ts';
import { FIELD_OF_VIEW } from '../play/view.ts';
import type { AvatarLook } from './appearance.ts';
import { type Motion, Performer, isGesture, poseAt, withBlinks } from './motions.ts';
import { type FigureStatus, useFigure } from './useFigure.ts';

export interface AvatarView {
  readonly motion: Motion;
  readonly detail: Detail;
  /** Degrees to turn it about the vertical, and degrees that the camera looks down. */
  readonly turn: number;
  readonly tilt: number;
  /** 1 shows all of it. More is closer, to its face. */
  readonly zoom: number;
  /** Seconds into the motion to stop at, or null to play it. */
  readonly time: number | null;
  /** Kinds of object to show around it, such as the Reference Set. */
  readonly beside: readonly string[];
}

/** Metres that the view shows from top to bottom at a zoom of 1. */
const TALL = 2.35;

function Camera({ turn, tilt, zoom }: Pick<AvatarView, 'turn' | 'tilt' | 'zoom'>) {
  useFrame(({ camera: anyCamera, size }) => {
    const camera = anyCamera as PerspectiveCamera;
    const tall = (TALL / zoom) * Math.max(1, (0.75 * size.height) / size.width);
    const distance = tall / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    const [angle, around] = [(tilt * Math.PI) / 180, (turn * Math.PI) / 180];
    // Closer views move up from the middle of the body to the head.
    const middle = 0.92 + 0.3 * Math.min(1, Math.max(0, zoom - 1));
    camera.position.set(Math.sin(around) * Math.cos(angle) * distance, middle + Math.sin(angle) * distance, Math.cos(around) * Math.cos(angle) * distance);
    camera.near = distance / 50;
    camera.far = distance * 30;
    camera.lookAt(0, middle, 0);
    camera.updateProjectionMatrix();
  }, -1);
  return null;
}

interface FigureProps {
  readonly look: AvatarLook;
  readonly view: AvatarView;
  readonly onLoad: (triangles: number) => void;
  readonly onError: (error: unknown) => void;
}

function Figure({ look, view, onLoad, onError }: FigureProps) {
  const { detail, motion, time } = view;
  const onStatus = useCallback((status: FigureStatus) => (status.phase === 'drawn' ? onLoad(status.triangles) : onError(status.error)), [onLoad, onError]);
  const figure = useFigure(look, detail, null, onStatus);

  const performer = useMemo(() => new Performer(motion === 'hover' ? 'hover' : 'idle'), [motion]);
  useEffect(() => {
    if (isGesture(motion)) performer.perform(motion, true);
  }, [performer, motion]);
  useEffect(() => {
    if (!figure || time === null) return;
    // Plays up to the wanted moment, so that loose cloth is where it would really be.
    const steps = 90;
    for (let step = 0; step <= steps; step += 1) {
      const moment = Math.max(0, time - (steps - step) / 60);
      figure.show(withBlinks(poseAt(motion, moment), moment), 1 / 60);
    }
  }, [figure, motion, time]);
  useFrame((_, seconds) => {
    if (time === null) figure?.show(performer.advance(Math.min(seconds, 0.1)), Math.min(seconds, 0.1));
  });
  return figure ? <primitive object={figure.group} position={[0, motion === 'hover' ? 0.25 : 0, 0]} /> : null;
}

/** Places for whatever stands beside the Avatar, from the nearest outwards. */
const PLACES = [[-1.5, 0], [1.5, 0], [-2.9, -0.6], [2.9, -0.6], [0, -2.6], [-4.6, -2.4], [4.6, -2.4], [-1.9, -4.4], [2.2, -4.6]] as const;

function Beside({ kind, x, z, onError }: { kind: string; x: number; z: number; onError: (error: unknown) => void }) {
  const renderer = useThree(({ gl }) => gl);
  const [model, setModel] = useState<LoadedModel>();
  useEffect(() => {
    let wanted = true;
    loadModel(renderer, kind, 'high').then((result) => wanted && setModel(result), onError);
    return () => {
      wanted = false;
    };
  }, [renderer, kind, onError]);
  return model ? <mesh geometry={model.geometry} material={model.material} position={[x, model.tall / 2, z]} castShadow receiveShadow /> : null;
}

/** Draws one Avatar in the game's own light. */
export function AvatarScene(props: FigureProps) {
  const { view, onError } = props;
  const ground = useMemo(() => new Ground(GROUND_SIZE, GROUND_SIZE), []);
  useEffect(() => () => ground.dispose(), [ground]);
  return (
    <Canvas {...DAYLIGHT_CANVAS} dpr={[1, 2]} camera={{ fov: FIELD_OF_VIEW }}>
      <color attach="background" args={[DAYLIGHT.sky]} />
      <Daylight cover={() => ({ x: 0, z: 0, reach: view.beside.length > 0 ? 8 : 2 })} />
      <Camera {...view} />
      {ground.meshes.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}
      <Figure {...props} />
      {view.beside.map((kind, index) => {
        const [x, z] = PLACES[index % PLACES.length]!;
        return <Beside key={kind} kind={kind} x={x} z={z} onError={onError} />;
      })}
    </Canvas>
  );
}
