import {
  fits,
  Loop,
  massOf,
  MOST_TIERS,
  nearestTo,
  overlapsSolid,
  roundCorners,
  sinCos,
  tierRadius,
  WALL,
  type LevelDraft,
  type LevelFile,
  type ObjectSpec,
  type Solid,
  type Spot,
  type Surface,
} from '@noshwick/simulation';
import type { Step } from './curve.ts';

export type KindShape = LevelFile['objects'][string];
export type Placing = LevelDraft['layout']['placements'][number];
type Ground = NonNullable<LevelDraft['layout']['ground']>;
type Mechanic = NonNullable<LevelDraft['mechanics']>[number];
type Obstacle = NonNullable<LevelDraft['obstacles']>[number];

/** A rectangle by its middle and its sides. */
export interface Area {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
}

/** What a Course adds to a World's own Mechanic. */
export type Extra = 'wall' | 'gate' | 'bomb' | 'sorting' | 'weight';

interface Options {
  /** Degrees. */
  readonly turn?: number;
  readonly onItsSide?: boolean;
  readonly raised?: number;
  /** Metres to leave clear on every side of it. */
  readonly gap?: number;
  /** May stand in what is kept clear, as the vehicles on a road do. */
  readonly free?: boolean;
}

/** Metres that are always left between two objects. */
const GAP = 0.3;
/** Metres round the start in which nothing stands, and in which nothing larger than the first hole does. */
const START = 1.9;
const START_LARGE = 4.2;
/** Metres added to the margin that a Level's edge needs, for rounding. */
const EDGE = 0.03;

const round = (value: number) => Math.round(value * 100) / 100 + 0;
const rectangle = ({ x, z, width, depth }: Area): Solid => ({ x, z, halfLength: width / 2, halfThickness: depth / 2, sin: 0, cos: 1 });

interface Standing {
  readonly spec: ObjectSpec;
  readonly bottom: number;
  readonly top: number;
}

const isRound = ({ shape, onItsSide }: ObjectSpec) => shape === 'sphere' || (shape === 'cylinder' && !onItsSide);

/** An object's outline as a solid, with some metres added all round. */
function outline(spec: ObjectSpec, more: number): Solid {
  const { x, z, size: [width, height, depth], onItsSide, turn = 0 } = spec;
  if (isRound(spec)) return { x, z, halfLength: 0, halfThickness: 0, sin: 0, cos: 1, rounding: width / 2 + more };
  const [sin, cos] = sinCos(Number(turn));
  return { x, z, halfLength: (onItsSide ? height : width) / 2 + more, halfThickness: depth / 2 + more, sin, cos };
}

/** Whether two objects are nearer than a gap to each other, seen from above. */
function meet(a: ObjectSpec, b: ObjectSpec, gap: number): boolean {
  if (isRound(a)) return isRound(b) ? nearestTo(outline(a, gap), b).away < b.size[0] / 2 : nearestTo(outline(b, 0), a).away < a.size[0] / 2 + gap;
  return overlapsSolid(outline(a, gap), b);
}

/**
 * A Level while it is being laid out. A pattern first keeps the ways clear that its Mechanic needs, and then puts
 * objects round them. Whatever would overlap, stand in the way or be out of reach is left out, so a pattern can ask
 * for more than there is room for. Every choice comes from the seed.
 */
export class Plan {
  readonly step: Step;
  readonly extras: ReadonlySet<Extra>;
  readonly random: () => number;
  /** From the middle to where objects may reach, in metres. */
  readonly halfX: number;
  readonly halfZ: number;
  readonly placements: Placing[] = [];
  readonly areas: NonNullable<Ground['areas']> = [];
  readonly paths: NonNullable<Ground['paths']> = [];
  readonly scenery: NonNullable<LevelDraft['layout']['scenery']> = [];
  readonly mechanics: Mechanic[] = [];
  readonly obstacles: Obstacle[] = [];
  /** Kinds that would make good Targets here, the best first. */
  readonly wanted: string[] = [];
  /** Kinds that are always Targets, because the pattern is a hunt for them. */
  readonly needed: string[] = [];
  /** The only Targets, in the order in which they must be swallowed, if that is what the World is about. The Landmark of a Finale follows them. */
  readonly order: string[] = [];
  /** Kinds that must not be used to fill gaps, because they mean something here. */
  readonly special = new Set<string>();
  /** The inside of each yard that walls shut off. */
  readonly yards: Area[] = [];
  /** The place of the Landmark, or of the largest thing in a Level that isn't a Finale. */
  centrepiece: string | null = null;
  /** The ground's surface, unless the pattern says otherwise. */
  surface: Ground['surface'];
  readonly #kinds: ReadonlyMap<string, KindShape>;
  readonly #shapes: ReadonlyMap<string, { readonly size: readonly number[] }>;
  readonly #standing: Standing[] = [];
  readonly #kept: Solid[] = [];

  constructor(
    step: Step,
    kinds: ReadonlyMap<string, KindShape>,
    shapes: ReadonlyMap<string, { readonly size: readonly number[] }>,
    extras: ReadonlySet<Extra>,
    random: () => number,
  ) {
    this.step = step;
    this.extras = extras;
    this.random = random;
    this.#kinds = kinds;
    this.#shapes = shapes;
    const margin = (1 - Math.SQRT1_2) * tierRadius(step.tiers) + EDGE;
    this.halfX = step.width / 2 - margin;
    this.halfZ = step.depth / 2 - margin;
  }

  // Choosing

  /** A number between two others. */
  between(from: number, to: number): number {
    return from + (to - from) * this.random();
  }

  /** A whole number from the first to the last. */
  whole(from: number, to: number): number {
    return from + Math.floor(this.random() * (to - from + 1));
  }

  pick<Item>(items: readonly Item[]): Item {
    const item = items[Math.floor(this.random() * items.length)];
    if (item === undefined) throw new RangeError('There is nothing to choose from');
    return item;
  }

  shuffle<Item>(items: readonly Item[]): Item[] {
    const left = [...items];
    return items.map(() => left.splice(Math.floor(this.random() * left.length), 1)[0]!);
  }

  chance(share: number): boolean {
    return this.random() < share;
  }

  // Kinds

  shapeOf(kind: string): KindShape {
    const shape = this.#kinds.get(kind);
    if (!shape) throw new RangeError(`This World's designed Levels have no "${kind}"`);
    return shape;
  }

  specOf(kind: string): ObjectSpec {
    return { kind, shape: this.shapeOf(kind).shape, size: this.shapeOf(kind).size, x: 0, z: 0 };
  }

  /** The first Tier at which a kind fits, or one more than there are if it never does. */
  tierOf(kind: string): number {
    const spec = this.specOf(kind);
    return Array.from({ length: MOST_TIERS }, (_, index) => index + 1).find((tier) => fits(spec, tierRadius(tier))) ?? MOST_TIERS + 1;
  }

  /** Those of some kinds that fit by the last Tier here, or by an earlier one. */
  upTo(kinds: readonly string[], tier = this.step.tiers): string[] {
    return kinds.filter((kind) => this.tierOf(kind) <= Math.min(tier, this.step.tiers));
  }

  /** The largest of some kinds, listed from the largest, that fits here, or one of the next few. */
  large(kinds: readonly string[], among = 1): string {
    const fitting = this.upTo(kinds);
    return fitting.length > 0 ? this.pick(fitting.slice(0, among)) : kinds.at(-1)!;
  }

  count(kind: string): number {
    return this.placements.filter((placed) => placed.kind === kind).length;
  }

  /** Names kinds that this pattern is about, as the best Targets. */
  want(...kinds: readonly string[]): void {
    this.wanted.push(...kinds);
  }

  // Ground and what is kept clear

  area(surface: Surface, area: Area, turn = 0): void {
    this.areas.push({ surface, x: round(area.x), z: round(area.z), width: round(area.width), depth: round(area.depth), ...(turn ? { turn } : {}) });
  }

  path(surface: Surface, width: number, points: readonly Spot[], { closed = false, corner = 4 } = {}): void {
    this.paths.push({ surface, width, points: points.map(([x, z]): [number, number] => [round(x), round(z)]), ...(closed ? { closed } : {}), corner });
  }

  /** Keeps a strip along a line clear. */
  keepLine(points: readonly Spot[], width: number, { closed = false, corner = 0 } = {}): Loop {
    const loop = new Loop(roundCorners(points, corner, closed), closed);
    loop.points.forEach(([x, z], index) => {
      if (!closed && index === loop.points.length - 1) return;
      const [toX, toZ] = loop.points[(index + 1) % loop.points.length]!;
      const long = Math.sqrt((toX - x) * (toX - x) + (toZ - z) * (toZ - z));
      if (long === 0) return;
      this.#kept.push({ x: (x + toX) / 2, z: (z + toZ) / 2, halfLength: long / 2 + 0.1, halfThickness: width / 2, cos: (toX - x) / long, sin: -(toZ - z) / long });
    });
    return loop;
  }

  keepArea(area: Area): void {
    this.#kept.push(rectangle(area));
  }

  keepRound(x: number, z: number, radius: number): void {
    this.#kept.push({ x, z, halfLength: 0, halfThickness: 0, sin: 0, cos: 1, rounding: radius });
  }

  /** Whether a rectangle has none of what is kept clear in it, nor any object. */
  isClear(area: Area): boolean {
    const probe: ObjectSpec = { kind: '', shape: 'box', size: [area.width, 1, area.depth], x: area.x, z: area.z };
    return !this.#kept.some((solid) => this.#reaches(solid, probe, 0)) && !this.#standing.some(({ spec }) => meet(probe, spec, 0));
  }

  #reaches(solid: Solid, spec: ObjectSpec, gap: number): boolean {
    if (solid.rounding !== undefined) return nearestTo(outline(spec, 0), solid).away < solid.rounding + gap;
    return overlapsSolid({ ...solid, halfLength: solid.halfLength + gap, halfThickness: solid.halfThickness + gap }, spec);
  }

  // Placing

  /** Puts an object somewhere, unless something is in the way. Returns whether it did. */
  put(kind: string, x: number, z: number, { turn = 0, onItsSide = false, raised = 0, gap = GAP, free = false }: Options = {}): boolean {
    if (this.tierOf(kind) > this.step.tiers) return false;
    const whole = ((round(turn) % 360) + 540) % 360 - 180;
    const spec: ObjectSpec = { ...this.specOf(kind), x: round(x), z: round(z), raised: round(raised), onItsSide, turn: whole };
    if (!this.#isWithin(spec)) return false;
    const { x: atX, z: atZ } = spec;
    const away = nearestTo(outline(spec, 0), { x: 0, z: 0 }).away;
    if (away < (this.tierOf(kind) === 1 ? START : START_LARGE)) return false;
    const bottom = round(raised);
    const top = bottom + (onItsSide ? spec.size[0] : spec.size[1]);
    if (!free && this.#kept.some((solid) => this.#reaches(solid, spec, 0))) return false;
    if (this.#standing.some((other) => bottom < other.top - 0.01 && other.bottom < top - 0.01 && meet(spec, other.spec, raised > 0 ? -0.02 : gap))) return false;
    this.#standing.push({ spec, bottom, top });
    this.placements.push({ kind, x: atX, z: atZ, ...(onItsSide ? { onItsSide } : {}), ...(bottom > 0 ? { raised: bottom } : {}), ...(whole === 0 ? {} : { turn: whole }) });
    return true;
  }

  /** Puts something beneath furniture, wherever that stands. It is up to the caller that it fits there. */
  hide(kind: string, x: number, z: number, turn = 0): void {
    this.placements.push({ kind, x: round(x), z: round(z), ...(turn === 0 ? {} : { turn: round(turn) }) });
  }

  #isWithin(spec: ObjectSpec): boolean {
    const { halfLength, halfThickness, sin, cos, rounding = 0 } = outline(spec, 0);
    const reachX = Math.abs(cos) * halfLength + Math.abs(sin) * halfThickness + rounding;
    const reachZ = Math.abs(sin) * halfLength + Math.abs(cos) * halfThickness + rounding;
    return Math.abs(spec.x) + reachX <= this.halfX && Math.abs(spec.z) + reachZ <= this.halfZ;
  }

  /** Puts objects along a line, about `every` metres apart, from one end to the other. Returns how many. */
  row(kinds: string | readonly string[], [fromX, fromZ]: Spot, [toX, toZ]: Spot, every: number, options: Options & { readonly keep?: number } = {}): number {
    const long = Math.sqrt((toX - fromX) * (toX - fromX) + (toZ - fromZ) * (toZ - fromZ));
    const steps = Math.max(1, Math.round(long / every));
    const list = typeof kinds === 'string' ? [kinds] : kinds;
    let placed = 0;
    for (let index = 0; index <= steps; index += 1) {
      const share = index / steps;
      if (options.keep !== undefined && !this.chance(options.keep)) continue;
      if (this.put(list[index % list.length]!, fromX + (toX - fromX) * share, fromZ + (toZ - fromZ) * share, options)) placed += 1;
    }
    return placed;
  }

  /** Fills a rectangle with rows, `everyX` and `everyZ` metres apart. With `keep` below 1 some are left out. Returns how many. */
  grid(kinds: string | readonly string[], { x, z, width, depth }: Area, everyX: number, everyZ: number, options: Options & { readonly keep?: number } = {}): number {
    const list = typeof kinds === 'string' ? [kinds] : kinds;
    const rows = Math.max(1, Math.floor(depth / everyZ) + 1);
    const columns = Math.max(1, Math.floor(width / everyX) + 1);
    let placed = 0;
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        if (options.keep !== undefined && !this.chance(options.keep)) continue;
        const atX = x + (column - (columns - 1) / 2) * everyX;
        const atZ = z + (row - (rows - 1) / 2) * everyZ;
        if (this.put(list[row % list.length]!, atX, atZ, options)) placed += 1;
      }
    }
    return placed;
  }

  /** Puts objects in a circle. They face its middle if `face` is "in", and away from it if it is "out". Returns how many. */
  ring(kinds: string | readonly string[], x: number, z: number, radius: number, count: number, { face, start = 0, ...options }: Options & { readonly face?: 'in' | 'out'; readonly start?: number } = {}): number {
    const list = typeof kinds === 'string' ? [kinds] : kinds;
    let placed = 0;
    for (let index = 0; index < count; index += 1) {
      const angle = start + (360 * index) / count;
      const [sin, cos] = sinCos(angle);
      const turn = face === 'in' ? angle + 180 : face === 'out' ? angle : (options.turn ?? 0);
      if (this.put(list[index % list.length]!, x + sin * radius, z + cos * radius, { ...options, turn })) placed += 1;
    }
    return placed;
  }

  /** Puts a loose group round a spot. Returns how many found room. */
  heap(kinds: string | readonly string[], x: number, z: number, radius: number, count: number, options: Options = {}): number {
    const list = typeof kinds === 'string' ? [kinds] : kinds;
    let placed = 0;
    for (let index = 0; index < count; index += 1) {
      for (let attempt = 0; attempt < 12; attempt += 1) {
        const [sin, cos] = sinCos(this.random() * 360);
        const away = Math.sqrt(this.random()) * radius;
        if (!this.put(list[index % list.length]!, x + sin * away, z + cos * away, { turn: this.whole(-45, 45), ...options })) continue;
        placed += 1;
        break;
      }
    }
    return placed;
  }

  /** Puts the Landmark in a Finale, or otherwise the largest of some kinds that fits, as near to a spot as there is room. */
  showpiece(landmark: string, others: readonly string[], x: number, z: number): void {
    const kind = this.step.isFinale ? landmark : this.large(others, 2);
    this.centrepiece = kind;
    for (let ring = 0; ring < 40; ring += 1) {
      for (const angle of ring === 0 ? [0] : [0, 90, 180, 270, 45, 135, 225, 315]) {
        const [sin, cos] = sinCos(angle);
        if (this.put(kind, x + sin * ring * 0.8, z + cos * ring * 0.8, { gap: 0.6 })) return;
      }
    }
  }

  // Walls

  /** Puts up a wall, or a gate that a kind of key opens. */
  wall(x: number, z: number, length: number, turn: number, look: 'stone' | 'fence', key?: string): void {
    const [sin, cos] = sinCos(turn);
    this.#kept.push({ x, z, halfLength: length / 2 + 0.15, halfThickness: WALL.thickness / 2 + 0.25, sin, cos });
    const where = { x: round(x), z: round(z), length: round(length), ...(turn === 0 ? {} : { turn }) };
    this.obstacles.push(key === undefined ? { type: 'wall', ...where, ...(look === 'stone' ? {} : { look }) } : { type: 'gate', ...where, key });
  }

  /** Metres that a gap needs for the widest hole of this Level. */
  get gap(): number {
    return 2 * tierRadius(this.step.tiers) + 0.8;
  }

  /** The mass of everything that stands here. */
  get mass(): number {
    return this.#standing.reduce((sum, { spec }) => sum + massOf(spec), 0);
  }

  /** How many objects are within some metres of a spot. */
  crowding(x: number, z: number, radius: number): number {
    return this.placements.filter((placed) => (placed.x - x) * (placed.x - x) + (placed.z - z) * (placed.z - z) < radius * radius).length;
  }

  // Beyond the edge

  /**
   * Stands models side by side beyond one edge, in a row that is a little longer than it. `skip` leaves a gap where it
   * says so, given metres from the middle.
   */
  backdrop(kinds: readonly string[], side: 'north' | 'east' | 'west' | 'south', { beyond = 0.9, apart = 0, over = 0, skip = () => false }: { readonly beyond?: number; readonly apart?: number; readonly over?: number; readonly skip?: (along: number, half: number) => boolean } = {}): void {
    const { width, depth } = this.step;
    const isAcross = side === 'north' || side === 'south';
    const half = (isAcross ? width : depth) / 2 + over;
    const chosen: { kind: string; wide: number }[] = [];
    // The same shop never stands twice in a row, but one kind of wall does.
    const isVaried = new Set(kinds).size > 2;
    let used = 0;
    let last = '';
    while (used < 2 * half) {
      const kind = this.pick(isVaried ? kinds.filter((each) => each !== last) : kinds);
      const wide = this.#shapes.get(kind)!.size[0]! + apart;
      chosen.push({ kind, wide });
      used += wide;
      last = kind;
    }
    let along = -used / 2;
    for (const { kind, wide } of chosen) {
      const middle = along + wide / 2;
      along += wide;
      if (skip(middle, wide / 2)) continue;
      const out = (isAcross ? depth : width) / 2 + beyond + this.#shapes.get(kind)!.size[2]! / 2;
      if (side === 'north') this.stand(kind, middle, -out, 0);
      else if (side === 'south') this.stand(kind, middle, out, 180);
      else this.stand(kind, side === 'west' ? -out : out, middle, side === 'west' ? 90 : -90);
    }
  }

  /** Stands one model beyond the edge. */
  stand(kind: string, x: number, z: number, turn = 0): void {
    if (Math.abs(x) <= this.step.width / 2 && Math.abs(z) <= this.step.depth / 2) return;
    this.scenery.push({ kind, x: round(x), z: round(z), ...(turn === 0 ? {} : { turn }) });
  }
}
