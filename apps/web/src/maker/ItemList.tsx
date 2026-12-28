import type { LevelDraft } from '@noshwick/simulation';
import { type KeyboardEvent, useMemo, useRef } from 'react';
import { isSameItem, type ItemRef, listItems, readItem } from '../drafts/draft.ts';
import { text } from '../text.ts';
import { choiceOf, describeItem } from './describe.ts';
import { ChoicePicture } from './pictures.tsx';

const words = text.maker;

/** Everything in the Level, for whoever can't see or touch the floor. The arrow keys go through it, so that Tab passes it in one step. */
export function ItemList({ draft, selected, onSelect }: { draft: LevelDraft; selected: ItemRef | undefined; onSelect: (ref: ItemRef) => void }) {
  const items = useMemo(() => listItems(draft), [draft]);
  const list = useRef<HTMLUListElement>(null);
  const current = Math.max(0, items.findIndex((ref) => selected && isSameItem(ref, selected)));

  const go = (event: KeyboardEvent) => {
    const buttons = [...list.current!.querySelectorAll('button')];
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, to))]?.focus();
  };

  if (items.length === 0) return <p>{words.listEmpty}</p>;
  return (
    <>
      <p>{words.listAbout}</p>
      {/* The keys are for its buttons. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <ul ref={list} className="items" aria-label={words.list} onKeyDown={go}>
        {items.map((ref, index) => (
          <li key={`${ref.list} ${ref.index}`}>
            <button type="button" className="quiet" aria-pressed={selected !== undefined && isSameItem(ref, selected)} tabIndex={index === current ? 0 : -1} onClick={() => onSelect(ref)}>
              <ChoicePicture choice={choiceOf(ref, readItem(draft, ref)!)} />
              {describeItem(draft, ref)}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
