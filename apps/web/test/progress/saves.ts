import { DEFAULT_LOOK } from '../../src/avatar/appearance.ts';
import type { Played } from '../../src/progress/achievements.ts';
import { NEW_SAVE, type Save } from '../../src/progress/save.ts';

export const PLAYED: Save = {
  version: 4,
  levels: { 'city/1': { stars: 2, score: 1200 }, 'city/2': { stars: 1, score: 300 } },
  coins: 45,
  album: ['taxi', 'bench'],
  achievements: ['first-bite'],
  cosmetics: { owned: ['crumbs'], worn: { skin: null, trail: 'crumbs', rim: null } },
  avatar: { look: { ...DEFAULT_LOOK, hair: 'locs', skin: 'umber', outfit: 'viking', colours: 'moss', headwear: false }, bought: ['viking'] },
  days: ['2026-12-23', '2026-12-24'],
  endless: { city: { score: 5200, wave: 4 } },
  daily: { '2026-12-23': 900 },
};

/** A play that clears the City's first Level with 1 Star and nothing else to say about it. */
export function play(changes: Partial<Played> = {}): Played {
  return {
    level: 'city/1', result: 'cleared', kinds: [], swallowed: 40, longestCombo: 1, powerUps: [], burns: 0, isSorting: false, mistakes: 0, found: 0,
    stars: 1, score: 500, timeLeft: 10, wave: 1, afterFailure: false,
    ...changes,
  };
}

/** A save in which some Levels have been cleared. */
export function clears(ids: readonly string[], stars: 1 | 2 | 3 = 1): Save {
  return { ...NEW_SAVE, levels: Object.fromEntries(ids.map((id) => [id, { stars, score: 100 }])) };
}
