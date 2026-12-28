/** The Regions in the order of the Map, each with its Worlds, as in PRD section 8 and written as Level files write them. */
export const REGIONS = {
  everyday: ['city', 'farmyard', 'school', 'supermarket', 'kitchen', 'bedroom', 'garden', 'building site', 'airport', 'harbour'],
  'fun-and-food': ['sweet shop', 'bakery', 'sushi bar', 'picnic', 'funfair', 'circus', 'toy box', 'arcade', 'music festival', 'sports day'],
  nature: ['jungle', 'desert', 'arctic', 'coral reef', 'volcano', 'mountain', 'swamp', 'crystal cave', 'beach', 'autumn forest'],
  history: ['dinosaur valley', 'ancient egypt', 'roman town', 'viking village', 'medieval castle', 'pirate island', 'wild west', 'victorian london', 'ancient china', 'stone age camp'],
  'sci-fi-and-fantasy': ['moon base', 'space station', 'alien planet', 'robot factory', 'sunken city', 'wizard tower', 'dragons lair', 'haunted house', 'inside a computer', 'santas workshop'],
} as const;

export type RegionId = keyof typeof REGIONS;

/** Every World in the order of the Map. */
export const WORLDS: readonly string[] = Object.values(REGIONS).flat();

/** The Region of a World, or the first one for a World that isn't on the Map, such as the examples. */
export function regionOf(world: string): RegionId {
  const found = Object.entries(REGIONS).find(([, worlds]) => (worlds as readonly string[]).includes(world.replaceAll('-', ' ')));
  return (found?.[0] ?? 'everyday') as RegionId;
}

/** The place of a Level's World on the Map. The examples, which aren't on it, come last. */
function placeOf(path: string): number {
  const index = WORLDS.indexOf((path.split('/').at(-2) ?? '').replaceAll('-', ' '));
  return index < 0 ? WORLDS.length : index;
}

/** Sorts the paths of Level files as the Map does: by World and then by number. */
export function sortByMap(paths: readonly string[]): string[] {
  return paths.toSorted((a, b) => placeOf(a) - placeOf(b) || a.localeCompare(b, 'en', { numeric: true }));
}
