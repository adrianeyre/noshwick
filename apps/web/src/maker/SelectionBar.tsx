import { GRID, WALL_LENGTH } from '@noshwick/levels/player';
import type { LevelDraft } from '@noshwick/simulation';
import { type ItemRef, readItem } from '../drafts/draft.ts';
import { text } from '../text.ts';
import { canTurn, isFull, moveTo, resizeWall, turnItem } from './arrange.ts';
import { describeItem } from './describe.ts';
import type { Maker } from './useMaker.ts';

const words = text.maker;
export const WAYS = { left: [-GRID, 0], up: [0, -GRID], down: [0, GRID], right: [GRID, 0] } as const;
const ARROWS = { left: 'M15 5l-7 7 7 7', up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7', right: 'M9 5l7 7-7 7' } as const;

interface SelectionBarProps {
  readonly draft: LevelDraft;
  readonly selected: ItemRef;
  readonly change: Maker['change'];
  readonly onCopy: () => void;
  readonly onDelete: () => void;
  readonly onDeselect: () => void;
}

/** What can be done with whatever is selected, without dragging. */
export function SelectionBar({ draft, selected, change, onCopy, onDelete, onDeselect }: SelectionBarProps) {
  const item = readItem(draft, selected);
  if (!item) return null;
  const length = 'length' in item ? Number(item['length']) : null;
  return (
    <section className="selection" aria-label={words.selected}>
      <p>
        <strong>{describeItem(draft, selected)}</strong>
        {length !== null && <span>{words.metres(length)}</span>}
      </p>
      <div className="acts">
        {canTurn(selected, item) && (
          <button type="button" onClick={() => change((current) => turnItem(current, selected))}>
            {words.turn}
          </button>
        )}
        <button type="button" aria-disabled={isFull(draft)} onClick={onCopy}>
          {words.copy}
        </button>
        <button type="button" onClick={onDelete}>
          {words.delete}
        </button>
        {length !== null && (
          <span className="lengths">
            <button type="button" className="quiet" aria-disabled={length <= WALL_LENGTH.least} onClick={() => change((current) => resizeWall(current, selected, -1))}>
              {words.shorter}
            </button>
            <button type="button" className="quiet" aria-disabled={length >= WALL_LENGTH.most} onClick={() => change((current) => resizeWall(current, selected, 1))}>
              {words.longer}
            </button>
          </span>
        )}
        <span className="ways">
          {(Object.keys(WAYS) as (keyof typeof WAYS)[]).map((way) => (
            <button
              key={way}
              type="button"
              className="round quiet"
              aria-label={words.move[way]}
              onClick={() =>
                change((current) => {
                  const { x, z } = readItem(current, selected)!;
                  return moveTo(current, selected, { x: x + WAYS[way][0], z: z + WAYS[way][1] });
                })
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ARROWS[way]} />
              </svg>
            </button>
          ))}
        </span>
        <button type="button" className="quiet" onClick={onDeselect}>
          {words.deselect}
        </button>
      </div>
    </section>
  );
}
