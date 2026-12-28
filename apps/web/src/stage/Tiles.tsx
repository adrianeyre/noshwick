import type { CSSProperties } from 'react';
import { WORLD_PICTURES } from '../identity/pictures.ts';
import { text } from '../text.ts';
import { Toggle } from './kit/controls/Toggle.tsx';
import { Kbd } from './kit/parts/Kbd.tsx';
import { beat, Picture } from './Picture.tsx';
import { pictureOfObject } from './pictures.ts';
import { Hole, Star, Thing, Tick } from './Pieces.tsx';
import { AWARDS, SCENES } from './worlds.ts';

const words = text.stage;
/** Between a picture and the one after it, so that they don't all move at once. */
const STEP = 110;
const later = (index: number) => ({ '--delay': `${index * STEP}ms` }) as CSSProperties;

/** Four holes, each larger than the last, with what fits into them. */
export function GrowStage() {
  return (
    <Picture height={264} className="st-ground" story={() => beat()}>
      {({ on }, width) => {
        const isNarrow = width < 460;
        const ladder = isNarrow
          ? ([['parcel', 0.12, 22, 38], ['taxi', 0.4, 42, 72], ['barn', 0.79, 76, 132]] as const)
          : ([['parcel', 0.07, 24, 42], ['taxi', 0.24, 46, 80], ['barn', 0.51, 80, 140], ['aeroplane', 0.88, 120, 214]] as const);
        return ladder.map(([kind, across, r, size], index) => {
          const [x, y] = [width * across, 232 - r * 0.72];
          return (
            <div key={kind}>
              <Hole x={x} y={y} r={r} />
              <Thing kind={kind} x={x} y={y} r={r} width={size} height={size} sunk={on ? 0.3 : 0} delay={index * STEP} />
            </div>
          );
        });
      }}
    </Picture>
  );
}

/** Many Worlds, more than there is room for. */
export function WorldsStage() {
  const pictures = Object.entries(WORLD_PICTURES);
  return (
    <Picture height={264} className="st-worlds" story={() => beat(350 + STEP)}>
      {({ on }) => (
        <div className="st-wall" data-on={on || undefined}>
          {pictures.map(([world, url], index) => (
            <img key={world} src={url} alt="" style={later((index % 3) + Math.floor(index / 3))} />
          ))}
        </div>
      )}
    </Picture>
  );
}

/** Relaxed Mode takes the timer away. */
export function PlayStage() {
  return (
    <Picture height={264} className="st-ground" story={() => beat(350 + STEP * 2)}>
      {({ on }) => (
        <div className="st-play" data-on={on || undefined}>
          <div className="st-panel">
            <span className="st-clock">
              <span>{words.time}</span>
              <span>{text.play.relaxed}</span>
            </span>
            <div>
              <span>{text.settings.relaxed}</span>
              <Toggle on={on} />
            </div>
            <div>
              <span>{text.settings.leftHanded}</span>
              <Toggle on={false} />
            </div>
          </div>
          <Kbd keys={[...words.keys]} className="st-keys" />
        </div>
      )}
    </Picture>
  );
}

/** What other games have, on its way into the hole. */
export function FreeStage() {
  return (
    <Picture height={264} story={() => beat(350 + STEP * 3)}>
      {({ on }, width) => (
        <div className="st-free" data-on={on || undefined} style={{ '--middle': `${width / 2}px` } as CSSProperties}>
          <Hole x={width / 2} y={228} r={84} />
          <span className="st-gulp">
            {words.nones.map((none, index) => (
              <b key={none} style={later(index * 2)}>
                {none}
              </b>
            ))}
          </span>
          <strong>{words.none}</strong>
        </div>
      )}
    </Picture>
  );
}

/** Something new goes into its place in the Album. */
export function AlbumStage() {
  const { small, middle, large } = SCENES['farmyard']!;
  return (
    <Picture height={156} className="st-ground" story={() => beat()}>
      {({ on }) => (
        <div className="st-slots" data-on={on || undefined}>
          {[small, middle, large, 'wheelbarrow'].map((kind, index) => (
            <span key={kind} data-new={index === 2 || undefined} data-found={index < 2 || undefined}>
              <img src={pictureOfObject(kind)} alt="" />
              <b>{text.object(kind)}</b>
            </span>
          ))}
        </div>
      )}
    </Picture>
  );
}

export function AwardsStage() {
  return (
    <Picture height={156} className="st-gold" story={() => beat()}>
      {({ on }) => (
        <div className="st-awards" data-on={on || undefined}>
          {[AWARDS[0], AWARDS[1], AWARDS[2]].map((kind, index) => (
            <img key={kind} src={pictureOfObject(kind)} alt="" style={later(index)} />
          ))}
        </div>
      )}
    </Picture>
  );
}

/** One Wave goes down, and the next has more time. */
export function EndlessStage({ height = 156 }: { height?: number }) {
  const { small, middle } = SCENES['supermarket']!;
  return (
    <Picture height={height} className="st-ground" story={() => beat()}>
      {({ on }, width) => {
        const y = height * 0.66;
        const r = height * 0.32;
        return (
          <div className="st-endless" data-on={on || undefined}>
            <Hole x={width * 0.3} y={y} r={r} />
            <Thing kind={small} x={width * 0.3} y={y} r={r} width={r * 1.5} height={r * 1.6} sunk={on ? 1 : 0} />
            <Thing kind={middle} x={width * 0.76} y={y} r={r} width={r * 2} height={r * 1.9} sunk={0} />
            <span className="st-wave">{text.endless.wave(on ? 3 : 2)}</span>
            <span className="st-added">{words.timeAdded}</span>
          </div>
        );
      }}
    </Picture>
  );
}

/** Things that land on a floor one after another, as in the Level maker. */
export function MakerStage({ height = 156 }: { height?: number }) {
  return (
    <Picture height={height} className="st-ground" story={() => beat()}>
      {({ on }, width) => {
        const y = height * 0.62;
        const size = height * 0.62;
        return (['parcel', 'taxi', 'bakery'] as const).map((kind, index) => (
          <Thing key={kind} kind={kind} x={width * (0.2 + index * 0.3)} y={on ? y : y - height * 0.16} r={size / 2} width={size} height={size} sunk={0} delay={index * STEP} />
        ));
      }}
    </Picture>
  );
}

/** Today's World. */
export function DailyStage({ world }: { world: string }) {
  const { large, small } = SCENES[world] ?? SCENES['city']!;
  return (
    <Picture height={132} className="st-daily" story={() => beat()}>
      {({ on }) => (
        <div data-on={on || undefined}>
          <img className="st-back" src={WORLD_PICTURES[world]} alt="" />
          <img className="st-front" src={pictureOfObject(large)} alt="" />
          <img className="st-side" src={pictureOfObject(small)} alt="" />
        </div>
      )}
    </Picture>
  );
}

/** Courses are cleared one after another. */
export function CoursesStage() {
  return (
    <Picture height={156} className="st-ground" story={() => beat()}>
      {({ on }, width) => (
        <div className="st-courses" data-on={on || undefined}>
          {/* One of which hardly anything would be in the picture is left out. */}
          {[1, 2, 3, 4, 5].filter((course) => width - 24 - (course - 1) * 100 > 40).map((course) => {
            const isCleared = course < 3 || (course === 3 && on);
            return (
              <span key={course} data-state={isCleared ? 'cleared' : course === 3 || (course === 4 && on) ? 'next' : 'shut'}>
                <b>{course}</b>
                <span>
                  <Star isEarned={false} />
                  <Tick />
                </span>
              </span>
            );
          })}
        </div>
      )}
    </Picture>
  );
}
