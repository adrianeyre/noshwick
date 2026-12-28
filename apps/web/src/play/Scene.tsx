import type { Detail } from '@noshwick/models';
import { fits } from '@noshwick/simulation';
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber';
import { type RefObject, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { type PerspectiveCamera, Vector3 } from 'three';
import type { AvatarLook } from '../avatar/appearance.ts';
import { Daylight, DAYLIGHT, DAYLIGHT_CANVAS } from '../models/Daylight.tsx';
import { models } from '../models/catalogue.ts';
import { loadKinds, type LoadedModel, loadModels, loadScenery } from '../models/load.ts';
import { FrameWatch } from '../quality/choose.ts';
import { quality } from '../quality/quality.ts';
import { useStillness } from '../stillness.ts';
import { text } from '../text.ts';
import { Belts, secondsBetween } from './belts.ts';
import { Companion } from './Companion.tsx';
import { CrowdWays } from './crowd-ways.ts';
import { Cranes } from './cranes.ts';
import { Ghosts } from './ghosts.ts';
import { CrowdBatches } from './crowds.ts';
import { Extras } from './extras.ts';
import { FrameLog } from './frame-log.ts';
import type { Game } from './game.ts';
import { Ground, groundOf } from './ground.ts';
import { Streams } from './streams.ts';
import { Surf } from './waves.ts';
import { findHotKinds } from './heat.ts';
import { HoleMeshes, type Worn } from './hole.ts';
import { looksOf } from './looks.ts';
import { Mood } from './mood.ts';
import { ObjectBatches } from './objects.ts';
import { takePicture } from './picture.ts';
import { SceneryBatches } from './scenery.ts';
import { cameraDistance, cameraOffset, FIELD_OF_VIEW, holeBetween, holeLift, holeToFollow, moveCamera, type Overview, overviewOf, viewScale } from './view.ts';

/** What a quality level changes besides detail: the most physical pixels for each CSS pixel, and the size of the shadow map. */
const DRAWING: Readonly<Record<Detail, { readonly sharpness: number; readonly shadows: number }>> = {
  high: { sharpness: 2, shadows: 2048 },
  medium: { sharpness: 2, shadows: 2048 },
  low: { sharpness: 1.25, shadows: 1024 },
};

/** Makes something that three.js keeps in graphics memory, and frees it once it is no longer drawn. `still` is for players who prefer less motion. */
function useDisposable<Resource extends { dispose(): void }>(create: (game: Game, still: boolean) => Resource, game: Game): Resource {
  const still = useStillness();
  const resource = useMemo(() => create(game, still), [create, game, still]);
  useEffect(() => () => resource.dispose(), [resource]);
  return resource;
}

/** The hole in this frame, between two steps. */
function readHole({ state, between }: Game) {
  return holeBetween(state.previousHole, state.hole, between);
}

/**
 * A Finale waits for the first drag with its Landmark in view, so that the player knows what is coming.
 * Returns nothing for any other Level, or once play has started.
 */
function findOverview(game: Game, aspect: number): Overview | undefined {
  if (game.getStatus().phase !== 'ready') return undefined;
  const kind = game.level.targets.find((target) => models.get(target)?.record.category === 'landmark');
  const landmark = kind && game.state.objects.find(({ spec }) => spec.kind === kind);
  if (!landmark) return undefined;
  const [x, , z] = landmark.position;
  return overviewOf(landmark.spec.size, { x, z }, game.state.hole, aspect);
}

/** How much closer the camera comes to the last Target while it falls, and to Nosh after it. */
const CLOSE_UP = 0.58;
/** How far from the hole to the Target it looks. */
const TOWARDS = 0.6;

/** The last Target gets a closer look while it falls, unless the player prefers less motion. */
function findCloseUp(game: Game, still: boolean, hole: { x: number; z: number; radius: number }, aspect: number): Overview | undefined {
  const target = still ? null : game.finalFall;
  if (!target) return undefined;
  return { x: hole.x + (target.x - hole.x) * TOWARDS, z: hole.z + (target.z - hole.z) * TOWARDS, distance: cameraDistance(hole.radius, aspect) * CLOSE_UP };
}

/** Plays the frame and then moves the camera, before anything is drawn. `viewRef` is where it looks, for the sun to follow. */
function Frames({ game, viewRef, still }: { game: Game; viewRef: RefObject<Overview>; still: boolean }) {
  // A negative priority runs this before the components that draw the result.
  useFrame(({ camera: anyCamera, size }, seconds) => {
    const camera = anyCamera as PerspectiveCamera;
    game.advance(seconds, still);

    const { x, z, radius } = holeToFollow(game.state, readHole(game), still);
    const aspect = size.width / size.height;
    const wanted = findOverview(game, aspect) ?? findCloseUp(game, still, { x, z, radius }, aspect) ?? { x, z, distance: cameraDistance(radius, aspect) };
    const current = moveCamera(viewRef.current, wanted, seconds, still);
    viewRef.current = current;

    const [ox, oy, oz] = cameraOffset(current.distance);
    camera.position.set(current.x + ox, oy, current.z + oz);
    camera.lookAt(current.x, 0, current.z);
    camera.near = current.distance / 20;
    camera.far = current.distance * 12;
    camera.setViewOffset(size.width, size.height, 0, holeLift(aspect) * size.height, size.width, size.height);
    camera.updateMatrixWorld();
  }, -1);

  return null;
}

/** The ground with the belts, currents and waves that lie in it. */
function createGround({ level }: Game, still: boolean) {
  const { layout, mechanics } = level;
  const ground = new Ground(layout.width, layout.depth, groundOf(level));
  const belts = new Belts(mechanics, ground.shape);
  const streams = new Streams(mechanics, ground.shape);
  const surf = new Surf(level, ground.shape, still);
  return {
    ground,
    belts,
    streams,
    surf,
    dispose: () => {
      for (const part of [ground, belts, streams, surf]) part.dispose();
    },
  };
}

function Floor({ game }: { game: Game }) {
  const { ground, belts, streams, surf } = useDisposable(createGround, game);
  useFrame((_, seconds) => {
    const { x, z, radius } = readHole(game);
    ground.openAt(x, z, radius);
    const played = secondsBetween(game.state.tick, game.between);
    belts.moveTo(played, game.state.belts);
    streams.moveTo(played);
    surf.draw(game.state.waves, game.playable ? seconds : 0);
  });
  return [...ground.meshes, ...belts.meshes, ...streams.meshes, ...(surf.mesh ? [surf.mesh] : [])].map((mesh) => <primitive key={mesh.uuid} object={mesh} />);
}

function Pit({ game, worn }: { game: Game; worn: Worn }) {
  const still = useStillness();
  const meshes = useMemo(() => new HoleMeshes(worn, still), [worn, still]);
  useEffect(() => () => meshes.dispose(), [meshes]);
  const mood = useMemo(() => new Mood(still), [still]);
  useFrame((_, seconds) => {
    mood.watch(game.state);
    // Nosh goes on being glad or sorry behind the results.
    meshes.draw(readHole(game), game.sinceSwallow, game.playable ? seconds : 0, mood.advance(game.getStatus().paused ? 0 : seconds));
  });
  return <primitive object={meshes.group} />;
}

function createObjects({ level, state }: Game, still: boolean): ObjectBatches {
  return new ObjectBatches(looksOf(level), state.objects, still, findHotKinds(level));
}

function createCrowds({ level }: Game, still: boolean): CrowdBatches {
  return new CrowdBatches(level, still);
}

function createCranes({ level }: Game): Cranes {
  return new Cranes(level);
}

function createGhosts({ level }: Game, still: boolean): Ghosts {
  return new Ghosts(level, still);
}

function createWays({ level }: Game, still: boolean): CrowdWays {
  return new CrowdWays(level, still);
}

/** Marks where crowds are about to walk. */
function Ways({ game }: { game: Game }) {
  const ways = useDisposable(createWays, game);
  useFrame((_, seconds) => ways.draw(game.state.bell, readHole(game), game.playable ? seconds : 0));
  return <primitive object={ways.group} />;
}

function createScenery({ level }: Game, still: boolean): SceneryBatches {
  return new SceneryBatches(level.layout.scenery, still);
}

function createExtras(game: Game, still: boolean): Extras {
  return new Extras(game, still);
}

/** Walls, gates, bombs, Power-ups, what is hot, and the marks that explain them. */
function LevelExtras({ game }: { game: Game }) {
  const extras = useDisposable(createExtras, game);
  useFrame((_, seconds) => extras.draw(game, game.playable ? seconds : 0));
  return <primitive object={extras.group} />;
}

interface DrawnProps {
  readonly game: Game;
  readonly level: Detail;
}

/** What stands beyond the edge of the Level. */
function Scenery({ game, level }: DrawnProps) {
  const renderer = useThree(({ gl }) => gl);
  const batches = useDisposable(createScenery, game);
  useEffect(() => {
    let wanted = true;
    void loadScenery(renderer, batches.kinds, level, (kind, detail, model) => {
      if (wanted) batches.show(kind, detail, model);
    });
    return () => {
      wanted = false;
    };
  }, [renderer, batches, level]);
  useFrame(({ camera, gl }, seconds) => {
    batches.draw({ eye: camera.position.toArray(), height: gl.domElement.height, quality: level, seconds: game.playable ? seconds : 0, elapsed: seconds });
  });
  return <primitive object={batches.group} />;
}

interface ObjectsProps extends DrawnProps {
  readonly onSettled: (complete: boolean) => void;
  readonly onPicture: (kind: string, picture: string) => void;
}

/** Everything in a Level that moves, which is its objects, its crowds, its cranes and its ghosts. */
function Objects({ game, level, onSettled, onPicture }: ObjectsProps) {
  const renderer = useThree(({ gl }) => gl);
  const batches = useDisposable(createObjects, game);
  const crowds = useDisposable(createCrowds, game);
  const cranes = useDisposable(createCranes, game);
  const ghosts = useDisposable(createGhosts, game);
  const settledRef = useRef(onSettled);
  const pictureRef = useRef(onPicture);
  useEffect(() => {
    settledRef.current = onSettled;
    pictureRef.current = onPicture;
  }, [onSettled, onPicture]);
  // Only Targets are listed on the screen, and one picture of each is enough.
  const unpictured = useMemo(() => new Set(game.level.targets), [game]);
  useEffect(() => {
    let wanted = true;
    const show = (kind: string, detail: Detail, model: LoadedModel) => {
      if (!wanted) return;
      batches.show(kind, detail, model);
      const picture = unpictured.delete(kind) ? takePicture(renderer, model) : null;
      if (picture) pictureRef.current(kind, picture);
    };
    const showPerson = (kind: string, detail: Detail, model: LoadedModel) => {
      if (wanted) crowds.show(kind, detail, model);
    };
    const showPart = (part: string, detail: Detail, model: LoadedModel) => {
      if (wanted) cranes.show(part, detail, model);
    };
    const showGhost = (part: string, detail: Detail, model: LoadedModel) => {
      if (wanted) ghosts.show(part, detail, model);
    };
    void Promise.all([
      loadModels(renderer, looksOf(game.level), level, show),
      loadKinds(renderer, crowds.kinds, level, showPerson),
      loadKinds(renderer, cranes.parts, level, showPart),
      loadKinds(renderer, ghosts.parts, level, showGhost),
    ]).then((complete) => {
      if (wanted) settledRef.current(complete.every(Boolean));
    });
    return () => {
      wanted = false;
    };
  }, [renderer, game, batches, crowds, cranes, ghosts, level, unpictured]);
  useFrame(({ camera, gl }, seconds) => {
    const frame = {
      state: game.state,
      between: game.between,
      eye: camera.position.toArray(),
      height: gl.domElement.height,
      quality: level,
      // While paused nothing moves, and that includes a wobble.
      seconds: game.playable ? seconds : 0,
      // What is loading still appears.
      elapsed: seconds,
    };
    batches.draw(frame);
    crowds.draw(frame);
    cranes.draw(frame);
    ghosts.draw(frame);
  });
  return (
    <>
      <primitive object={batches.group} />
      <primitive object={crowds.group} />
      <primitive object={cranes.group} />
      <primitive object={ghosts.group} />
    </>
  );
}

/** Lowers the quality if the frame rate stays low. Only play counts, once everything has loaded. Each level needs a new one. */
function Pace({ game, level }: DrawnProps) {
  const watch = useMemo(() => new FrameWatch(), []);
  useFrame((_, seconds) => {
    if (game.playable && watch.isTooSlow(seconds, level)) quality.lower();
  });
  return null;
}

const corner = new Vector3();

/** The box around the opening on the screen, in CSS pixels. */
function findOnScreen(game: Game, { camera, size }: RootState) {
  const { x, z, radius } = readHole(game);
  const corners = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([across, along]) => {
    corner.set(x + across! * radius, 0, z + along! * radius).project(camera);
    return { x: ((corner.x + 1) / 2) * size.width, y: ((1 - corner.y) / 2) * size.height };
  });
  const across = corners.map((point) => point.x);
  const down = corners.map((point) => point.y);
  return { left: Math.min(...across), top: Math.min(...down), right: Math.max(...across), bottom: Math.max(...down) };
}

/** Where the nearest Target is that fits into the hole already. */
function findNearestTarget({ state: { hole, objects, targets } }: Game) {
  const kinds = new Set(targets.map(({ kind }) => kind));
  const away = ({ x, z }: { x: number; z: number }) => Math.hypot(x - hole.x, z - hole.z);
  return objects
    .filter(({ phase, isHidden, spec }) => phase === 'standing' && !isHidden && kinds.has(spec.kind) && fits(spec, hole.radius))
    .map(({ position: [x, , z] }) => ({ x, z }))
    .toSorted((a, b) => away(a) - away(b))[0];
}

/** Measures speed and where the hole is four times a second, to check a phone or a test. */
function Measure({ game, onMeasure }: { game: Game; onMeasure: (details: string) => void }) {
  const since = useRef({ seconds: 0, frames: 0 });
  const [log] = useState(() => new FrameLog());
  useFrame((root, seconds) => {
    const count = since.current;
    count.seconds += seconds;
    count.frames += 1;
    const status = game.getStatus();
    if (status.phase === 'playing' && !status.paused) log.add(seconds);
    if (count.seconds < 0.25) return;
    const { hole, objects } = game.state;
    const left = objects.filter(({ phase }) => phase !== 'swallowed');
    onMeasure(
      text.details({
        fps: count.frames / count.seconds,
        played: log.summarise(),
        moving: left.filter(({ position, previous }) => position.some((value, axis) => value !== previous.position[axis])).length,
        objects: left.length,
        drawCalls: root.gl.info.render.calls,
        triangles: root.gl.info.render.triangles,
        quality: quality.getLevel(),
        x: hole.x,
        z: hole.z,
        width: hole.radius * 2,
        screen: findOnScreen(game, root),
        target: findNearestTarget(game),
      }),
    );
    since.current = { seconds: 0, frames: 0 };
  });
  return null;
}

interface SceneProps {
  readonly game: Game;
  /** The Cosmetics that the hole wears. */
  readonly worn: Worn;
  /** How the player's Avatar looks. */
  readonly look: AvatarLook;
  /** Kept up to date with where the camera looks. */
  readonly viewRef: RefObject<Overview>;
  readonly onMeasure: ((details: string) => void) | null;
  /** Told whether the Avatar is drawn, once that is known. */
  readonly onAvatar: (drawn: boolean) => void;
  /** Told whether every model is drawn, once that is known. */
  readonly onModels: (drawn: boolean) => void;
  /** Given a picture of each kind of Target once its model has loaded. */
  readonly onPicture: (kind: string, picture: string) => void;
}

/** Draws a game. Nothing here decides what happens in it (ADR-0001). */
export function Scene({ game, worn, look, viewRef, onMeasure, onAvatar, onModels, onPicture }: SceneProps) {
  const level = useSyncExternalStore(quality.subscribe, quality.getLevel);
  const still = useStillness();
  const { sharpness, shadows } = DRAWING[level];
  const [settled, setSettled] = useState(false);
  return (
    <Canvas {...DAYLIGHT_CANVAS} camera={{ fov: FIELD_OF_VIEW }} dpr={[1, sharpness]}>
      <color attach="background" args={[DAYLIGHT.sky]} />
      <Daylight
        shadows={shadows}
        cover={() => {
          const { x, z, radius } = readHole(game);
          const near = 11 * viewScale(radius);
          // Shadows must reach everything on the screen while the camera shows a Landmark.
          const far = findOverview(game, 1) ? viewRef.current.distance * 0.6 : 0;
          return far > near ? { x: viewRef.current.x, z: viewRef.current.z, reach: far } : { x, z, reach: near };
        }}
      />
      <Frames game={game} viewRef={viewRef} still={still} />
      <Floor game={game} />
      <Pit game={game} worn={worn} />
      <Ways game={game} />
      <Objects
        game={game}
        level={level}
        onPicture={onPicture}
        onSettled={(complete) => {
          setSettled(true);
          onModels(complete);
        }}
      />
      <LevelExtras game={game} />
      <Scenery game={game} level={level} />
      {settled && <Pace key={level} game={game} level={level} />}
      <Companion game={game} look={look} still={still} onSettled={onAvatar} />
      {onMeasure && <Measure game={game} onMeasure={onMeasure} />}
    </Canvas>
  );
}
