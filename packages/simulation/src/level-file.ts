import { z } from 'zod';
import { degrees, metres, name, ownKind, spot } from './fields.ts';
import { MOST_TIERS } from './growth.ts';
import { objectMargin, widestHole, type LevelSpec } from './level.ts';
import { findBellProblems } from './mechanics/bell-check.ts';
import { findConveyorProblems } from './mechanics/conveyor-check.ts';
import { findCraneProblems } from './mechanics/crane-check.ts';
import { findHeatProblems } from './mechanics/heat-check.ts';
import { findHideProblems } from './mechanics/hide-check.ts';
import { mechanicSettings } from './mechanics/index.ts';
import { findSprinklerProblems } from './mechanics/sprinkler-check.ts';
import { findTideProblems } from './mechanics/tide-check.ts';
import { findToppleProblems } from './mechanics/topple-check.ts';
import { findTrafficProblems } from './mechanics/traffic-check.ts';
import { findGroundProblems } from './mechanics/world-check.ts';
import { placeObject, type ObjectSpec } from './objects.ts';
import { chooseSymbols, isSolid, KEY_SYMBOLS, obstacle, toSolid } from './obstacles.ts';
import { powerUp } from './power-ups.ts';
import { LevelError } from './problem.ts';
import { nearestTo, overlapsSolid } from './solid.ts';
import { specialRule } from './special-rules.ts';

// The editor makes its form from these definitions (see describeLevelFile). A description is shown beside the setting,
// `title` replaces the name made from its key, `examples` starts a new one off, and `refers: 'kind'` offers the
// Level's own kinds of object.

/** The only version so far. A later one needs a step here that turns older files into the new format. */
export const LEVEL_VERSION = 1;

/** What an object is made of. It decides how the object sounds, and never how it moves. */
const material = z.enum(['wood', 'metal', 'stone', 'plastic', 'soft']);
export type Material = z.output<typeof material>;

const objectKind = z.strictObject({
  shape: z.enum(['box', 'sphere', 'cylinder']),
  size: z
    .tuple([metres.meta({ title: 'Width' }), metres.meta({ title: 'Height' }), metres.meta({ title: 'Depth' })])
    .describe('Full size in metres. A cylinder stands upright.'),
  material,
});

const placement = z.strictObject({
  kind: ownKind,
  ...spot,
  raised: z.number().min(0).default(0).describe('Metres between the ground and its lowest point.'),
  onItsSide: z.boolean().default(false).describe('Lays it down, with its height along the x axis before turning.'),
  turn: z
    .union([degrees, z.literal('random')], 'must be from -360 to 360 degrees, or "random"')
    .default(0)
    .describe('Degrees, or random to let the seed choose.'),
});

/** What the ground is covered with. It only changes how the ground looks, and never how anything moves on it. */
const surface = z.enum(['meadow', 'grass', 'paving', 'road', 'crossing', 'mud', 'soil', 'straw', 'path', 'tiles', 'checks', 'boards', 'mat', 'floorboards', 'carpet', 'rug', 'lawn', 'gravel', 'terrazzo', 'apron', 'taxiway', 'earth', 'concrete', 'quay', 'planks', 'sea', 'tatami', 'snow', 'ice', 'sand', 'seabed', 'plating', 'flagstones']);
export type Surface = z.output<typeof surface>;

const ground = z.strictObject({
  surface: z.enum(['meadow', 'grass', 'paving', 'tiles', 'checks', 'boards', 'floorboards', 'carpet', 'lawn', 'terrazzo', 'apron', 'earth', 'concrete', 'quay', 'sea', 'tatami', 'snow', 'sand', 'seabed', 'plating', 'flagstones']).default('meadow').describe('Covers everything that has nothing else on it, inside the Level and beyond its edge.'),
  areas: z
    .array(z.strictObject({ surface, ...spot, width: metres.meta({ examples: [6] }), depth: metres.meta({ examples: [6] }), turn: degrees.default(0) }))
    .default([])
    .describe('Rectangles, drawn in this order.'),
  paths: z
    .array(
      z.strictObject({
        surface,
        points: z
          .array(z.tuple([z.number().meta({ title: 'X' }), z.number().meta({ title: 'Z' })]))
          .min(2, 'must have at least 2 points')
          .max(100)
          .meta({ examples: [[[-6, 0], [6, 0]]] }),
        width: metres.meta({ examples: [2] }),
        closed: z.boolean().default(false).describe('Joins the last point to the first.'),
        corner: z.number().min(0).max(30).default(4).describe('How far before and after each point the strip starts and finishes its turn, in metres.'),
      }),
    )
    .default([])
    .describe('Strips along a line through some points, drawn in this order on top of the areas.'),
});

/** A model that is only drawn, to show what lies beyond the edge of the Level. Nothing can touch or swallow it. */
const scenery = z.strictObject({ kind: name, ...spot, turn: degrees.default(0) });

const levelFields = z.strictObject({
  version: z.literal(LEVEL_VERSION),
  world: name.describe('The World it belongs to, such as "farmyard".'),
  seed: z.int().min(0).max(4_294_967_295).describe('Decides everything random when a player plays the Level.'),
  timeLimit: z.number().min(1).max(600).describe('Seconds.'),
  tierMass: z
    .array(z.number().positive())
    .max(MOST_TIERS - 1, `must have at most ${MOST_TIERS - 1} values, which make ${MOST_TIERS} Tiers`)
    .describe('Mass that fills the growth meter at each Tier but the last, so five values make six Tiers.'),
  objects: z.record(name, objectKind).describe('The kinds of object that this Level uses.'),
  targets: z.array(ownKind).min(1, 'must name at least one kind of object').describe('Kinds of object to swallow. Every object of these kinds is a Target.'),
  /** The size of the ground, and what stands where. */
  layout: z.strictObject({
    width: metres.max(200),
    depth: metres.max(200),
    placements: z.array(placement),
    /** What the ground looks like. */
    ground: ground.prefault({}),
    scenery: z.array(scenery).default([]),
  }),
  obstacles: z.array(obstacle).default([]),
  powerUps: z.array(powerUp).default([]),
  mechanics: z.array(mechanicSettings).default([]),
  specialRules: z.array(specialRule).default([]),
});

type LevelFields = z.output<typeof levelFields>;

/** The object that a placement puts in the Level. */
function toObject({ objects }: LevelFields, { kind, ...where }: z.output<typeof placement>): ObjectSpec | undefined {
  const details = Object.hasOwn(objects, kind) ? objects[kind] : undefined;
  return details && { kind, shape: details.shape, size: details.size, ...where };
}

/** Rules that compare one field with another. */
function checkAcross(level: LevelFields, context: z.RefinementCtx): void {
  const problem = (path: (string | number)[], message: string) => context.addIssue({ code: 'custom', path, message });
  const { layout, objects, targets, obstacles, powerUps, mechanics, specialRules } = level;
  const checkKind = (kind: string, path: (string | number)[]) => {
    if (!Object.hasOwn(objects, kind)) problem(path, `"${kind}" is not one of this Level's objects`);
    else if (!layout.placements.some((other) => other.kind === kind)) problem(path, `no "${kind}" is placed in the layout`);
  };

  for (const [kind, { shape, size: [width, height, depth] }] of Object.entries(objects)) {
    if (shape !== 'box' && width !== depth) problem(['objects', kind, 'size'], `a ${shape} must be as deep as it is wide`);
    if (shape === 'sphere' && width !== height) problem(['objects', kind, 'size'], 'a sphere must be as tall as it is wide');
  }

  targets.forEach((kind, index) => {
    if (targets.indexOf(kind) !== index) problem(['targets', index], `"${kind}" is listed twice`);
    else checkKind(kind, ['targets', index]);
  });

  const widest = widestHole(level);
  const widestWhen = powerUps.some(({ type }) => type === 'giant') ? 'the width of the hole at the last Tier with Giant' : 'the width of the hole at the last Tier';
  for (const side of ['width', 'depth'] as const) {
    if (layout[side] <= widest) problem(['layout', side], `must be more than ${widest.toFixed(1)} m, ${widestWhen}`);
  }

  const margin = objectMargin(level);
  const solids = obstacles.flatMap((item, index) => (isSolid(item) ? [{ type: item.type, index, solid: toSolid(item) }] : []));
  const placements: { index: number; kind: string; x: number; z: number; halfX: number; halfZ: number; raised: number }[] = [];
  layout.placements.forEach((placed, index) => {
    const spec = toObject(level, placed);
    if (!spec) {
      problem(['layout', 'placements', index, 'kind'], `"${placed.kind}" is not one of this Level's objects`);
      return;
    }
    // Turned at random, it must have room whichever way the seed turns it.
    const { halfExtents } = placeObject({ ...spec, turn: spec.turn === 'random' ? 0 : (spec.turn ?? 0) }, () => 0);
    const furthest = Math.sqrt(halfExtents[0] * halfExtents[0] + halfExtents[2] * halfExtents[2]);
    const [halfX, halfZ] = spec.turn === 'random' ? [furthest, furthest] : [halfExtents[0], halfExtents[2]];
    placements.push({ index, kind: placed.kind, x: placed.x, z: placed.z, halfX, halfZ, raised: placed.raised });
    const check = (axis: 'x' | 'z', half: number, side: number) => {
      const limit = side / 2 - margin - half;
      if (Math.abs(placed[axis]) <= limit) return;
      const room = limit < 0 ? 'the Level is too small for it' : `must be from ${(-limit).toFixed(2)} to ${limit.toFixed(2)}`;
      problem(['layout', 'placements', index, axis], `${room}, so that the "${placed.kind}" is within reach of the hole`);
    };
    check('x', halfX, layout.width);
    check('z', halfZ, layout.depth);
    const inside = solids.find(({ solid }) => overlapsSolid(solid, spec));
    if (inside) problem(['layout', 'placements', index], `the "${placed.kind}" overlaps the ${inside.type} at obstacles[${inside.index}]`);
  });

  layout.scenery.forEach(({ kind, x, z: along }, index) => {
    if (Math.abs(x) > layout.width / 2 || Math.abs(along) > layout.depth / 2) return;
    problem(['layout', 'scenery', index], `the "${kind}" is inside the Level, where only objects that can be swallowed belong`);
  });

  const checkSpot = (list: 'obstacles' | 'powerUps', index: number, where: { readonly x: number; readonly z: number; readonly size?: number }) => {
    const { size } = where;
    for (const [axis, side] of [['x', layout.width], ['z', layout.depth]] as const) {
      const away = Math.abs(where[axis]);
      const furthest = size === undefined ? side / 2 : side / 2 - margin - size / 2;
      if (away > side / 2) problem([list, index, axis], 'is outside the Level');
      else if (away > furthest) problem([list, index, axis], `must be from ${(-furthest).toFixed(2)} to ${furthest.toFixed(2)}, so that it is within reach of the hole`);
    }
    if (size === undefined) return;
    const inside = solids.find(({ solid }) => nearestTo(solid, where).away < size / 2);
    if (inside) problem([list, index], `overlaps the ${inside.type} at obstacles[${inside.index}]`);
  };
  const symbols = chooseSymbols(obstacles);
  obstacles.forEach((item, index) => {
    if ('x' in item) checkSpot('obstacles', index, item);
    if (item.type === 'gate') {
      checkKind(item.key, ['obstacles', index, 'key']);
      if (!symbols.has(item.key)) problem(['obstacles', index, 'key'], `is one kind of key too many, because there are symbols for only ${KEY_SYMBOLS.length}`);
    }
    if (item.type === 'heavy') {
      checkKind(item.kind, ['obstacles', index, 'kind']);
      const isRepeated = obstacles.findIndex((other) => other.type === 'heavy' && other.kind === item.kind) !== index;
      if (isRepeated) problem(['obstacles', index, 'kind'], `"${item.kind}" is already heavy`);
    }
  });
  powerUps.forEach((item, index) => checkSpot('powerUps', index, item));

  const surroundings = { width: layout.width, depth: layout.depth, placements, solids };
  for (const { path, message } of findBellProblems(mechanics, surroundings)) problem(['mechanics', ...path], message);
  for (const { path, message } of findTrafficProblems(mechanics, layout, objects)) problem(['mechanics', ...path], message);
  for (const { path, message } of findGroundProblems(mechanics, layout)) problem(path, message);
  for (const { path, message } of findHeatProblems(mechanics)) problem(['mechanics', ...path], message);
  for (const { path, message } of findSprinklerProblems(mechanics)) problem(['mechanics', ...path], message);
  const specs = layout.placements.map((placed) => toObject(level, placed));
  const cranes = findCraneProblems(mechanics, specs, { width: layout.width, depth: layout.depth, timeLimit: level.timeLimit });
  const reachable = { halfWidth: layout.width / 2 - margin, halfDepth: layout.depth / 2 - margin, objects: specs, solids };
  for (const { path, message } of [...findToppleProblems(mechanics, specs), ...findHideProblems(mechanics, specs), ...findConveyorProblems(mechanics, reachable), ...cranes, ...findTideProblems(mechanics, surroundings)]) problem(path, message);
  mechanics.forEach((mechanic, index) => {
    if (mechanic.type === 'crane') mechanic.loads.forEach((kind, place) => checkKind(kind, ['mechanics', index, 'loads', place]));
    if (mechanic.type === 'heat' || mechanic.type === 'sprinkler' || mechanic.type === 'haunt') mechanic.kinds.forEach((kind, place) => checkKind(kind, ['mechanics', index, 'kinds', place]));
    if (mechanic.type === 'hide') mechanic.under.forEach((kind, place) => checkKind(kind, ['mechanics', index, 'under', place]));
    if (mechanic.type !== 'flee') return;
    for (const kind of Object.keys(mechanic.animals)) checkKind(kind, ['mechanics', index, 'animals', kind]);
  });

  specialRules.forEach(({ type }, index) => {
    if (specialRules.findIndex((other) => other.type === type) !== index) problem(['specialRules', index], `"${type}" is listed twice`);
  });
}

/** The whole Level format. Its TypeScript type and its validation both come from here. */
const levelSchema = levelFields.superRefine(checkAcross);

/** A valid Level file, with its defaults filled in. */
export type LevelFile = z.output<typeof levelSchema>;

/** The contents of a Level file as it is written, where anything with a default may be left out. */
export type LevelDraft = z.input<typeof levelSchema>;

/** Describes every setting of a Level file as JSON Schema, so that a form can be made from it. */
export function describeLevelFile(): z.core.JSONSchema.BaseSchema {
  return z.toJSONSchema(levelFields, { io: 'input' });
}

/** Checks the contents of a Level file. Throws a LevelError unless it is valid. */
export function parseLevel(json: unknown): LevelFile {
  // First and alone, because every other rule depends on the version.
  if (typeof json === 'object' && json !== null && 'version' in json && json.version !== LEVEL_VERSION) {
    throw new LevelError([{ path: ['version'], message: `is ${JSON.stringify(json.version)}, but this game can only read version ${LEVEL_VERSION}` }]);
  }
  const { success, data, error } = levelSchema.safeParse(json);
  if (success) return data;
  throw new LevelError(error.issues.map(({ path, message }) => ({ path: path.map((part) => (typeof part === 'number' ? part : String(part))), message })));
}

/** Turns a valid Level file into what the simulation plays. */
export function loadLevel(level: LevelFile): LevelSpec {
  return {
    width: level.layout.width,
    depth: level.layout.depth,
    timeLimit: level.timeLimit,
    objects: level.layout.placements.map((placed) => toObject(level, placed)!),
    targets: level.targets,
    tierMass: level.tierMass,
    mechanics: level.mechanics,
    obstacles: level.obstacles,
    powerUps: level.powerUps,
    specialRules: level.specialRules,
  };
}
