import type { Page } from '@playwright/test';

export const EMPTY = {
  version: 4,
  levels: {} as Record<string, { stars: number; score: number }>,
  coins: 0,
  album: [] as string[],
  achievements: [] as string[],
  cosmetics: { owned: [] as string[], worn: { skin: null, trail: null, rim: null } as Record<string, string | null> },
  avatar: {
    look: {
      shape: 'average', face: 'average', skin: 'sand', eyes: 'blue', hair: 'swept', hairColour: 'dark brown', beard: 'none', glasses: 'none', glassesColour: 'charcoal',
      hearing: 'none', ears: 'both', hearingColour: 'beige', outfit: 'wizard' as string | null, colours: 'sky', headwear: true, held: 'none',
    },
    bought: [] as string[],
  },
  days: [] as string[],
  endless: {} as Record<string, { score: number; wave: number }>,
  daily: {} as Record<string, number>,
};

/** The numbers of the Levels that were designed by hand. */
const NUMBERS = [1, 2, 5, 8, 10] as const;

/** Clears of the first designed Levels of a World, with 1 Star each. */
export function clears(world: string, count: number): typeof EMPTY.levels {
  return Object.fromEntries(NUMBERS.slice(0, count).map((number) => [`${world}/${number}`, { stars: 1, score: 100 }]));
}

/** Puts something where the save is kept, and opens the page again so that it is read. `site` is for one that isn't the usual. */
export async function store(page: Page, save: unknown, site = ''): Promise<void> {
  await page.goto(`${site}/#settings`);
  await page.getByRole('button', { name: 'Export progress' }).waitFor();
  await page.evaluate(
    (value) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('noshwick', 1);
        request.addEventListener('error', () => reject(request.error));
        request.addEventListener('success', () => {
          const transaction = request.result.transaction('saves', 'readwrite');
          transaction.objectStore('saves').put(value, 'progress');
          transaction.addEventListener('complete', () => {
            request.result.close();
            resolve();
          });
        });
      }),
    save,
  );
  await page.reload();
}

/** Everything that is kept, by its name. */
export function readStored(page: Page): Promise<Record<string, unknown>> {
  return page.evaluate(
    () =>
      new Promise<Record<string, unknown>>((resolve, reject) => {
        const request = indexedDB.open('noshwick', 1);
        request.addEventListener('error', () => reject(request.error));
        request.addEventListener('success', () => {
          const kept: Record<string, unknown> = {};
          const transaction = request.result.transaction('saves', 'readonly');
          const cursor = transaction.objectStore('saves').openCursor();
          cursor.addEventListener('success', () => {
            if (!cursor.result) return;
            kept[String(cursor.result.key)] = cursor.result.value;
            cursor.result.continue();
          });
          transaction.addEventListener('complete', () => {
            request.result.close();
            resolve(kept);
          });
        });
      }),
  );
}
