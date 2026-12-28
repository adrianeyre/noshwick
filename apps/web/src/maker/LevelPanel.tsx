import { chooseTitle, FIRST_WORDS, FLOOR_SIZES, FLOORS, MOST_TARGETS, SECOND_WORDS, TIME, type Title } from '@noshwick/levels/player';
import { useRef } from 'react';
import { text } from '../text.ts';
import { changeWorld, resizeFloor } from './arrange.ts';
import { ChoicePicture } from './pictures.tsx';
import type { Maker } from './useMaker.ts';

const words = text.maker;
/** Seconds between two time limits. */
const STEP = 5;

function Words({ name, list, value, onChange }: { name: string; list: readonly string[]; value: number; onChange: (value: number) => void }) {
  const sorted = [...list.keys()].toSorted((a, b) => list[a]!.localeCompare(list[b]!, 'en'));
  return (
    <label className="setting">
      {name}
      <select value={value} onChange={({ target }) => onChange(Number(target.value))}>
        {sorted.map((index) => (
          <option key={index} value={index}>
            {list[index]}
          </option>
        ))}
      </select>
    </label>
  );
}

/** What belongs to the Level as a whole: its Targets, time, World, floor and title. */
export function LevelPanel({ maker: { draft, title, change, settle, retitle }, worlds }: { maker: Maker; worlds: readonly string[] }) {
  const { targets, objects, timeLimit, world, layout } = draft;
  const kinds = Object.keys(objects);
  const sliding = useRef(0);
  const retitled = (place: 0 | 1) => (value: number) => retitle(title.with(place, value) as unknown as Title);
  return (
    <>
      <fieldset className="choices" id="targets" tabIndex={-1}>
        <legend>{words.targets}</legend>
        <p>{kinds.length === 0 ? words.targetsNone : words.targetsAbout(MOST_TARGETS)}</p>
        {kinds.map((kind) => {
          const isTarget = targets.includes(kind);
          return (
            <label key={kind} className="choice">
              <input
                type="checkbox"
                checked={isTarget}
                disabled={!isTarget && targets.length >= MOST_TARGETS}
                onChange={() => change((current) => ({ ...current, targets: isTarget ? current.targets.filter((each) => each !== kind) : [...current.targets, kind] }))}
              />
              <ChoicePicture choice={{ type: 'object', kind }} />
              {text.object(kind)}
            </label>
          );
        })}
      </fieldset>
      <div className="slider">
        <label htmlFor="time">{words.time}</label>
        <span aria-hidden>{words.seconds(timeLimit)}</span>
        <input
          id="time"
          type="range"
          min={TIME.least}
          max={TIME.most}
          step={STEP}
          value={timeLimit}
          aria-valuetext={words.seconds(timeLimit)}
          onPointerDown={() => (sliding.current += 1)}
          onPointerUp={settle}
          onKeyUp={settle}
          onBlur={settle}
          onChange={({ target }) => change((current) => ({ ...current, timeLimit: Number(target.value) }), `time ${sliding.current}`)}
        />
      </div>
      <label className="setting">
        {words.world}
        <select value={world} onChange={({ target }) => change((current) => changeWorld(current, target.value))}>
          {/* The one that it is in stays, even if everything has been locked again. */}
          {(worlds.includes(world) ? worlds : [world, ...worlds]).map((each) => (
            <option key={each} value={each}>
              {text.levels.group(each)}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="choices">
        <legend>{words.size}</legend>
        {FLOOR_SIZES.map((size) => (
          <label key={size} className="choice">
            <input type="radio" name="size" checked={layout.width === FLOORS[size]} onChange={() => change((current) => resizeFloor(current, size))} />
            {words.sizes[size]}
          </label>
        ))}
      </fieldset>
      <fieldset className="group">
        <legend>{words.levelTitle}</legend>
        <p>{words.titleAbout}</p>
        <Words name={words.first} list={FIRST_WORDS} value={title[0]} onChange={retitled(0)} />
        <Words name={words.second} list={SECOND_WORDS} value={title[1]} onChange={retitled(1)} />
        <button type="button" className="quiet" onClick={() => retitle(chooseTitle())}>
          {words.another}
        </button>
      </fieldset>
    </>
  );
}
