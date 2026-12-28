/** A picture of each World, by the name of its folder. pnpm worlds:photograph takes them in the game. */
export const WORLD_PICTURES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./worlds/*.webp', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [/([\w-]+)\.webp$/.exec(path)![1]!, url]),
);
