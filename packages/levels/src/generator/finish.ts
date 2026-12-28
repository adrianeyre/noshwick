import { massOf, type LevelDraft } from '@noshwick/simulation';
import { MOST_OBJECTS } from './curve.ts';
import type { Area, Plan } from './plan.ts';
import type { Recipe } from './recipe.ts';

type PowerUp = NonNullable<LevelDraft['powerUps']>[number];

/** How many of the objects first fit at each Tier, as shares, by how many Tiers there are. It is about what the designed Levels have. */
const SHARES: Readonly<Record<number, readonly number[]>> = {
  3: [0.76, 0.17, 0.07],
  4: [0.7, 0.17, 0.09, 0.04],
  5: [0.66, 0.17, 0.09, 0.05, 0.03],
  6: [0.65, 0.17, 0.08, 0.05, 0.035, 0.015],
};

/** Shuts off a corner of the Level, or a part of one side, with walls and either a gate or an opening. */
function putUpYard(plan: Plan, recipe: Recipe, key: string | undefined): boolean {
  const { width, depth } = plan.step;
  const { gap } = plan;
  const across = Math.max(gap + 2.4, width * plan.between(0.24, 0.3));
  const along = Math.max(gap + 1, depth * plan.between(0.24, 0.3));
  const places = plan.shuffle([-1, 1].flatMap((sideZ) => [-1, 0, 1].map((sideX) => [sideX, sideZ] as const)));
  for (const [sideX, sideZ] of places) {
    const area: Area = { x: (sideX * (width - across)) / 2, z: (sideZ * (depth - along)) / 2, width: across, depth: along };
    if (!plan.isClear({ ...area, width: across + 2, depth: along + 2 })) continue;
    // The front has the way in. The edge of the Level is the wall behind it, and beside it in a corner.
    const front = area.z - (sideZ * along) / 2;
    const post = (across - gap) / 2;
    plan.wall(area.x - (gap + post) / 2, front, post, 0, recipe.look);
    plan.wall(area.x + (gap + post) / 2, front, post, 0, recipe.look);
    if (key !== undefined) plan.wall(area.x, front, gap, 0, recipe.look, key);
    for (const side of [-1, 1]) if (side !== sideX) plan.wall(area.x + (side * across) / 2, area.z, along, 90, recipe.look);
    plan.yards.push(area);
    return true;
  }
  // With no corner or side free, it stands by itself, with room for the widest hole all round it.
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const [wide, deep] = [gap + 2.2, gap + 0.6];
    const x = plan.between(-1, 1) * (width / 2 - gap - wide / 2);
    const z = plan.between(-1, 1) * (depth / 2 - gap - deep / 2);
    const area: Area = { x, z, width: wide, depth: deep };
    if ((Math.abs(x) < wide / 2 + 2.6 && Math.abs(z) < deep / 2 + 2.6) || !plan.isClear({ ...area, width: wide + 1.6, depth: deep + 1.6 })) continue;
    const front = z + deep / 2;
    if (key === undefined) {
      plan.wall(x - (wide - 1.1) / 2, front, 1.1, 0, recipe.look);
      plan.wall(x + (wide - 1.1) / 2, front, 1.1, 0, recipe.look);
    } else plan.wall(x, front, wide, 0, recipe.look, key);
    plan.wall(x, z - deep / 2, wide, 0, recipe.look);
    for (const side of [-1, 1]) plan.wall(x + (side * wide) / 2, z, deep, 90, recipe.look);
    plan.yards.push(area);
    return true;
  }
  return false;
}

/** Puts up walls that stand alone, far enough from everything solid that the widest hole can pass. */
function putUpScreens(plan: Plan, recipe: Recipe, count: number): number {
  const { width, depth } = plan.step;
  const { gap } = plan;
  const screens: Area[] = [...plan.yards];
  let placed = 0;
  for (let attempt = 0; attempt < 120 && placed < count; attempt += 1) {
    const length = plan.between(5.5, 9);
    const isAcross = plan.chance(0.5);
    const size = isAcross ? { width: length, depth: 0.4 } : { width: 0.4, depth: length };
    const x = plan.between(-1, 1) * (width / 2 - gap - size.width / 2);
    const z = plan.between(-1, 1) * (depth / 2 - gap - size.depth / 2);
    const isNear = (other: Area, by: number) => Math.abs(other.x - x) < (other.width + size.width) / 2 + by && Math.abs(other.z - z) < (other.depth + size.depth) / 2 + by;
    if (isNear({ x: 0, z: 0, width: 1, depth: 1 }, 2.6) || screens.some((other) => isNear(other, gap))) continue;
    if (!plan.isClear({ x, z, width: size.width + 0.6, depth: size.depth + 0.6 })) continue;
    plan.wall(x, z, length, isAcross ? 0 : 90, recipe.look);
    screens.push({ x, z, ...size });
    placed += 1;
  }
  return placed;
}

/** Puts up the walls and the gate that a Course asks for, with keys outside the gate. Returns false if there is no room for them. */
export function putUpWalls(plan: Plan, recipe: Recipe): boolean {
  const { extras, step } = plan;
  if (!extras.has('wall')) return true;
  if (!extras.has('gate')) {
    const isYard = plan.chance(0.5) && putUpYard(plan, recipe, undefined);
    return putUpScreens(plan, recipe, (isYard ? 1 : 3) + Math.floor(step.course / 20)) > 0;
  }
  const key = plan.pick(recipe.keys!);
  plan.special.add(key);
  if (!putUpYard(plan, recipe, key)) return false;
  if (step.course > 6) putUpScreens(plan, recipe, 1 + Math.floor(step.course / 25));
  const [yard] = plan.yards;
  const wanted = step.course > 10 ? 1 : 2;
  for (let attempt = 0; attempt < 80 && plan.count(key) < wanted; attempt += 1) {
    const x = plan.between(-0.8, 0.8) * plan.halfX;
    const z = plan.between(-0.8, 0.8) * plan.halfZ;
    const isInside = Math.abs(x - yard!.x) < yard!.width / 2 + 1 && Math.abs(z - yard!.z) < yard!.depth / 2 + 1;
    if (!isInside && x * x + z * z > 36) plan.put(key, x, z, { gap: 0.8, turn: plan.whole(-40, 40) });
  }
  return plan.count(key) > 0;
}

/** Fills the yards with something worth getting in for, which becomes a Target. */
export function stockYards(plan: Plan, recipe: Recipe): void {
  for (const { x, z, width, depth } of plan.yards) {
    const kinds = plan.upTo(recipe.treasure ?? []).filter((kind) => !plan.special.has(kind));
    const kind = plan.pick(kinds.slice(0, 3));
    const [wide, , deep] = plan.shapeOf(kind).size;
    const inside: Area = { x, z, width: width - 1.6 - wide, depth: depth - 1.6 - deep };
    const every = plan.between(0.9, 1.6);
    plan.grid(kind, { ...inside, width: Math.min(inside.width, 2 * (wide + every)), depth: Math.min(inside.depth, deep + every) }, wide + every, deep + every);
    if (plan.count(kind) > 0) plan.wanted.unshift(kind);
    const small = plan.upTo(recipe.fillers, 1).filter((each) => !plan.special.has(each));
    plan.grid(plan.pick(small), { x, z, width: width - 2, depth: depth - 2 }, 2.4, 2.2, { keep: 0.5 });
  }
}

/** The emptiest of a few spots, so that what is added spreads evenly. */
function findSpace(plan: Plan): readonly [number, number] {
  const spots = Array.from({ length: 6 }, () => [plan.between(-1, 1) * plan.halfX, plan.between(-1, 1) * plan.halfZ] as const);
  const crowded = spots.map(([x, z]) => plan.crowding(x, z, 6));
  return spots[crowded.indexOf(Math.min(...crowded))]!;
}

/** Adds one small arrangement of a kind: a row, a loose group or, for something large, one or two. */
function addSome(plan: Plan, kind: string, most: number): void {
  const [x, z] = findSpace(plan);
  const [wide, , deep] = plan.shapeOf(kind).size;
  const turn = plan.pick([0, 0, 90, plan.whole(-40, 40)]);
  if (plan.tierOf(kind) > 2 || most < 3 || plan.chance(0.2)) {
    plan.put(kind, x, z, { turn });
    return;
  }
  const count = Math.min(most, plan.whole(3, 5));
  if (plan.chance(0.5)) {
    const isAcross = plan.chance(0.5);
    const every = (isAcross ? wide : deep) + plan.between(0.6, 1.3);
    const reach = ((count - 1) * every) / 2;
    if (isAcross) plan.row(kind, [x - reach, z], [x + reach, z], every);
    else plan.row(kind, [x, z - reach], [x, z + reach], every);
  } else plan.heap(kind, x, z, 1.6 + count * 0.4, count);
}

/** Tops the Level up until every Tier has about as many objects as it needs. */
export function fill(plan: Plan, recipe: Recipe): void {
  const { tiers, objects } = plan.step;
  const usable = recipe.fillers.filter((kind) => !plan.special.has(kind));
  // Something to start on, wherever the pattern begins.
  const first = plan.shuffle(plan.upTo(usable, 1)).slice(0, 3);
  for (const [index, kind] of first.entries()) plan.ring(kind, 0, 0, 3 + index * 1.1, 4, { start: plan.whole(0, 89), turn: plan.whole(-30, 30) });

  // Weight means nothing unless something heavy stands about.
  const heavy = plan.upTo(recipe.heavy ?? [], tiers - 1);
  if (plan.extras.has('weight') && !heavy.some((kind) => plan.count(kind) > 1)) {
    const kind = plan.pick(heavy);
    for (let attempt = 0; attempt < 40 && plan.count(kind) < 3; attempt += 1) plan.put(kind, ...findSpace(plan), { turn: plan.pick([0, 90]) });
  }

  const tierOf = new Map([...new Set([...plan.placements.map(({ kind }) => kind), ...usable])].map((kind) => [kind, plan.tierOf(kind)]));
  for (let tier = tiers; tier >= 1; tier -= 1) {
    const kinds = plan.shuffle(usable.filter((kind) => tierOf.get(kind) === tier));
    if (kinds.length === 0) continue;
    const needed = Math.round(objects * SHARES[tiers]![tier - 1]!);
    const have = () => plan.placements.filter(({ kind }) => tierOf.get(kind) === tier).length;
    // A few kinds in each Level, and not all of them, so that Levels differ.
    const chosen = kinds.slice(0, Math.max(2, Math.ceil(kinds.length * 0.7)));
    for (let attempt = 0; attempt < 400 && have() < needed && plan.placements.length < (tier > 2 ? MOST_OBJECTS - 10 : Math.min(MOST_OBJECTS - 6, objects * 1.12)); attempt += 1) addSome(plan, chosen[attempt % chosen.length]!, needed - have());
  }
}

/** Puts bombs beside things that are worth swallowing. */
export function layBombs(plan: Plan): void {
  if (!plan.extras.has('bomb')) return;
  const count = 3 + Math.min(4, Math.floor(plan.step.course / 12));
  const scale = plan.step.course < 6 ? 0.75 : 0.65;
  let laid = 0;
  for (let attempt = 0; attempt < 200 && laid < count; attempt += 1) {
    const near = plan.pick(plan.placements);
    const x = Math.round((near.x + plan.between(-2.6, 2.6)) * 10) / 10;
    const z = Math.round((near.z + plan.between(-2.6, 2.6)) * 10) / 10;
    if (x * x + z * z < 49 || !isFree(plan, x, z, 2)) continue;
    plan.obstacles.push({ type: 'bomb', x, z, scale, seconds: 4 });
    plan.keepRound(x, z, 2.5);
    laid += 1;
  }
}

function isFree(plan: Plan, x: number, z: number, size: number): boolean {
  return Math.abs(x) < plan.halfX - 0.6 && Math.abs(z) < plan.halfZ - 0.6 && plan.isClear({ x, z, width: size, depth: size });
}

/** Leaves Power-ups away from the start. The Bot never uses them, so the Level can be cleared without. */
export function leavePowerUps(plan: Plan): PowerUp[] {
  const { course, isFinale } = plan.step;
  const count = course < 6 ? 1 : course < 30 ? 2 : 3;
  // A Giant could take the Landmark too early, or get stuck between walls.
  const types: PowerUp['type'][] = ['magnet', 'freeze', 'radar', ...(isFinale || plan.obstacles.some(({ type }) => type === 'wall' || type === 'gate') ? [] : (['giant'] as const))];
  const chosen = [...(plan.extras.has('bomb') ? (['shield'] as const) : []), ...plan.shuffle(types)].slice(0, count);
  return chosen.flatMap((type): PowerUp[] => {
    for (let attempt = 0; attempt < 200; attempt += 1) {
      const x = Math.round(plan.between(-1, 1) * plan.halfX * 10) / 10;
      const z = Math.round(plan.between(-1, 1) * plan.halfZ * 10) / 10;
      if (x * x + z * z < 64 || !isFree(plan, x, z, 1.8)) continue;
      plan.keepRound(x, z, 4);
      return [{ type, x, z }];
    }
    return [];
  });
}

/** Chooses the Targets: the Landmark in a Finale, and otherwise something for the last Tiers and something for the way there. */
export function chooseTargets(plan: Plan, recipe: Recipe): string[] {
  const { tiers, course, isFinale } = plan.step;
  if (plan.order.length > 0) return [...plan.order, ...(isFinale ? [recipe.landmark] : [])].filter((kind) => plan.count(kind) > 0);
  const counts = new Map<string, number>();
  for (const { kind } of plan.placements) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  const tierOf = (kind: string) => plan.tierOf(kind);
  const keys = new Set(plan.obstacles.flatMap((item) => (item.type === 'gate' ? [item.key] : [])));
  const inOrder = (kinds: readonly string[]) => kinds.toSorted((a, b) => tierOf(a) - tierOf(b) || massOf(plan.specOf(a)) - massOf(plan.specOf(b)));
  const fair = [...counts].filter(([kind, count]) => count <= 12 && !keys.has(kind) && kind !== recipe.landmark).map(([kind]) => kind);
  const wanted = [...new Set(plan.wanted)].filter((kind) => fair.includes(kind));
  const choose = (from: number, to: number, least: number, taken: readonly string[]) => {
    const suits = (kind: string) => tierOf(kind) >= from && tierOf(kind) <= to && counts.get(kind)! >= least && !taken.includes(kind) && (tierOf(kind) < tiers || !recipe.topples?.includes(kind));
    const first = wanted.filter(suits);
    const rest = fair.filter(suits);
    return first.length > 0 ? first[0]! : rest.length > 0 ? plan.pick(rest) : undefined;
  };
  const needsOrder = plan.extras.has('sorting');
  const last = isFinale ? recipe.landmark : (choose(tiers, tiers, 1, []) ?? choose(tiers - 1, tiers, 1, []));
  if (last === undefined) return [];
  if (isFinale && !needsOrder) return counts.has(last) ? [last] : [];
  const chosen = [...new Set([last, ...plan.needed.filter((kind) => counts.has(kind))])];
  const middle = choose(2, tiers - 1, 2, chosen);
  if (middle !== undefined) chosen.push(middle);
  if (chosen.length < 3 && (needsOrder || (course > 3 && plan.chance(0.6)))) {
    const small = choose(1, 1, 3, chosen);
    if (small !== undefined) chosen.push(small);
  }
  return inOrder(chosen);
}
