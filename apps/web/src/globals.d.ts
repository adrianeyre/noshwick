// Replaced with literal values at build time by vite.config.ts.
declare const NOSHWICK_VERSION: string;
declare const NOSHWICK_COMMIT: string;

/** Made by worlds-plugin.ts. */
declare module 'virtual:worlds' {
  /** The file with all of a World's Levels, by the name of its folder. "examples" has those that belong to no World. */
  export const packs: Readonly<Record<string, { readonly url: string; readonly bytes: number }>>;
  /** Where every Level file is in the repository. */
  export const paths: readonly string[];
  /** What each Level draws, by its name, such as "city/1". */
  export const index: import('@noshwick/levels/worlds').LevelIndex;
  /** The kinds of object in each World's Levels, all of which can be swallowed, by the name of its folder. */
  export const swallowable: Readonly<Record<string, readonly string[]>>;
  /** The size of every model file, by its path in the repository. */
  export const bytes: Readonly<Record<string, number>>;
}

/** Made by credits-plugin.ts. */
declare module 'virtual:credits' {
  export type { ModelCredit } from '@noshwick/models/credits';
  const credits: import('../credits-plugin.ts').Credits;
  export default credits;
}
