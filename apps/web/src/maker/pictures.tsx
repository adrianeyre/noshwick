import { CATALOGUE, POWER_UP_TYPES } from '@noshwick/levels/player';
import { useEffect, useMemo, useState } from 'react';
import { getPicture, takePictures } from '../album/pictures.ts';
import { BOMB_PATH, POWER_UP_COLOURS, POWER_UP_PATHS } from '../play/icons.ts';
import { KindIcon } from '../play/KindIcon.tsx';
import type { Choice } from './arrange.ts';

/** Stones in two courses. */
const WALL_PATH = 'M2 6h9v5H2zM13 6h9v5h-9zM2 13h5v5H2zM9 13h7v5H9zM18 13h4v5h-4z';
export const EXTRAS: readonly Choice[] = [{ type: 'wall' }, { type: 'bomb' }, ...POWER_UP_TYPES.map((powerUp): Choice => ({ type: 'power-up', powerUp }))];

/** Has pictures of some kinds taken, which arrive one after another. Their models stay on the device, so that the Level can then be played offline. */
export function usePictures(kinds: readonly string[]): void {
  const [, show] = useState(0);
  const wanted = useMemo(() => kinds.join(), [kinds]);
  useEffect(() => {
    const closing = new AbortController();
    void takePictures(wanted.split(',').filter(Boolean), closing.signal, () => show((count) => count + 1));
    return () => closing.abort();
  }, [wanted]);
}

/** A small picture of something that can be placed. */
export function ChoicePicture({ choice }: { choice: Choice }) {
  if (choice.type === 'object') {
    const { kind } = choice;
    const picture = getPicture(kind);
    return <KindIcon look={{ kind, ...CATALOGUE.kinds[kind]!, colour: '#b9b0a6', isTarget: false, ...(picture && { picture }) }} />;
  }
  const [path, colour] = choice.type === 'power-up' ? [POWER_UP_PATHS[choice.powerUp], POWER_UP_COLOURS[choice.powerUp]] : choice.type === 'bomb' ? [BOMB_PATH, '#2b2736'] : [WALL_PATH, '#857c72'];
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} fill={colour} />
    </svg>
  );
}
