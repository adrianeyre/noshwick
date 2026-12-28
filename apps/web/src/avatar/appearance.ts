/** What tints each zone of the Avatar. The names are those that the part scripts give their zones. */
type Tints = Readonly<Record<string, string>>;

export interface OutfitColours {
  readonly name: string;
  readonly tints: Tints;
}

/** Every Outfit, with the colours that it comes in. The first are its usual ones. */
export const OUTFITS = {
  wizard: [
    { name: 'sky', tints: { primary: '#3f6fc4', secondary: '#8cc3c0', trim: '#f7b733' } },
    { name: 'ember', tints: { primary: '#c2402f', secondary: '#f3d9a0', trim: '#f7b733' } },
    { name: 'forest', tints: { primary: '#3d7a37', secondary: '#c9dc8e', trim: '#e8c46a' } },
    { name: 'midnight', tints: { primary: '#2f4058', secondary: '#4f9dde', trim: '#d3dbe2' } },
  ],
  knight: [
    { name: 'royal', tints: { metal: '#c3cad1', trim: '#f0b03a', primary: '#3f6fc4' } },
    { name: 'crimson', tints: { metal: '#c3cad1', trim: '#f0b03a', primary: '#c2402f' } },
    { name: 'bronze', tints: { metal: '#b87443', trim: '#f3d9a0', primary: '#3d7a37' } },
    { name: 'shadow', tints: { metal: '#6f7d8c', trim: '#dfe5ea', primary: '#f07a1c' } },
  ],
  pirate: [
    { name: 'scarlet', tints: { primary: '#b5342a', secondary: '#33415c', trim: '#f0b03a' } },
    { name: 'navy', tints: { primary: '#2f4a7d', secondary: '#c2402f', trim: '#f3d9a0' } },
    { name: 'emerald', tints: { primary: '#2f7355', secondary: '#7a4a2b', trim: '#f7b733' } },
    { name: 'charcoal', tints: { primary: '#4a4a55', secondary: '#c2402f', trim: '#d3dbe2' } },
  ],
  astronaut: [
    { name: 'classic', tints: { primary: '#f3efe6', secondary: '#f07a1c', trim: '#9aa7b3' } },
    { name: 'launch', tints: { primary: '#f07a1c', secondary: '#3f6fc4', trim: '#dfe5ea' } },
    { name: 'orbit', tints: { primary: '#5f8fd0', secondary: '#f7d04a', trim: '#dfe5ea' } },
    { name: 'mars', tints: { primary: '#c25a3c', secondary: '#f3d9a0', trim: '#6f7d8c' } },
  ],
  viking: [
    { name: 'fjord', tints: { primary: '#3f6f9c', secondary: '#a8794a', trim: '#c3cad1' } },
    { name: 'berry', tints: { primary: '#a83a34', secondary: '#8a6a4c', trim: '#e8c46a' } },
    { name: 'moss', tints: { primary: '#5c7f3a', secondary: '#6b4a34', trim: '#b87443' } },
    { name: 'snow', tints: { primary: '#7d8b99', secondary: '#f3efe6', trim: '#c3cad1' } },
  ],
  ninja: [
    { name: 'dusk', tints: { primary: '#38415e', secondary: '#b8392f', trim: '#c3cad1' } },
    { name: 'bamboo', tints: { primary: '#3f6b4a', secondary: '#e8c46a', trim: '#dfe5ea' } },
    { name: 'maple', tints: { primary: '#8f3b34', secondary: '#e8c46a', trim: '#dfe5ea' } },
    { name: 'mist', tints: { primary: '#8d99a8', secondary: '#33415c', trim: '#dfe5ea' } },
  ],
  explorer: [
    { name: 'savannah', tints: { primary: '#d3b27a', secondary: '#b5452a', trim: '#e8c46a' } },
    { name: 'jungle', tints: { primary: '#7f9153', secondary: '#e0a83c', trim: '#c3cad1' } },
    { name: 'canyon', tints: { primary: '#c07a4a', secondary: '#3f7f86', trim: '#f3d9a0' } },
    { name: 'glacier', tints: { primary: '#8fa9b8', secondary: '#c2402f', trim: '#dfe5ea' } },
  ],
  chef: [
    { name: 'classic', tints: { primary: '#f6f1e8', secondary: '#c2402f', trim: '#e8c46a' } },
    { name: 'blueberry', tints: { primary: '#5877b5', secondary: '#f3d9a0', trim: '#dfe5ea' } },
    { name: 'pistachio', tints: { primary: '#a9c98a', secondary: '#7a4a2b', trim: '#f3d9a0' } },
    { name: 'liquorice', tints: { primary: '#4a4a55', secondary: '#f07a1c', trim: '#c3cad1' } },
  ],
  superhero: [
    { name: 'comet', tints: { primary: '#2f8f8c', secondary: '#f07a1c', trim: '#f7d04a' } },
    { name: 'kingfisher', tints: { primary: '#2f6fb0', secondary: '#f0a23a', trim: '#f3efe6' } },
    { name: 'custard', tints: { primary: '#f0b83c', secondary: '#33415c', trim: '#f3efe6' } },
    { name: 'raspberry', tints: { primary: '#c23f68', secondary: '#3f5f8c', trim: '#f3d9a0' } },
  ],
  robot: [
    { name: 'tin', tints: { primary: '#aebfca', secondary: '#c2402f', trim: '#f7b733' } },
    { name: 'copper', tints: { primary: '#c9805a', secondary: '#2f7a78', trim: '#f3d9a0' } },
    { name: 'mint', tints: { primary: '#93cfb4', secondary: '#f07a1c', trim: '#f3efe6' } },
    { name: 'midnight', tints: { primary: '#4a5a78', secondary: '#4fb3c9', trim: '#dfe5ea' } },
  ],
  dinosaur: [
    { name: 'fern', tints: { primary: '#5f9a48', secondary: '#f0dfa6', trim: '#f07a1c' } },
    { name: 'lava', tints: { primary: '#c04a34', secondary: '#f3c98a', trim: '#4a3a40' } },
    { name: 'tidal', tints: { primary: '#3f86a8', secondary: '#d9ecd0', trim: '#f0b83c' } },
    { name: 'thistle', tints: { primary: '#8a68b0', secondary: '#f3d9e0', trim: '#4fa88c' } },
  ],
  jester: [
    { name: 'carnival', tints: { primary: '#b8323a', secondary: '#2f6f6a', trim: '#f7c23c' } },
    { name: 'twilight', tints: { primary: '#5a4694', secondary: '#e8a83c', trim: '#f3efe6' } },
    { name: 'harlequin', tints: { primary: '#33343f', secondary: '#efe8da', trim: '#c2402f' } },
    { name: 'parakeet', tints: { primary: '#3f8f4f', secondary: '#f0c93c', trim: '#d9563f' } },
  ],
  firefighter: [
    { name: 'station', tints: { primary: '#c2382c', secondary: '#33363f', trim: '#e8ee5a' } },
    { name: 'desert', tints: { primary: '#c9a468', secondary: '#b5342a', trim: '#e8ee5a' } },
    { name: 'night watch', tints: { primary: '#35405c', secondary: '#f0b83c', trim: '#dfe5ea' } },
    { name: 'hi-vis', tints: { primary: '#e8742a', secondary: '#33415c', trim: '#f3f4e6' } },
  ],
  detective: [
    { name: 'tweed', tints: { primary: '#a07c50', secondary: '#7a3b2e', trim: '#e0b85c' } },
    { name: 'fog', tints: { primary: '#7f8b99', secondary: '#2f4a7d', trim: '#dfe5ea' } },
    { name: 'heather', tints: { primary: '#85688a', secondary: '#4a5f45', trim: '#e8c46a' } },
    { name: 'pine', tints: { primary: '#4f6b52', secondary: '#c07a3c', trim: '#f3d9a0' } },
  ],
} as const satisfies Record<string, readonly OutfitColours[]>;

/** Colours that every Outfit also comes in. Each Outfit takes only the zones that it has. */
export const SHARED_COLOURS = [
  { name: 'bubblegum', tints: { primary: '#e07aa8', secondary: '#f6e9ee', trim: '#f7c94a', metal: '#e6b3c4' } },
  { name: 'lavender', tints: { primary: '#a493d6', secondary: '#5a4478', trim: '#e3e6ee', metal: '#c5bfe0' } },
  { name: 'lagoon', tints: { primary: '#2f9c9a', secondary: '#f08066', trim: '#f6ecd2', metal: '#8fc9c4' } },
  { name: 'sunset', tints: { primary: '#ee7f3c', secondary: '#7a3f86', trim: '#f9d266', metal: '#e8a27a' } },
  { name: 'lime', tints: { primary: '#a4c639', secondary: '#2f4058', trim: '#f6f4e2', metal: '#c9d69a' } },
  { name: 'chocolate', tints: { primary: '#6d432c', secondary: '#f0dcb8', trim: '#dba545', metal: '#8f6a50' } },
  { name: 'galaxy', tints: { primary: '#3b2a6b', secondary: '#46c2d8', trim: '#e986c4', metal: '#5f558f' } },
  { name: 'ivory', tints: { primary: '#f2ead6', secondary: '#8fa98a', trim: '#d9aa4a', metal: '#f0ebdf' } },
] as const satisfies readonly OutfitColours[];

export type OutfitName = keyof typeof OUTFITS;
export const OUTFIT_NAMES = Object.keys(OUTFITS) as OutfitName[];

/** Every set of colours that an Outfit comes in: its own first, and then those that all Outfits share. */
export function coloursFor(outfit: OutfitName): readonly OutfitColours[] {
  const own: readonly OutfitColours[] = OUTFITS[outfit];
  const zones = Object.keys(own[0]!.tints);
  return [...own, ...SHARED_COLOURS.map(({ name, tints }) => ({ name, tints: Object.fromEntries(Object.entries(tints).filter(([zone]) => zones.includes(zone))) }))];
}

/** Every player has these from the start. */
export const FREE_OUTFITS: readonly OutfitName[] = ['wizard', 'knight', 'pirate'];
/** Coins for any other. */
export const OUTFIT_PRICE = 300;

/** Whether a player who has bought some Outfits can wear one. */
export function canWear(outfit: OutfitName | null, bought: readonly string[]): boolean {
  return outfit === null || FREE_OUTFITS.includes(outfit) || bought.includes(outfit);
}

/** The body shapes and faces that the part scripts make, after the average one. */
export const SHAPES = ['average', 'slight', 'strong', 'curvy', 'round'] as const;
export const FACES = ['average', 'soft', 'angular', 'broad'] as const;

/** Each has a part of its own, called "hair-<name>", apart from "bald". */
export const HAIR = ['swept', 'bob', 'waves', 'ponytail', 'curls', 'afro', 'puffs', 'locs', 'cornrows', 'buzz', 'bald'] as const;
/** The same for "beard-<name>" and "glasses-<name>", and for "hearing-<name>". "none" has no part. */
export const BEARDS = ['none', 'moustache', 'goatee', 'short', 'full'] as const;
export const GLASSES = ['none', 'round', 'square', 'cat-eye'] as const;
export const HEARING = ['none', 'aid', 'implant'] as const;
/** What it holds in its right hand. Each has a part of its own, called "held-<name>", apart from "none". */
export const HELD = [
  'none', 'wand', 'sword', 'shield', 'trident', 'axe', 'hammer', 'spanner', 'key', 'magnifying-glass', 'lantern', 'torch', 'telescope', 'umbrella', 'flag', 'balloon',
  'butterfly-net', 'fishing-rod', 'paintbrush', 'pencil', 'microphone', 'maraca', 'ukulele', 'tennis-racket', 'frying-pan', 'ice-cream', 'lollipop', 'bouquet', 'teddy-bear',
  'trophy', 'potion',
] as const;
/** The ears that a hearing aid is worn on. "left" is the Avatar's own left. */
export const EARS = ['both', 'left', 'right'] as const;

// Saves hold the names of colours, so that the colours themselves can still be tuned. Never rename one.
export const SKINS = {
  porcelain: '#f7d8c3', ivory: '#f3c9ac', sand: '#e8b48f', golden: '#d99a70', olive: '#c28f5f',
  bronze: '#b0714a', sienna: '#9a5f3c', umber: '#75452b', walnut: '#54301f', ebony: '#3d2318',
} as const;
export const HAIR_COLOURS = {
  black: '#2b2024', 'dark brown': '#5a3420', chestnut: '#8f5527', 'golden brown': '#c98a3c', blonde: '#e6c37a',
  red: '#b5452a', grey: '#a9adb3', white: '#eeeae2', teal: '#3f8f8c', pink: '#d9709a',
  auburn: '#7a3020', 'strawberry blonde': '#d98d5a', platinum: '#f4ecd2', burgundy: '#6e2038', orange: '#e2752a', green: '#4f9a4a', blue: '#3a68c0', purple: '#6c479e', lilac: '#b39bd8',
} as const;
export const EYE_COLOURS = { blue: '#4a86b8', green: '#5c8f4a', hazel: '#8d7436', brown: '#8a5a30', 'dark brown': '#4b3428', grey: '#6f8792' } as const;
/** For the frames of glasses, and for hearing aids. */
export const WEAR_COLOURS = {
  charcoal: '#3a3d46', tortoiseshell: '#8a5530', gold: '#e0a83c', silver: '#c3cad1', red: '#c2402f', blue: '#3f6fc4', green: '#3d7a37', beige: '#d8b99a',
} as const;

const namesOf = <Name extends string>(colours: Readonly<Record<Name, string>>) => Object.keys(colours) as Name[];
export const SKIN_NAMES = namesOf(SKINS);
export const HAIR_COLOUR_NAMES = namesOf(HAIR_COLOURS);
export const EYE_COLOUR_NAMES = namesOf(EYE_COLOURS);
export const WEAR_COLOUR_NAMES = namesOf(WEAR_COLOURS);

/** How the player's Avatar looks: its Appearance, and the Outfit that it wears. */
export interface AvatarLook {
  readonly shape: (typeof SHAPES)[number];
  readonly face: (typeof FACES)[number];
  readonly skin: keyof typeof SKINS;
  readonly eyes: keyof typeof EYE_COLOURS;
  readonly hair: (typeof HAIR)[number];
  /** Also of the eyebrows and facial hair. */
  readonly hairColour: keyof typeof HAIR_COLOURS;
  readonly beard: (typeof BEARDS)[number];
  readonly glasses: (typeof GLASSES)[number];
  readonly glassesColour: keyof typeof WEAR_COLOURS;
  readonly hearing: (typeof HEARING)[number];
  readonly ears: (typeof EARS)[number];
  readonly hearingColour: keyof typeof WEAR_COLOURS;
  /** Null for the plain suit. */
  readonly outfit: OutfitName | null;
  /** The name of one of the Outfit's colours. Anything else means the usual ones. */
  readonly colours: string;
  /** Whether the hat or helmet is worn. */
  readonly headwear: boolean;
  /** What it holds in its right hand. */
  readonly held: (typeof HELD)[number];
}

export const DEFAULT_LOOK: AvatarLook = {
  shape: 'average',
  face: 'average',
  skin: 'sand',
  eyes: 'blue',
  hair: 'swept',
  hairColour: 'dark brown',
  beard: 'none',
  glasses: 'none',
  glassesColour: 'charcoal',
  hearing: 'none',
  ears: 'both',
  hearingColour: 'beige',
  outfit: 'wizard',
  colours: 'sky',
  headwear: true,
  held: 'none',
};

/** The options of every field that has a fixed list of them. */
const OPTIONS = {
  shape: SHAPES,
  face: FACES,
  skin: SKIN_NAMES,
  eyes: EYE_COLOUR_NAMES,
  hair: HAIR,
  hairColour: HAIR_COLOUR_NAMES,
  beard: BEARDS,
  glasses: GLASSES,
  glassesColour: WEAR_COLOUR_NAMES,
  hearing: HEARING,
  ears: EARS,
  hearingColour: WEAR_COLOUR_NAMES,
  held: HELD,
} as const satisfies { readonly [Field in keyof AvatarLook]?: readonly AvatarLook[Field][] };

/** Makes a look from anything, such as a save or an address. Whatever is missing or unknown is as usual. */
export function readLook(value: Readonly<Record<string, unknown>>): AvatarLook {
  const outfit = value['outfit'] === null ? null : (OUTFIT_NAMES.find((name) => name === value['outfit']) ?? DEFAULT_LOOK.outfit);
  const chosen = Object.entries(OPTIONS).map(([field, options]) => [field, (options as readonly unknown[]).find((option) => option === value[field]) ?? DEFAULT_LOOK[field as keyof AvatarLook]]);
  return {
    ...(Object.fromEntries(chosen) as Pick<AvatarLook, keyof typeof OPTIONS>),
    outfit,
    colours: coloursOf(outfit, value['colours'])?.name ?? '',
    headwear: value['headwear'] !== false,
  };
}

/** An Outfit's colours by name, or its usual ones. */
function coloursOf(outfit: OutfitName | null, name: unknown): OutfitColours | undefined {
  const options = outfit ? coloursFor(outfit) : [];
  return options.find((each) => each.name === name) ?? options[0];
}

/** The part that each file belongs to, and what kind it is. */
export interface WornPart {
  readonly kind: 'body' | 'hair' | 'beard' | 'glasses' | 'hearing' | 'outfit' | 'held';
  readonly name: string;
}

/** The parts that draw a look. Each has files of its own. */
export function avatarParts({ hair, beard, glasses, hearing, outfit, held }: Pick<AvatarLook, 'hair' | 'beard' | 'glasses' | 'hearing' | 'outfit' | 'held'>): readonly WornPart[] {
  return [
    { kind: 'body', name: 'body' },
    ...(hair === 'bald' ? [] : [{ kind: 'hair', name: `hair-${hair}` } as const]),
    ...(beard === 'none' ? [] : [{ kind: 'beard', name: `beard-${beard}` } as const]),
    ...(glasses === 'none' ? [] : [{ kind: 'glasses', name: `glasses-${glasses}` } as const]),
    ...(hearing === 'none' ? [] : [{ kind: 'hearing', name: `hearing-${hearing}` } as const]),
    ...(outfit ? [{ kind: 'outfit', name: outfit } as const] : []),
    ...(held === 'none' ? [] : [{ kind: 'held', name: `held-${held}` } as const]),
  ];
}

/** How an address spells the fields of a look, where that differs. */
const IN_ADDRESS: Readonly<Record<string, string>> = { hairColour: 'hair-colour', glassesColour: 'glasses-colour', hearingColour: 'hearing-colour' };

/**
 * Reads a look from the page's address, such as ?outfit=knight&colours=bronze&shape=round, on top of the player's own.
 * It lets every Avatar be reviewed and photographed. Colours can also be given by their place in the list, from 1.
 */
export function readAddressLook(parameters: URLSearchParams, usual: AvatarLook = DEFAULT_LOOK): AvatarLook {
  const given: Record<string, unknown> = { ...usual };
  for (const [field, options] of Object.entries(OPTIONS)) {
    const value = parameters.get(IN_ADDRESS[field] ?? field);
    const option = (options as readonly string[]).find((each) => each === value) ?? (value && /^\d+$/.test(value) ? options[Number(value) - 1] : undefined);
    if (option) given[field] = option;
  }
  const outfit = parameters.get('outfit');
  if (outfit === 'none') given['outfit'] = null;
  else if (OUTFIT_NAMES.some((name) => name === outfit)) given['outfit'] = outfit;
  if (parameters.has('colours')) given['colours'] = parameters.get('colours');
  if (parameters.has('headwear')) given['headwear'] = parameters.get('headwear') !== 'off';
  return readLook(given);
}

/** What tints each zone of the whole Avatar. */
export function tintsOf({ skin, eyes, hairColour, glassesColour, hearingColour, outfit, colours }: AvatarLook): Tints {
  return {
    skin: SKINS[skin],
    eyes: EYE_COLOURS[eyes],
    hair: HAIR_COLOURS[hairColour],
    frames: WEAR_COLOURS[glassesColour],
    hearing: WEAR_COLOURS[hearingColour],
    suit: '#8cc3c0',
    ...coloursOf(outfit, colours)?.tints,
  };
}
