import type { PartKind } from './record.ts';

/** What a part of the Avatar says about itself, beside its shape. It is in the extras of each finished file. */
export interface Rig {
  /** What each point's zone number stands for. A zone is tinted by the Appearance, and "none" keeps its own colours. */
  readonly zones: readonly string[];
  /** The bones that this part adds or, for the body, the whole skeleton. A parent always comes before its children. */
  readonly bones: readonly RigBone[];
  /** Names of all the bones that the points refer to by number, after those of the body. */
  readonly order: readonly string[];
  /** Where the bones are for each body shape other than the average one, in the same order as `bones`. */
  readonly shapes: Readonly<Record<string, readonly Pick<RigBone, 'at' | 'tip'>[]>>;
  /** For an Outfit: which of the body's and hair's meshes still show. */
  readonly shows?: readonly string[];
  /** For an Outfit: whether its headwear presses the hair flat, or hides all of it. */
  readonly covers?: 'hair' | 'all';
  /** For an Outfit: whether its headwear also covers the mouth and chin, and with them any facial hair. */
  readonly masks?: boolean;
  readonly faces?: readonly string[];
  readonly expressions?: readonly string[];
}

/** What an Avatar wears, as far as it decides which meshes are drawn. */
export interface Wearing {
  /** The Outfit's rig, if it has one on. */
  readonly outfit: Pick<Rig, 'shows' | 'covers' | 'masks'> | undefined;
  /** Whether the Outfit's hat or helmet is on. */
  readonly headwear: boolean;
  /** Whether it has any hair. */
  readonly hair: boolean;
}

/** What shows of the body and hair without an Outfit. */
const PLAIN: readonly string[] = ['head', 'hands', 'suit', 'hair'];

/** Whether a mesh of a part is drawn. Whatever something else hides completely is left out, to draw less. */
export function isDrawn(kind: PartKind, mesh: string, { outfit, headwear, hair }: Wearing): boolean {
  const shows = outfit?.shows ?? PLAIN;
  const isCovered = headwear && outfit?.covers === 'all';
  switch (kind) {
    case 'body':
      // Every hairstyle has a close layer that hides the skin beneath it.
      return mesh === 'scalp' ? !hair && !isCovered : shows.includes(mesh);
    case 'hair':
      return shows.includes('hair') && !isCovered;
    case 'hearing':
      return !isCovered;
    case 'beard':
      return !(headwear && outfit?.masks);
    case 'outfit':
      return headwear || !mesh.startsWith('headwear');
    default:
      return true;
  }
}

/** Whether a mesh is clear, such as a visor or a lens. The part scripts end the names of these with "glass". */
export function isGlass(mesh: string): boolean {
  return mesh.endsWith('glass');
}

export type Place = readonly [number, number, number];

export interface RigBone {
  readonly name: string;
  readonly parent: string | null;
  /** Where it starts, in metres. Every bone's axes are the same as the world's when the Avatar is at rest. */
  readonly at: Place;
  readonly spring?: Spring;
  readonly tip?: Place;
}

/** How a bone of loose cloth swings. */
export interface Spring {
  /** How firmly it returns to its place, from 0 to 1. */
  readonly stiffness: number;
  readonly drag: number;
  readonly gravity: number;
  readonly radius: number;
  readonly hits?: 'legs' | 'body';
  /** Where the last bone of a chain ends. */
  readonly tip?: Place;
}
