import type { LevelDraft } from '@noshwick/simulation';
import { useState } from 'react';
import type { Definition } from '../drafts/draft.ts';
import { KindIcon } from '../play/KindIcon.tsx';
import { chooseLooks } from '../play/looks.ts';
import { ALL_MODELS, type Kinds, MODEL_SHAPES, WORLDS } from './library.ts';
import { text } from './text.ts';

const words = text.palette;
const LEVEL = 'this level';
const ALL = 'every model';

/** What the next click on the ground adds. */
export interface Placing {
  readonly list: 'placements' | 'scenery';
  readonly kind: string;
  readonly definition: Definition;
}

function kindsFrom(source: string, draft: LevelDraft): Kinds {
  if (source === LEVEL) return new Map(Object.entries(draft.objects));
  return source === ALL ? ALL_MODELS : (WORLDS.get(source) ?? new Map());
}

/** The kinds of object to choose from, by World. */
export function Palette({ draft, placing, onChoose }: { draft: LevelDraft; placing: Placing | null; onChoose: (placing: Placing | null) => void }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [list, setList] = useState<Placing['list']>('placements');
  // Follows the Level's own World until the designer chooses another.
  const source = chosen ?? (WORLDS.has(draft.world) ? draft.world : LEVEL);
  const kinds = kindsFrom(source, draft);
  const looks = chooseLooks({ objects: Object.fromEntries(kinds), targets: [] });

  const changeList = (next: Placing['list']) => {
    setList(next);
    onChoose(null);
  };

  return (
    <section className="palette" aria-label={words.heading}>
      <h2>{words.heading}</h2>
      <label>
        {words.from}
        <select value={source} onChange={({ target }) => setChosen(target.value)}>
          <option value={LEVEL}>{words.level}</option>
          {[...WORLDS.keys()].map((world) => (
            <option key={world} value={world}>
              {text.name(world)}
            </option>
          ))}
          <option value={ALL}>{words.all}</option>
        </select>
      </label>
      <label>
        {words.as}
        <select value={list} onChange={({ target }) => changeList(target.value as Placing['list'])}>
          <option value="placements">{words.lists.placements}</option>
          <option value="scenery">{words.lists.scenery}</option>
        </select>
      </label>
      {looks.length === 0 && <p className="help">{words.empty}</p>}
      <ul>
        {looks.map((look) => {
          const { kind } = look;
          const isChosen = placing?.kind === kind && placing.list === list;
          const cannot = list === 'scenery' && !MODEL_SHAPES.has(kind);
          return (
            <li key={kind}>
              <button
                type="button"
                className="kind"
                aria-pressed={isChosen}
                disabled={cannot}
                title={cannot ? words.noModel : undefined}
                onClick={() => onChoose(isChosen ? null : { list, kind, definition: kinds.get(kind)! })}
              >
                <KindIcon look={look} />
                {text.name(kind)}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
