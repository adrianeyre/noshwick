import { useState } from 'react';
import { Missing } from '../my-levels/Missing.tsx';
import { getMyLevels } from '../my-levels/store.ts';
import { Maker } from './Maker.tsx';

/** Opens one of the player's Levels in the Level maker. */
export function EditMyLevel({ id }: { id: string }) {
  // From here on the Level maker has the latest version of it.
  const [entry] = useState(() => getMyLevels().find(id));
  return entry ? <Maker entry={entry} /> : <Missing />;
}
