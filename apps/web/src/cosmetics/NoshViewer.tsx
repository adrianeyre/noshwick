import type { LevelFile } from '@noshwick/simulation';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PerspectiveCamera } from 'three';
import { Choice } from '../models/Choice.tsx';
import { Daylight, DAYLIGHT, DAYLIGHT_CANVAS } from '../models/Daylight.tsx';
import '../models/models.css';
import { Ground, GROUND_SIZE } from '../play/ground.ts';
import { HoleMeshes, type Worn } from '../play/hole.ts';
import { FEELINGS, lengthOf, Mood } from '../play/mood.ts';
import { cameraDistance, cameraOffset, FIELD_OF_VIEW } from '../play/view.ts';
import { text } from '../text.ts';
import { COSMETICS } from './catalogue.ts';

const words = text.nosh;
const MOODS = ['idle', ...FEELINGS] as const;
type Surface = LevelFile['layout']['ground']['surface'];
const SURFACES: readonly Surface[] = ['meadow', 'grass', 'paving', 'tiles', 'checks', 'boards', 'floorboards', 'carpet', 'lawn', 'terrazzo', 'apron', 'earth', 'concrete', 'quay', 'tatami', 'snow', 'sand', 'seabed', 'plating', 'flagstones'];
const STEP = 1 / 60;
/** Seconds before a gesture is made again, and how long one that goes on lasts. */
const AGAIN = 1.2;
const LONG = 6;

interface View {
  readonly mood: (typeof MOODS)[number];
  readonly surface: Surface;
  readonly radius: number;
  readonly worn: Worn;
  readonly still: boolean;
  /** Seconds at which to stop, or null to go on. */
  readonly time: number | null;
}

/** Reads the view from the address, so that a view can be linked to and photographed. */
function readView(parameters: URLSearchParams): View {
  const number = (name: string) => (parameters.has(name) && Number.isFinite(Number(parameters.get(name))) ? Number(parameters.get(name)) : null);
  return {
    mood: MOODS.find((mood) => mood === parameters.get('mood')) ?? 'idle',
    surface: SURFACES.find((surface) => surface === parameters.get('surface')) ?? 'meadow',
    radius: number('radius') ?? 1,
    worn: { skin: parameters.get('skin'), trail: parameters.get('trail'), rim: parameters.get('rim') },
    still: parameters.has('still'),
    time: number('time'),
  };
}

/** Where a hole of 1 m is that crosses the picture again and again, about as fast as it goes in play, so that its whole trail is seen. */
const crossing = (time: number) => ((((time * 2.8 + 1.2) % 4.4) + 4.4) % 4.4) - 2.2;

/** Makes one gesture again and again, and moves a trail along. */
class Show {
  readonly #meshes: HoleMeshes;
  readonly #ground: Ground;
  readonly #view: View;
  #mood: Mood;
  #time = 0;
  #since = Infinity;

  constructor(view: View) {
    this.#view = view;
    this.#meshes = new HoleMeshes(view.worn, view.still);
    this.#ground = new Ground(GROUND_SIZE, GROUND_SIZE, { surface: view.surface, areas: [], paths: [] });
    this.#mood = new Mood(view.still);
    // A trail has something behind it from the start.
    for (let time = view.worn.trail ? -1.5 : 0; time < (view.time ?? 0); time += STEP) this.advance(STEP, time < 0);
  }

  get objects() {
    return [...this.#ground.meshes, this.#meshes.group];
  }

  advance(seconds: number, waits = false): void {
    const { mood, radius, worn } = this.#view;
    if (!waits) {
      this.#since += seconds;
      if (mood !== 'idle' && this.#since > Math.min(lengthOf(mood), LONG) + AGAIN) {
        this.#mood = new Mood(this.#view.still);
        this.#mood.feel(mood);
        this.#since = 0;
      }
    }
    this.#time += seconds;
    const x = worn.trail ? crossing(this.#time) * radius : 0;
    this.#meshes.draw({ x, z: 0, radius }, Infinity, seconds, this.#mood.advance(waits ? 0 : seconds));
    this.#ground.openAt(x, 0, radius);
  }

  dispose(): void {
    this.#meshes.dispose();
    this.#ground.dispose();
  }
}

function Stage({ view, onDrawn }: { view: View; onDrawn: () => void }) {
  const show = useMemo(() => new Show(view), [view]);
  useEffect(() => () => show.dispose(), [show]);
  const drawn = useRef<Show | null>(null);
  useFrame(({ camera: anyCamera, size }, seconds) => {
    const camera = anyCamera as PerspectiveCamera;
    const distance = cameraDistance(view.radius, size.width / size.height) * 0.45;
    camera.position.set(...cameraOffset(distance));
    camera.near = distance / 20;
    camera.far = distance * 12;
    camera.updateProjectionMatrix();
    camera.lookAt(0, 0, 0);
    if (view.time === null) show.advance(Math.min(seconds, 0.1));
    if (drawn.current !== show) onDrawn();
    drawn.current = show;
  });
  return show.objects.map((object) => <primitive key={object.uuid} object={object} />);
}

/** Shows Nosh in every mood, on any ground and with any Cosmetics, to review it. Open it with ?nosh. */
export function NoshViewer() {
  const [view, setView] = useState(() => readView(new URLSearchParams(window.location.search)));
  const [ready, setReady] = useState(false);
  const change = (changes: Partial<View>) => setView((current) => ({ ...current, time: null, ...changes }));
  return (
    <main className="models">
      <div className="models-scene">
        <Canvas {...DAYLIGHT_CANVAS} dpr={[1, 2]} camera={{ fov: FIELD_OF_VIEW }}>
          <color attach="background" args={[DAYLIGHT.sky]} />
          <Daylight cover={() => ({ x: 0, z: 0, reach: view.radius * 3 })} />
          <Stage view={view} onDrawn={() => setReady(true)} />
        </Canvas>
      </div>
      <form className="models-panel">
        <h1>{words.title}</h1>
        <Choice label={words.mood} value={view.mood} options={MOODS} onChange={(mood) => change({ mood })} />
        <Choice label={words.surface} value={view.surface} options={SURFACES} onChange={(surface) => change({ surface })} />
        <label>
          {words.radius}
          <input type="range" min={0.3} max={12} step={0.1} value={view.radius} onChange={({ target }) => change({ radius: target.valueAsNumber })} />
        </label>
        {(['skin', 'trail', 'rim'] as const).map((slot) => (
          <Choice
            key={slot}
            label={words.slots[slot]}
            value={view.worn[slot] ?? 'none'}
            options={['none', ...COSMETICS.filter((each) => each.slot === slot).map(({ id }) => id)]}
            onChange={(id) => change({ worn: { ...view.worn, [slot]: id === 'none' ? null : id } })}
          />
        ))}
        <label>
          {words.still}
          <input type="checkbox" checked={view.still} onChange={({ target }) => change({ still: target.checked })} />
        </label>
        <p role="status" data-ready={ready}>
          {ready ? words.ready : text.loading}
        </p>
        <a href="/">{text.models.back}</a>
      </form>
    </main>
  );
}
