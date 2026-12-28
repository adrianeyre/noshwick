/** The pictures of objects, by the name of their files. `pnpm objects:photograph` makes them. */
const PICTURES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./objects/*.webp', { eager: true, query: '?no-inline', import: 'default' })).map(([path, url]) => [/([\w-]+)\.webp$/.exec(path)![1]!, url]),
);

export const pictureOfObject = (kind: string): string | undefined => PICTURES[kind.replaceAll(' ', '-')];
