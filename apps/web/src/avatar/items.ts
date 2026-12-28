import { type AvatarLook, BEARDS, EARS, FACES, GLASSES, HAIR, HEARING, HELD, OUTFIT_NAMES, OUTFITS, type OutfitName, SHAPES } from './appearance.ts';

/** How much of the Avatar a picture shows. */
export type View = 'whole' | 'held' | 'hat' | 'hair' | 'features' | 'front' | 'ear';

interface Item {
  readonly look: Partial<AvatarLook>;
  readonly view: View;
}

const PLAIN = { outfit: null, colours: '' } as const;
const list = <Option extends string>(field: string, options: readonly Option[], show: (option: Option) => Item) => options.map((option) => [`${field}-${option}`, show(option)] as const);

/** Everything on the Avatar screen that has a picture, with how the Avatar looks in it. `pnpm items:photograph` makes them. */
export const ITEMS: ReadonlyMap<string, Item> = new Map<string, Item>([
  ['outfit-none', { look: PLAIN, view: 'whole' }],
  ...list('outfit', OUTFIT_NAMES, (outfit) => ({ look: { outfit, colours: OUTFITS[outfit][0].name }, view: 'whole' })),
  ...list('headwear', OUTFIT_NAMES, (outfit) => ({ look: { outfit, colours: OUTFITS[outfit][0].name }, view: 'hat' })),
  ...list('shape', SHAPES, (shape) => ({ look: { ...PLAIN, shape }, view: 'whole' })),
  ...list('face', FACES, (face) => ({ look: { ...PLAIN, face, hair: 'buzz' }, view: 'front' })),
  ...list('hair', HAIR, (hair) => ({ look: { ...PLAIN, hair }, view: 'hair' })),
  ...list('beard', BEARDS, (beard) => ({ look: { ...PLAIN, beard, hair: 'buzz' }, view: 'features' })),
  ...list('glasses', GLASSES, (glasses) => ({ look: { ...PLAIN, glasses, hair: 'buzz' }, view: 'features' })),
  ...list('hearing', HEARING, (hearing) => ({ look: { ...PLAIN, hearing, hearingColour: 'blue', hair: 'buzz' }, view: 'ear' })),
  ...list('held', HELD, (held) => ({ look: { ...PLAIN, held }, view: 'held' })),
  ...list('ears', EARS, (ears) => ({ look: { ...PLAIN, ears, hearing: 'aid', hearingColour: 'blue', hair: 'buzz' }, view: 'front' })),
]);

const PICTURES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./items/*.webp', { eager: true, query: '?no-inline', import: 'default' })).map(([path, url]) => [/([\w-]+)\.webp$/.exec(path)![1]!, url]),
);

/** The picture of an option, by the field of the look that it changes. */
export const pictureOf = (field: keyof AvatarLook, option: string): string | undefined => PICTURES[`${field}-${option}`];
export const pictureOfHeadwear = (outfit: OutfitName): string | undefined => pictureOf('headwear', outfit);
