import type { PowerUpType } from '@noshwick/simulation';
import { findKind, PLAYER_WORLDS } from './kinds.ts';
import { FIRST_WORDS, SECOND_WORDS, type Title } from './titles.ts';

/** How wide and deep each floor is, in metres. */
export const FLOORS = { small: 24, medium: 32, large: 44 } as const;
export type FloorSize = keyof typeof FLOORS;
export const FLOOR_SIZES = Object.keys(FLOORS) as readonly FloorSize[];

/**
 * The most things in a Player Level: objects, walls, bombs and Power-ups together. The game's own Levels go up to
 * nearly 300 objects, so this leaves room for phones that also have to show the Level maker.
 */
export const MOST_THINGS = 150;
/** As many as the game's own Levels have at most, which is what the screen has room for during play. */
export const MOST_TARGETS = 4;
/** Seconds. */
export const TIME = { least: 30, most: 180, usual: 90 } as const;
/** Metres. */
export const WALL_LENGTH = { least: 1, most: 20, usual: 4 } as const;
/** Everything stands on a grid of this many metres, and is turned in steps of this many degrees. */
export const GRID = 0.5;
export const TURN = 45;
export const POWER_UP_TYPES: readonly PowerUpType[] = ['magnet', 'freeze', 'giant', 'shield', 'radar'];

interface Spot {
  readonly x: number;
  readonly z: number;
}

export interface PlayerObject extends Spot {
  readonly kind: string;
  /** Degrees, from 0 to 315. */
  readonly turn: number;
}

export interface PlayerWall extends Spot {
  readonly length: number;
  readonly turn: number;
}

export interface PlayerPowerUp extends Spot {
  readonly type: PowerUpType;
}

/**
 * A Level that a player has made. It holds only what a player chooses, so that whatever arrives in a link or a file
 * can hold nothing else: no words, no shapes or sizes, and nothing that the game works out for itself.
 */
export interface PlayerLevel {
  readonly version: number;
  readonly title: Title;
  readonly world: string;
  readonly size: FloorSize;
  readonly timeLimit: number;
  readonly targets: readonly string[];
  readonly objects: readonly PlayerObject[];
  readonly walls: readonly PlayerWall[];
  readonly bombs: readonly Spot[];
  readonly powerUps: readonly PlayerPowerUp[];
}

type Values = Readonly<Record<string, unknown>>;
type Upgrade = (level: Values) => Values;

/** The first turns version 1 into version 2, and so on. There is only one version so far, so there are none. */
const UPGRADES: readonly Upgrade[] = [];
export const PLAYER_LEVEL_VERSION = UPGRADES.length + 1;

/** Something that can't be part of a Player Level. The game never writes such a thing, so this is for developers and not for players. */
export interface FormatProblem {
  readonly path: readonly (string | number)[];
  readonly message: string;
}

export type ReadResult = { readonly level: PlayerLevel; readonly problems?: undefined } | { readonly level?: undefined; readonly problems: readonly FormatProblem[] };

const isValues = (value: unknown): value is Values => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Brings a Level of an older version up to date, step by step. Returns nothing for a version that this game doesn't know. */
export function upgradeLevel(json: Values, upgrades: readonly Upgrade[] = UPGRADES): Values | undefined {
  const { version } = json;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1 || version > upgrades.length + 1) return undefined;
  return upgrades.slice(version - 1).reduce((level, upgrade, index) => ({ ...upgrade(level), version: version + index + 1 }), json);
}

type Test = (value: unknown) => string | undefined;

const oneOf = (list: readonly unknown[], what: string): Test => (value) => (list.includes(value) ? undefined : `is not ${what}`);
const stepsOf = (step: number, least: number, most: number): Test => (value) =>
  typeof value === 'number' && value >= least && value <= most && Number.isInteger(value / step) ? undefined : `must be from ${least} to ${most}, in steps of ${step}`;

const isList: Test = (value) => (Array.isArray(value) ? undefined : 'must be a list');
const across = stepsOf(GRID, -FLOORS.large / 2, FLOORS.large / 2);
const spot = { x: across, z: across };
const turn = stepsOf(TURN, 0, 360 - TURN);
const kind: Test = (value) => (findKind(value) === undefined ? 'is not a kind of object in this game' : undefined);

const OBJECT = { kind, ...spot, turn };
const WALL = { ...spot, length: stepsOf(1, WALL_LENGTH.least, WALL_LENGTH.most), turn };
const BOMB = spot;
const POWER_UP = { type: oneOf(POWER_UP_TYPES, 'a Power-up'), ...spot };

/**
 * Checks everything that a file or a link could say, whoever wrote it. Whether the Level can be played is another
 * question, because one that somebody is still making is kept too: see `check.ts`.
 */
export function readPlayerLevel(json: unknown): ReadResult {
  if (!isValues(json)) return { problems: [{ path: [], message: 'is not a Level' }] };
  const level = upgradeLevel(json);
  if (!level) return { problems: [{ path: ['version'], message: `must be from 1 to ${PLAYER_LEVEL_VERSION}` }] };

  const problems: FormatProblem[] = [];
  const problem = (path: readonly (string | number)[], message: string) => problems.push({ path, message });
  const checkKeys = (values: Values, tests: Readonly<Record<string, Test>>, path: readonly (string | number)[]) => {
    for (const key of Object.keys(values)) if (!Object.hasOwn(tests, key)) problem([...path, key], 'is not part of a Player Level');
    for (const [key, test] of Object.entries(tests)) {
      const message = Object.hasOwn(values, key) ? test(values[key]) : 'is missing';
      if (message !== undefined) problem([...path, key], message);
    }
  };

  checkKeys(
    level,
    {
      version: () => undefined,
      title: (value) =>
        Array.isArray(value) && value.length === 2 && [FIRST_WORDS, SECOND_WORDS].every((words, index) => Number.isInteger(value[index]) && value[index] >= 0 && value[index] < words.length) ? undefined : 'must be a place in each list of words',
      world: oneOf(PLAYER_WORLDS, 'a World that Player Levels can be in'),
      size: oneOf(FLOOR_SIZES, 'a size of floor'),
      timeLimit: stepsOf(1, TIME.least, TIME.most),
      targets: isList,
      objects: isList,
      walls: isList,
      bombs: isList,
      powerUps: isList,
    },
    [],
  );
  if (problems.length > 0) return { problems };

  const targets = level['targets'] as readonly unknown[];
  if (targets.length > MOST_TARGETS) problem(['targets'], `must be at most ${MOST_TARGETS}`);
  const lists = { objects: OBJECT, walls: WALL, bombs: BOMB, powerUps: POWER_UP };
  const things = Object.keys(lists).reduce((total, list) => total + (level[list] as readonly unknown[]).length, 0);
  if (things > MOST_THINGS) problem([], `has ${things} things in it, and ${MOST_THINGS} is the most`);
  // Something enormous isn't worth going through.
  if (problems.length > 0) return { problems };

  targets.forEach((target, index) => {
    const message = kind(target);
    if (message !== undefined) problem(['targets', index], message);
  });
  for (const [list, tests] of Object.entries(lists)) {
    (level[list] as readonly unknown[]).forEach((thing, index) => {
      if (isValues(thing)) checkKeys(thing, tests, [list, index]);
      else problem([list, index], 'is not a thing in a Level');
    });
  }
  if (problems.length > 0) return { problems };

  const read = level as unknown as PlayerLevel;
  return {
    level: {
      ...read,
      // By their names now, in case a model has been replaced since. Two could have the same replacement.
      targets: [...new Set(read.targets.map((name) => findKind(name)!))],
      objects: read.objects.map((thing) => ({ ...thing, kind: findKind(thing.kind)! })),
    },
  };
}

/** How many things are in a Level, out of MOST_THINGS. */
export function countThings({ objects, walls, bombs, powerUps }: Pick<PlayerLevel, 'objects' | 'walls' | 'bombs' | 'powerUps'>): number {
  return objects.length + walls.length + bombs.length + powerUps.length;
}

/** An empty floor in a World. */
export function createPlayerLevel(world: string, title: Title): PlayerLevel {
  return { version: PLAYER_LEVEL_VERSION, title, world, size: 'medium', timeLimit: TIME.usual, targets: [], objects: [], walls: [], bombs: [], powerUps: [] };
}
