import { type CSSProperties, useState } from 'react';
import { useStillness } from '../stillness.ts';
import { text } from '../text.ts';
import type { Script } from './kit/act.ts';
import { Phone } from './kit/phone.tsx';
import { Picture } from './Picture.tsx';
import { pictureOfObject } from './pictures.ts';
import { Hole, Star, Thing, Tick } from './Pieces.tsx';
import type { Scene } from './worlds.ts';

const words = text.stage;

interface Story {
  /** The middle of the hole. */
  readonly x: number;
  readonly y: number;
  readonly eaten: number;
  readonly isCleared: boolean;
}

interface Place {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Where everything is, in the pixels of the place that it is drawn in. */
interface Layout {
  readonly start: { readonly x: number; readonly y: number };
  readonly places: readonly [Place, Place, Place];
  /** Half the width of the mouth, before each object and after the last. */
  readonly sizes: readonly [number, number, number, number];
}

const PHONE: Layout = {
  start: { x: 104, y: 580 },
  places: [
    { x: 292, y: 566, width: 74, height: 78 },
    { x: 112, y: 440, width: 128, height: 128 },
    { x: 220, y: 364, width: 198, height: 206 },
  ],
  sizes: [46, 74, 110, 124],
};
const rowOf = (width: number): Layout => ({
  start: { x: 44, y: 104 },
  places: [
    { x: width * 0.27, y: 106, width: 34, height: 36 },
    { x: width * 0.46, y: 104, width: 56, height: 56 },
    { x: width * 0.72, y: 98, width: 92, height: 94 },
  ],
  sizes: [22, 32, 50, 56],
});

const startOf = ({ start }: Layout): Story => ({ ...start, eaten: 0, isCleared: false });
const endOf = ({ places }: Layout): Story => ({ x: places[2].x, y: places[2].y, eaten: 3, isCleared: true });
/** Between two bites, with one object gone and the next to go. */
const stillOf = ({ start, places }: Layout): Story => ({ x: (start.x + places[1].x) / 2 + 40, y: start.y + (places[1].y - start.y) * 0.2, eaten: 1, isCleared: false });

const DEVICE = 236;
const DEVICE_TOP = 26;
/** Pixels of the picture for each pixel of the phone's screen, and the frame around that screen. */
const SCALE = DEVICE / 428;
const FRAME = 13;
const FINGER = 96;
const deviceLeft = (width: number) => width * 0.74 - DEVICE / 2;
/** From this width there is room for something on both sides of the phone. */
const ROOMY = 900;

type Point = { readonly x: number; readonly y: number };

/** The finger drags the hole to each object in turn, and the hole grows with every bite. */
function tell(layout: Layout, toPicture: (at: Point) => Point, toPlace: (at: Point) => Point, onEnd: () => void): Script<Story> {
  return async (act) => {
    await act.wait(700);
    for (const [index, { x, y }] of layout.places.entries()) {
      act.mark(`bite-${index + 1}`);
      // oxlint-disable no-await-in-loop -- one bite comes after another
      await act.drag(toPicture({ x, y }), (at) => act.put(toPlace(at)), { duration: 800 });
      await act.set({ x, y, eaten: index + 1 });
      await act.wait(620);
      // oxlint-enable no-await-in-loop
    }
    act.mark('cleared');
    await act.set({ isCleared: true });
    await act.wait(1200);
    onEnd();
  };
}

function Field({ scene: { small, middle, large }, layout: { places, sizes }, story: { x, y, eaten } }: { scene: Scene; layout: Layout; story: Story }) {
  return (
    <>
      <Hole x={x} y={y} r={sizes[eaten]!} />
      {/* The one that is furthest away comes first, so that the nearer ones stand in front of it. */}
      {([[large, 2], [middle, 1], [small, 0]] as const).map(([kind, order]) => (
        <Thing key={kind} kind={kind} {...places[order]} r={sizes[order]} sunk={eaten > order ? 1 : 0} />
      ))}
    </>
  );
}

function Cleared({ isShown }: { isShown: boolean }) {
  return (
    <div className="st-cleared" data-on={isShown || undefined}>
      <span>{text.results.cleared}</span>
      <div>
        {[1, 2, 3].map((star) => (
          <Star key={star} isEarned />
        ))}
      </div>
    </div>
  );
}

const groundOf = ({ ground: [light, dark] }: Scene) => ({ '--light': light, '--dark': dark }) as CSSProperties;

/** The game in somebody's hand, with the largest things of its World around it. */
function Device({ scene, story, width, height }: { scene: Scene; story: Story; width: number; height: number }) {
  const { small, middle, large } = scene;
  const left = deviceLeft(width);
  return (
    <div className="st-hill" style={groundOf(scene)}>
      <i />
      {width > ROOMY && <img className="st-prop" src={pictureOfObject(large)} alt="" style={{ width: 270, height: 280, left: left - 206, top: height - 316 }} />}
      {width > ROOMY && <img className="st-prop" src={pictureOfObject(middle)} alt="" style={{ width: 176, height: 176, left: left + DEVICE - 26, top: height - 250 }} />}
      <Phone width={DEVICE} style={{ position: 'absolute', left, top: DEVICE_TOP }}>
        <div className="st-screen">
          <Field scene={scene} layout={PHONE} story={story} />
          <div className="st-hud">
            <span className="st-pause" />
            <span className="st-time">{words.time}</span>
            <span className="st-targets">
              {[small, middle, large].map((kind, index) => (
                <span key={kind} data-done={story.eaten > index || undefined}>
                  <img src={pictureOfObject(kind)} alt="" />
                  <Tick />
                </span>
              ))}
            </span>
          </div>
          <Cleared isShown={story.isCleared} />
        </div>
      </Phone>
      <img className="st-prop" src={pictureOfObject(small)} alt="" style={{ width: 104, height: 104, left: left - 66, top: height - 122 }} />
    </div>
  );
}

/** What the game is, told once by playing it. The player can stop it, or see it again. */
export function HeroStage({ scene, isWide }: { scene: Scene; isWide: boolean }) {
  const still = useStillness();
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'playing' | 'stopped' | 'over'>('playing');
  const isPlaying = phase === 'playing';
  const height = isWide ? 400 : 148;
  const tellFor = (width: number) => {
    const layout = isWide ? PHONE : rowOf(width);
    const left = deviceLeft(width);
    const toPicture = ({ x, y }: Point) => (isWide ? { x: left + (FRAME + x) * SCALE, y: DEVICE_TOP + (FRAME + y + FINGER) * SCALE } : { x, y: y + 32 });
    const toPlace = ({ x, y }: Point) => (isWide ? { x: (x - left) / SCALE - FRAME, y: (y - DEVICE_TOP) / SCALE - FRAME - FINGER } : { x, y: y - 32 });
    return {
      initial: startOf(layout),
      poster: phase === 'over' ? endOf(layout) : stillOf(layout),
      ...(isPlaying && { script: tell(layout, toPicture, toPlace, () => setPhase('over')), cursor: { at: toPicture(layout.start), style: 'touch' as const } }),
    };
  };
  return (
    <div className="hero-stage">
      <Picture key={`${round} ${phase} ${isWide} ${scene.large}`} height={height} story={tellFor}>
        {(story, width) =>
          isWide ? (
            <Device scene={scene} story={story} width={width} height={height} />
          ) : (
            <div className="st-row" style={groundOf(scene)}>
              <Field scene={scene} layout={rowOf(width)} story={story} />
              <Cleared isShown={story.isCleared} />
            </div>
          )
        }
      </Picture>
      {!still && (
        <button
          type="button"
          className="quiet round replay"
          aria-label={isPlaying ? words.stop : words.again}
          onClick={() => {
            setPhase(isPlaying ? 'stopped' : 'playing');
            setRound(round + 1);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={isPlaying ? 'M9 6v12M15 6v12' : 'M18.5 12a6.5 6.5 0 1 1-2-4.7M17 3.5v4h-4'} />
          </svg>
        </button>
      )}
    </div>
  );
}
