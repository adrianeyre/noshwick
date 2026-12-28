import type { Browser } from '@playwright/test';
import { photograph, type Picture } from './pictures.ts';

export const TALL = { width: 520, height: 700 };

export type View = Record<string, string | number>;

/** Photographs the Avatar viewer. Only a few at once, because each picture has a whole browser page and graphics context. */
export async function take(browser: Browser, views: readonly (readonly [label: string, view: View, size?: typeof TALL])[]): Promise<Picture[]> {
  const pictures: Picture[] = [];
  for (let start = 0; start < views.length; start += 4) {
    // oxlint-disable-next-line no-await-in-loop
    pictures.push(...(await Promise.all(views.slice(start, start + 4).map(([label, view, size]) => photograph(browser, label, { avatar: '', time: 2.2, ...view }, size ?? TALL)))));
  }
  return pictures;
}

export function rows(pictures: readonly Picture[], length: number): Picture[][] {
  return Array.from({ length: Math.ceil(pictures.length / length) }, (_, row) => pictures.slice(row * length, (row + 1) * length));
}
