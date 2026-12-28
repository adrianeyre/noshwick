import type { Slot } from '../progress/save.ts';

export interface Cosmetic {
  readonly id: string;
  readonly slot: Slot;
  /** In Coins, or null for one that can't be bought because a Finale Course gives it. */
  readonly price: number | null;
  /** Its main colours, for the small picture of it in the shop. */
  readonly colours: readonly [string, string, string];
}

/** Every hole Cosmetic. How each is drawn is in skins.ts, trails.ts and rims.ts, and its name is in text.ts. */
export const COSMETICS: readonly Cosmetic[] = [
  { id: 'deep-sea', slot: 'skin', price: 50, colours: ['#2bb3b8', '#17638c', '#0a1f3d'] },
  { id: 'humbug', slot: 'skin', price: 75, colours: ['#fff1f4', '#e2587e', '#5c1230'] },
  { id: 'lava', slot: 'skin', price: 100, colours: ['#ffb02e', '#d8401f', '#2a0b0a'] },
  { id: 'night-sky', slot: 'skin', price: 150, colours: ['#fff3c2', '#3b3f9c', '#0b0c26'] },
  { id: 'crumbs', slot: 'trail', price: 50, colours: ['#f3d6a0', '#d79a52', '#a8662c'] },
  { id: 'bubbles', slot: 'trail', price: 75, colours: ['#ffffff', '#a9e4f5', '#4fb2d9'] },
  { id: 'paw-prints', slot: 'trail', price: 100, colours: ['#8a5a3c', '#6d4327', '#4f2e19'] },
  { id: 'stardust', slot: 'trail', price: 150, colours: ['#fff6c9', '#ffcf4a', '#f29b2c'] },
  { id: 'halo', slot: 'rim', price: 50, colours: ['#fff2bd', '#ffd65c', '#f5a623'] },
  { id: 'petals', slot: 'rim', price: 75, colours: ['#ffffff', '#ffd3e2', '#f58fb4'] },
  { id: 'rainbow', slot: 'rim', price: 100, colours: ['#e8505b', '#f9d648', '#3f8fe0'] },
  { id: 'fireflies', slot: 'rim', price: 150, colours: ['#fbffd6', '#d8f25c', '#7fbf3f'] },
  { id: 'crown', slot: 'rim', price: null, colours: ['#fff0a8', '#ffc02e', '#a3201f'] },
  { id: 'jewels', slot: 'trail', price: null, colours: ['#ff9db0', '#e0294a', '#2f7bf0'] },
  { id: 'honeycomb', slot: 'skin', price: null, colours: ['#fff0b0', '#ffc83a', '#8a4308'] },
  { id: 'sunburst', slot: 'rim', price: null, colours: ['#fff8d8', '#ffd23f', '#ff7a1a'] },
  { id: 'comets', slot: 'trail', price: null, colours: ['#ffd23f', '#ff5fa8', '#35c8f5'] },
  { id: 'northern-lights', slot: 'skin', price: null, colours: ['#5dffb0', '#8a5bff', '#040714'] },
  { id: 'dragon-scales', slot: 'rim', price: null, colours: ['#ffd65c', '#16b184', '#0b2f26'] },
  { id: 'butterflies', slot: 'trail', price: null, colours: ['#8fe9ff', '#2f8fff', '#ff5fae'] },
  { id: 'galaxy', slot: 'skin', price: null, colours: ['#ffe6a3', '#d0509f', '#0d0526'] },
  { id: 'phoenix', slot: 'rim', price: null, colours: ['#ffd23f', '#f0372b', '#1fb8c9'] },
];

/** What clearing every Level of a Finale Course gives. A later one needs only a line here, and how it is drawn. */
export const COURSE_COSMETICS: readonly { readonly course: number; readonly cosmetic: string }[] = [
  { course: 10, cosmetic: 'crown' },
  { course: 20, cosmetic: 'jewels' },
  { course: 30, cosmetic: 'honeycomb' },
  { course: 40, cosmetic: 'sunburst' },
  { course: 50, cosmetic: 'comets' },
  { course: 60, cosmetic: 'northern-lights' },
  { course: 70, cosmetic: 'dragon-scales' },
  { course: 80, cosmetic: 'butterflies' },
  { course: 90, cosmetic: 'galaxy' },
  { course: 100, cosmetic: 'phoenix' },
];

/** The Cosmetics that this version can give. One from a Finale Course is left out until there is such a Course. */
export function listCosmetics(courses: readonly { readonly number: number }[]): readonly Cosmetic[] {
  const later = new Set(COURSE_COSMETICS.filter(({ course }) => !courses.some(({ number }) => number === course)).map(({ cosmetic }) => cosmetic));
  return COSMETICS.filter(({ id }) => !later.has(id));
}

/** The Cosmetic for clearing a Finale Course, if it has one. */
export function findPrize(course: number): Cosmetic | undefined {
  return findCosmetic(COURSE_COSMETICS.find((each) => each.course === course)?.cosmetic ?? null);
}

export function findCosmetic(id: string | null): Cosmetic | undefined {
  return COSMETICS.find((each) => each.id === id);
}
