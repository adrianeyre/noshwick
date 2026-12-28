import type { ModelShapes } from '@noshwick/levels';
import type { Detail } from '@noshwick/models';
import type { LevelDraft, ObjectState, Obstacle, Pickup } from '@noshwick/simulation';
import { useThree } from '@react-three/fiber';
import { memo, type ReactNode, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { BoxGeometry, BufferGeometry, EdgesGeometry, type PerspectiveCamera, Vector3 } from 'three';
import { hasModel } from '../models/catalogue.ts';
import { Daylight, DAYLIGHT } from '../models/Daylight.tsx';
import { type LoadedModel, loadModel } from '../models/load.ts';
import { Belts } from '../play/belts.ts';
import { Ground, groundOf } from '../play/ground.ts';
import { chooseLooks } from '../play/looks.ts';
import { PickupMeshes } from '../play/pickups.ts';
import { Streams } from '../play/streams.ts';
import { WallMeshes } from '../play/walls.ts';
import { Surf } from '../play/waves.ts';
import type { Body, PlacedBody } from './body.ts';
import { findHiddenPlacements, isSameItem, type ItemRef, readBelts, readDefinition, readGround, readGroundMechanics, readItem } from './draft.ts';
import { placeCamera, type StageView } from './view.ts';

/** A line along the ground, from one point to the next. */
export type GroundLine = readonly (readonly [x: number, z: number])[];

export const COLOURS = { edge: '#123f33', selected: '#6a1fd0', mistake: '#d6243f', mechanic: '#1769c2', hole: '#17131f' };
const OBSTACLES: Readonly<Record<string, string>> = { wall: '#c2705a', gate: '#8f6bd9', bomb: '#2b2433' };
const FENCE = '#4d6d8f';
const POWER_UP = '#2fa7b5';
const PLAIN = '#b9b0a6';
/** Tints whatever is selected. */
const GLOW = '#ffc145';

const BOX = new BoxGeometry();
const BOX_EDGES = new EdgesGeometry(BOX);

/** The rest of a layout, which says nothing about how the ground looks. */
const EMPTY = { width: 1, depth: 1, placements: [], scenery: [] };

/** The colour of an obstacle. */
function colourOf(item: ReturnType<typeof readItem>): string | undefined {
  return item?.['look'] === 'fence' ? FENCE : OBSTACLES[String(item?.['type'])];
}

/** A line drawn just above the ground, on top of everything else. */
export function Line({ points, colour }: { points: GroundLine; colour: string }) {
  const geometry = useMemo(() => {
    const pairs = points.slice(1).flatMap((point, index) => [points[index]!, point]);
    return new BufferGeometry().setFromPoints(pairs.map(([x, z]) => new Vector3(x, 0.05, z)));
  }, [points]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={colour} depthTest={false} transparent />
    </lineSegments>
  );
}

/** A bomb or a Power-up as it looks in play, standing still. */
function PickupLook({ type }: { type: Pickup['type'] }) {
  // Nothing but what it is decides how it looks.
  const drawn = useMemo(() => new PickupMeshes([{ spec: { pickup: { type, size: 1 } } }] as unknown as readonly ObjectState[], true), [type]);
  useEffect(() => () => drawn.dispose(), [drawn]);
  return <primitive object={drawn.group} />;
}

/** Every wall as it looks in play. */
function Walls({ obstacles = [] }: Pick<LevelDraft, 'obstacles'>) {
  const drawn = useMemo(
    () => new WallMeshes(obstacles.flatMap((item): Obstacle[] => (item.type === 'wall' ? [{ ...item, look: item.look ?? 'stone', turn: item.turn ?? 0 }] : []))),
    [obstacles],
  );
  useEffect(() => () => drawn.dispose(), [drawn]);
  return <primitive object={drawn.group} />;
}

function pickupOf(draft: LevelDraft, ref: ItemRef): Pickup['type'] | undefined {
  const item = readItem(draft, ref);
  if (ref.list === 'powerUps') return item?.['type'] as Pickup['type'];
  return ref.list === 'obstacles' && item?.['type'] === 'bomb' ? 'bomb' : undefined;
}

const StageItem = memo(function Item({ body, model, colour, mark, pickup, isDrawn }: { body: Body; model: LoadedModel | undefined; colour: string; mark: string | undefined; pickup: Pickup['type'] | undefined; isDrawn: boolean }) {
  const { shape, size, position, rotation } = body;
  return (
    <group position={[...position]} quaternion={[...rotation]}>
      {!isDrawn ? null : pickup ? (
        <PickupLook type={pickup} />
      ) : model ? (
        <mesh geometry={model.geometry} material={model.material} castShadow receiveShadow />
      ) : (
        <mesh scale={[...size]} castShadow receiveShadow>
          {shape === 'box' && <boxGeometry />}
          {shape === 'sphere' && <sphereGeometry args={[0.5, 24, 16]} />}
          {shape === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
          <meshStandardMaterial color={colour} roughness={0.8} />
        </mesh>
      )}
      {mark === COLOURS.selected && (
        <mesh geometry={BOX} scale={size.map((side) => side + 0.1) as [number, number, number]} renderOrder={1}>
          <meshBasicMaterial color={GLOW} depthTest={false} transparent opacity={0.4} />
        </mesh>
      )}
      {mark && (
        <lineSegments geometry={BOX_EDGES} scale={size.map((side) => side + 0.1) as [number, number, number]} renderOrder={2}>
          <lineBasicMaterial color={mark} depthTest={false} transparent />
        </lineSegments>
      )}
    </group>
  );
});

/** Loads the model of each kind once, and draws the simple shape of a kind until its model is there. */
function useModels(kinds: readonly string[], detail: Detail, keep: boolean): ReadonlyMap<string, LoadedModel> {
  const renderer = useThree(({ gl }) => gl);
  const [loaded, setLoaded] = useState<ReadonlyMap<string, LoadedModel>>(new Map());
  const wanted = kinds.join();
  useEffect(() => {
    let isOpen = true;
    for (const kind of wanted === '' ? [] : wanted.split(',')) {
      loadModel(renderer, kind, detail, { keep }).then(
        (model) => isOpen && setLoaded((current) => (current.get(kind) === model ? current : new Map(current).set(kind, model))),
        (error: unknown) => console.error(error),
      );
    }
    return () => {
      isOpen = false;
    };
  }, [renderer, wanted, detail, keep]);
  return loaded;
}

function CameraAt({ view }: { view: StageView }) {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    placeCamera(camera as PerspectiveCamera, view, size);
    invalidate();
  }, [camera, view, size, invalidate]);
  return null;
}

function LevelGround({ layout, mechanics }: Pick<LevelDraft, 'layout' | 'mechanics'>) {
  const { width, depth, ground } = layout;
  const wet = useMemo(() => readGroundMechanics({ mechanics } as LevelDraft), [mechanics]);
  const drawn = useMemo(() => {
    const dry = { ...EMPTY, ground: readGround({ layout: { ground } } as LevelDraft) };
    return new Ground(width || 1, depth || 1, groundOf({ layout: dry, mechanics: [...wet] }));
  }, [width, depth, ground, wet]);
  useEffect(() => () => drawn.dispose(), [drawn]);
  const belts = useMemo(() => new Belts(readBelts({ mechanics } as LevelDraft), drawn.shape), [mechanics, drawn]);
  useEffect(() => () => belts.dispose(), [belts]);
  const streams = useMemo(() => new Streams(wet, drawn.shape), [wet, drawn]);
  useEffect(() => () => streams.dispose(), [streams]);
  // The sea is drawn as far as the shore, where every wave starts.
  const surf = useMemo(() => new Surf({ mechanics: [...wet], layout: { width: width || 1, depth: depth || 1 } }, drawn.shape, true), [wet, width, depth, drawn]);
  useEffect(() => () => surf.dispose(), [surf]);
  return [...drawn.meshes, ...belts.meshes, ...streams.meshes, ...(surf.mesh ? [surf.mesh] : [])].map((mesh) => <primitive key={mesh.uuid} object={mesh} />);
}

const HOLE: GroundLine = Array.from({ length: 49 }, (_, index) => [Math.cos((index / 24) * Math.PI), Math.sin((index / 24) * Math.PI)] as const);

export interface SceneProps {
  readonly draft: LevelDraft;
  readonly bodies: readonly PlacedBody[];
  readonly selection: readonly ItemRef[];
  /** Items with something wrong. */
  readonly mistaken: readonly ItemRef[];
  readonly view: StageView;
  /** The shape of every kind of scenery. */
  readonly shapes: ModelShapes;
  readonly detail?: Detail;
  /** Whether the models that it loads stay on the device. */
  readonly keep?: boolean;
  /** Whether walls, bombs and Power-ups look as they do in play, and not like plain shapes. */
  readonly dressed?: boolean;
  /** Whatever else is drawn. */
  readonly children?: ReactNode;
}

/** Everything that stands in a draft, on its ground. */
export function DraftScene({ draft, bodies, selection, mistaken, view, shapes, detail = 'medium', keep = false, dressed = false, children }: SceneProps) {
  const kindOf = (ref: ItemRef) => String(readItem(draft, ref)?.['kind']);
  const drawn = bodies.map((placed) => {
    const { list } = placed.ref;
    const kind = kindOf(placed.ref);
    const definition = list === 'placements' ? readDefinition(draft, kind) : undefined;
    const isModel = list === 'scenery' ? shapes.has(kind) : definition !== undefined && hasModel({ kind, ...definition });
    return { ...placed, kind, isModel };
  });
  const models = useModels([...new Set(drawn.filter(({ isModel }) => isModel).map(({ kind }) => kind))].toSorted(), detail, keep);
  const looks = useMemo(() => new Map(chooseLooks(draft).map(({ kind, colour }) => [kind, colour])), [draft]);
  const hidden = useMemo(() => findHiddenPlacements(draft), [draft]);
  const { width, depth } = draft.layout;
  const edge = useMemo((): GroundLine => {
    const [x, z] = [width / 2, depth / 2];
    return [[-x, -z], [x, -z], [x, z], [-x, z], [-x, -z]];
  }, [width, depth]);

  return (
    <>
      <color attach="background" args={[DAYLIGHT.sky]} />
      <CameraAt view={view} />
      <Daylight cover={() => ({ x: view.x, z: view.z, reach: Math.min(60, view.distance * 0.7) })} />
      <LevelGround layout={draft.layout} mechanics={draft.mechanics} />
      <Line points={edge} colour={COLOURS.edge} />
      <Line points={HOLE} colour={COLOURS.hole} />
      {children}
      {dressed && <Walls obstacles={draft.obstacles} />}
      {drawn.map(({ ref, body, kind, isModel }) => {
        const isSelected = selection.some((each) => isSameItem(each, ref));
        const isMistaken = mistaken.some((each) => isSameItem(each, ref));
        // Its outline shows through the furniture that hides it.
        const isUnder = ref.list === 'placements' && hidden.has(ref.index);
        const colour = ref.list === 'powerUps' ? POWER_UP : ref.list === 'obstacles' ? colourOf(readItem(draft, ref)) : looks.get(kind);
        return (
          <StageItem
            key={`${ref.list} ${ref.index}`}
            body={body}
            model={isModel ? models.get(kind) : undefined}
            colour={colour ?? PLAIN}
            pickup={dressed ? pickupOf(draft, ref) : undefined}
            isDrawn={!(dressed && ref.list === 'obstacles' && readItem(draft, ref)?.['type'] === 'wall')}
            mark={isSelected ? COLOURS.selected : isMistaken ? COLOURS.mistake : isUnder ? COLOURS.mechanic : undefined}
          />
        );
      })}
    </>
  );
}
