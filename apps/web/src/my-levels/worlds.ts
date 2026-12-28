import { PLAYER_WORLDS } from '@noshwick/levels/player';
import type { Save } from '../progress/save.ts';
import { folderOf } from './play.ts';

/** The Worlds in which a player can make Levels: those with a Level that they have cleared, in the order of the Map. */
export function findOpenWorlds({ levels }: Pick<Save, 'levels'>, everything: boolean): readonly string[] {
  const cleared = new Set(Object.keys(levels).map((id) => id.split('/')[0]));
  return PLAYER_WORLDS.filter((world) => everything || cleared.has(folderOf(world)));
}
