import { z } from 'zod';
import { degrees, metres, ownKind, pickupSize, seconds, spot } from './fields.ts';
import type { Solid } from './solid.ts';
import { sinCos } from './vector.ts';

/** How high walls and gates look, and how thick they are, in metres. Low, so that they hide little of a hole behind them. */
export const WALL = { height: 0.8, thickness: 0.4 } as const;
/** The slowest that anything makes the hole, as a share of its top speed, so that it never stops. */
export const SLOWEST = 0.25;
/** Each kind of key has a symbol of its own, so this is also the most kinds of key in a Level. */
export const KEY_SYMBOLS = ['star', 'heart', 'moon', 'diamond', 'drop', 'bolt'] as const;
export type KeySymbol = (typeof KEY_SYMBOLS)[number];

const length = metres.max(200).meta({ examples: [6] });

export const obstacle = z.discriminatedUnion('type', [
  z
    .strictObject({
      type: z.literal('wall'),
      ...spot,
      length,
      turn: degrees.default(0),
      look: z.enum(['stone', 'fence']).default('stone').describe('Only changes how it looks.'),
    })
    .describe('Stops the hole and every object. Leave a gap at least 0.5 m wider than the hole that must pass.'),
  z
    .strictObject({ type: z.literal('bomb'), ...spot, scale: z.number().gt(0).lt(1).meta({ examples: [0.6] }), seconds: seconds.meta({ examples: [4] }), size: pickupSize })
    .describe('Shrinks the hole to a share of its width when swallowed.'),
  z
    .strictObject({ type: z.literal('gate'), ...spot, length, turn: degrees.default(0), key: ownKind })
    .describe("A wall that opens when an object of the key's kind is swallowed."),
  z
    .strictObject({
      type: z.literal('heavy'),
      kind: ownKind,
      speed: z.number().min(SLOWEST).lt(1).meta({ examples: [0.5] }),
      seconds: seconds.meta({ examples: [4] }),
    })
    .describe('Makes every object of a kind slow the hole to a share of its speed when swallowed.'),
]);

/** One entry in a Level's list of obstacles. */
export type Obstacle = z.output<typeof obstacle>;
type Of<Type extends Obstacle['type']> = Extract<Obstacle, { type: Type }>;
export type Bomb = Of<'bomb'>;
export type Heavy = Of<'heavy'>;

export function isSolid(item: Obstacle): item is Of<'wall'> | Of<'gate'> {
  return item.type === 'wall' || item.type === 'gate';
}

/** The space that a wall or a shut gate takes up. */
export function toSolid({ x, z: middleZ, length: long, turn }: Of<'wall'> | Of<'gate'>): Solid {
  const [sin, cos] = sinCos(turn);
  return Object.freeze({ x, z: middleZ, halfLength: long / 2, halfThickness: WALL.thickness / 2, sin, cos });
}

/** The symbol of every kind of key, in the order that gates first name them. */
export function chooseSymbols(obstacles: readonly { readonly type: string; readonly key?: unknown }[]): ReadonlyMap<string, KeySymbol> {
  const keys = new Set(obstacles.flatMap(({ type, key }) => (type === 'gate' && typeof key === 'string' ? [key] : [])));
  return new Map([...keys].slice(0, KEY_SYMBOLS.length).map((key, index) => [key, KEY_SYMBOLS[index]!]));
}
