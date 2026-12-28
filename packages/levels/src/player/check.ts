import { fits, LEVEL_VERSION, massOf, MOST_TIERS, overlapsSolid, sinCos, tierRadius, type LevelDraft, type LevelProblem, type ObjectSpec } from '@noshwick/simulation';
import { checkLevel, type CheckedLevel, type ModelShapes } from '../check.ts';
import { FLOORS, FLOOR_SIZES, PLAYER_LEVEL_VERSION, type PlayerLevel, type PlayerPowerUp } from './format.ts';
import { CATALOGUE } from './kinds.ts';
import type { Title } from './titles.ts';

/** What every bomb in a Player Level does, which players don't choose. Few would notice a difference between two. */
const BOMB = { scale: 0.6, seconds: 4 } as const;
/** Player Levels have nothing random in them, but every Level needs a seed. */
const SEED = 1;

/**
 * How much of what fits at the first Tier has to be swallowed to leave it, and at the last but one. Players place
 * things without knowing about mass, so it starts low enough that nobody has to look for the last little thing.
 */
const SHARE = { first: 0.4, last: 0.65 } as const;

/** The gaps that a person leaves without meaning to touch are smaller than this, in metres. */
const OVERLAP = 0.06;

/** The mass that each Tier needs, worked out from what stands in the Level, so that there is always enough. */
export function workOutTiers(objects: readonly ObjectSpec[]): number[] {
  const swallowable = objects.filter((spec) => fits(spec, tierRadius(MOST_TIERS)));
  // The hole only grows as far as it needs to for the largest thing that any hole could swallow.
  let tiers = 1;
  while (!swallowable.every((spec) => fits(spec, tierRadius(tiers)))) tiers += 1;
  let before = 0;
  return Array.from({ length: tiers - 1 }, (_, index) => {
    const share = SHARE.first + ((SHARE.last - SHARE.first) * index) / (MOST_TIERS - 2);
    const available = swallowable.filter((spec) => fits(spec, tierRadius(index + 1))).reduce((total, spec) => total + massOf(spec), 0);
    const needed = share * available - before;
    before = share * available;
    // Rounded down to a gram or so. With nothing small enough there is no right answer, but it must still be a number.
    return Math.max(Math.floor(needed * 1000) / 1000, 0.001);
  });
}

const wrapTurn = (turn: number) => ((turn % 360) + 360) % 360;

/** The kinds as a Level file defines them, with the game's own shape, size and material. */
function defineKinds(kinds: Iterable<string>): LevelDraft['objects'] {
  return Object.fromEntries(
    [...new Set(kinds)].toSorted().map((kind) => {
      const { shape, size, material } = CATALOGUE.kinds[kind]!;
      return [kind, { shape, size: [...size] as [number, number, number], material }];
    }),
  );
}

function listSpecs({ objects, layout }: LevelDraft): ObjectSpec[] {
  return layout.placements.map(({ kind, x, z, turn = 0 }) => ({ kind, x, z, turn, shape: objects[kind]!.shape, size: objects[kind]!.size }));
}

type GroundSurface = NonNullable<NonNullable<LevelDraft['layout']['ground']>['surface']>;

/** The ground of a World, which its Player Levels all have. */
export function groundOf(world: string): GroundSurface {
  return CATALOGUE.worlds[world]!.surface as GroundSurface;
}

/**
 * Works out everything about a draft that a player doesn't decide: what each kind is like, which Targets are still
 * there and how much mass each Tier needs. The Level maker does this after every change.
 */
export function finishDraft(draft: LevelDraft): LevelDraft {
  const { placements } = draft.layout;
  const kinds = new Set(placements.map(({ kind }) => kind));
  const objects = defineKinds(kinds);
  return { ...draft, objects, targets: draft.targets.filter((kind) => kinds.has(kind)), tierMass: workOutTiers(listSpecs({ ...draft, objects })) };
}

/** A Player Level as an ordinary Level file, which the game plays and the Level maker edits. */
export function toDraft({ world, size, timeLimit, targets, objects, walls, bombs, powerUps }: PlayerLevel): LevelDraft {
  const side = FLOORS[size];
  return finishDraft({
    version: LEVEL_VERSION,
    world,
    seed: SEED,
    timeLimit,
    tierMass: [],
    objects: {},
    targets: [...targets],
    layout: { width: side, depth: side, placements: objects.map(({ kind, x, z, turn }) => ({ kind, x, z, turn })), ground: { surface: groundOf(world) } },
    obstacles: [...walls.map(({ x, z, length, turn }) => ({ type: 'wall' as const, x, z, length, turn })), ...bombs.map(({ x, z }) => ({ type: 'bomb' as const, x, z, ...BOMB }))],
    powerUps: powerUps.map(({ type, x, z }) => ({ type, x, z })),
  });
}

/** What a player has chosen in a draft, without anything that the game works out for itself. */
export function fromDraft({ world, timeLimit, targets, layout, obstacles = [], powerUps = [] }: LevelDraft, title: Title): PlayerLevel {
  return {
    version: PLAYER_LEVEL_VERSION,
    title,
    world,
    size: FLOOR_SIZES.find((size) => FLOORS[size] === layout.width) ?? 'medium',
    timeLimit,
    targets: [...targets],
    objects: layout.placements.map(({ kind, x, z, turn }) => ({ kind, x, z, turn: typeof turn === 'number' ? wrapTurn(turn) : 0 })),
    walls: obstacles.flatMap((item) => (item.type === 'wall' ? [{ x: item.x, z: item.z, length: item.length, turn: wrapTurn(item.turn ?? 0) }] : [])),
    bombs: obstacles.flatMap((item) => (item.type === 'bomb' ? [{ x: item.x, z: item.z }] : [])),
    powerUps: powerUps.map(({ type, x, z }): PlayerPowerUp => ({ type, x, z })),
  };
}

/** Everything that can keep a Player Level from being played, each of which the Level maker explains. */
export const PLAYER_PROBLEMS = ['noObjects', 'noTargets', 'nothingSmall', 'edge', 'inWall', 'overlap', 'wallAtStart', 'trapped', 'blocked', 'targetTooLarge', 'targetBlocked', 'other'] as const;
export type PlayerProblemCode = (typeof PLAYER_PROBLEMS)[number];

export interface PlayerProblem {
  readonly code: PlayerProblemCode;
  /** What causes it, by its place in a list of the draft. */
  readonly item?: { readonly list: 'placements' | 'obstacles' | 'powerUps'; readonly index: number };
  /** The kind of a Target that can't be swallowed. */
  readonly kind?: string;
  /** Where it is, if no one thing causes it. */
  readonly spot?: { readonly x: number; readonly z: number };
}

/** Says what a problem of a Level file is in a Player Level, where only some can come up. */
function translate({ path, spot }: LevelProblem, draft: LevelDraft): PlayerProblem {
  const [first, second, third] = path;
  if (first === 'layout' && second === 'placements' && typeof third === 'number') {
    return { code: path.length > 3 ? 'edge' : 'inWall', item: { list: 'placements', index: third } };
  }
  if ((first === 'obstacles' || first === 'powerUps') && typeof second === 'number') {
    const isWall = first === 'obstacles' && draft.obstacles?.[second]?.type === 'wall';
    return { code: path.length > 2 ? 'edge' : isWall ? 'wallAtStart' : 'inWall', item: { list: first, index: second } };
  }
  if (first === 'targets') {
    const kind = typeof second === 'number' ? draft.targets[second] : undefined;
    if (kind === undefined) return { code: 'noTargets' };
    const index = draft.layout.placements.findIndex((placed) => placed.kind === kind);
    const { shape, size } = draft.objects[kind]!;
    const isTooLarge = !fits({ kind, shape, size, x: 0, z: 0 }, tierRadius(draft.tierMass.length + 1));
    return { code: isTooLarge ? 'targetTooLarge' : 'targetBlocked', kind, item: { list: 'placements', index } };
  }
  const wall = draft.obstacles?.findIndex(({ type }) => type === 'wall') ?? -1;
  if ((first === 'obstacles' || first === 'tierMass') && wall >= 0) {
    if (spot) return { code: 'trapped', spot };
    return { code: 'blocked', item: { list: 'obstacles', index: wall } };
  }
  return { code: 'other' };
}

const isRound = ({ shape }: ObjectSpec) => shape !== 'box';

/** Whether two objects start inside each other. Physics would push them apart as the Level begins, and throw them about. */
export function overlap(a: ObjectSpec, b: ObjectSpec): boolean {
  // What stays still in this comparison has to be the box, if either is one.
  const [still, other] = isRound(a) ? [b, a] : [a, b];
  const { x, z, size: [width, , depth], turn = 0 } = still;
  const furthest = [width, depth, other.size[0], other.size[2]].reduce((total, side) => total + side / Math.SQRT2, 0);
  if (Math.abs(x - other.x) > furthest || Math.abs(z - other.z) > furthest) return false;
  if (isRound(still)) return overlapsSolid({ x, z, halfLength: 0, halfThickness: 0, sin: 0, cos: 1, rounding: width / 2 - OVERLAP }, other);
  const [sin, cos] = sinCos(turn === 'random' ? 0 : turn);
  return overlapsSolid({ x, z, halfLength: width / 2 - OVERLAP, halfThickness: depth / 2 - OVERLAP, sin, cos }, other);
}

/** The places in the list of placements of every object that stands in one before it. */
function findOverlaps(objects: readonly ObjectSpec[]): number[] {
  return objects.flatMap((spec, index) => (objects.slice(0, index).some((before) => overlap(before, spec)) ? [index] : []));
}

const SHAPES: ModelShapes = new Map(Object.entries(CATALOGUE.kinds));

export interface CheckedDraft extends Omit<CheckedLevel, 'problems'> {
  /** Empty if the Level can be played. Whether it can be won is up to whoever made it. */
  readonly problems: readonly PlayerProblem[];
}

/** Puts a Player Level through every check of an ordinary Level except the Bot, and a few that only players need. */
export function checkDraft(draft: LevelDraft): CheckedDraft {
  const { targets, layout, tierMass } = draft;
  const [first] = layout.placements;
  if (!first) return { problems: [{ code: 'noObjects' }] };

  // Without a Target nothing else would be checked, so any kind takes its place until there is one.
  const isAimless = targets.length === 0;
  const { problems: found, ...checked } = checkLevel(isAimless ? { ...draft, targets: [first.kind] } : draft, SHAPES);
  const specs = listSpecs(draft);
  const isStuck = tierMass.length > 0 && !specs.some((spec) => fits(spec, tierRadius(1)));
  const overlaps = findOverlaps(specs).map((index): PlayerProblem => ({ code: 'overlap', item: { list: 'placements', index } }));
  const others = found
    .filter(({ path }) => !(isAimless && path[0] === 'targets') && !(isStuck && path[0] === 'tierMass'))
    .map((problem) => translate(problem, draft));
  const problems: readonly PlayerProblem[] = [...(isAimless ? [{ code: 'noTargets' as const }] : []), ...(isStuck ? [{ code: 'nothingSmall' as const }] : []), ...others, ...overlaps];
  // Something in a corner is too near two edges, and walls can keep the hole from several Tiers, which is one problem each.
  const names = problems.map((problem) => JSON.stringify(problem));
  const different = problems.filter((_, index) => names.indexOf(names[index]!) === index);
  return different.length > 0 ? { problems: different } : { ...checked, problems: [] };
}

export function checkPlayerLevel(level: PlayerLevel): CheckedDraft {
  return checkDraft(toDraft(level));
}
