import { swallowable } from 'virtual:worlds';
import { CAMPAIGN } from './campaign.ts';

export interface AlbumWorld {
  readonly id: string;
  /** Every kind of object in its Levels that can be swallowed. */
  readonly kinds: readonly string[];
}

/** The pages of the Album: every World that has Levels, in the order of the Map. They are made from the Level files. */
export const ALBUM: readonly AlbumWorld[] = CAMPAIGN.map(({ id }) => ({ id, kinds: swallowable[id] ?? [] }));

/** Every kind in the Album. Some are in more than one World. */
export const ALBUM_KINDS: ReadonlySet<string> = new Set(ALBUM.flatMap(({ kinds }) => kinds));

export function countFound(album: readonly string[], kinds: Iterable<string> = ALBUM_KINDS): number {
  const found = new Set(album);
  return [...kinds].filter((kind) => found.has(kind)).length;
}
