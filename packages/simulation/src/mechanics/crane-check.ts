import type { ObjectSpec } from '../objects.ts';
import { TICKS_PER_SECOND } from '../physics.ts';
import { nearestTo, overlapsSolid } from '../solid.ts';
import { cranePath, dropOf, planTurns } from './crane-loads.ts';
import type { MechanicSettings } from './index.ts';
import { footprint } from './stacks.ts';

/** The nearest that a hook comes to its tower, and the furthest that a jib reaches, in metres. */
const NEAREST = 2.5;
const FURTHEST = 32;
/** The highest that the top of a load may hang, so that the hook stays beneath the jib. */
const HIGHEST = 11.5;
/** How far from the path a drop may be, in metres. */
const ON_PATH = 0.3;
/** Metres between the places where the way beneath a path is checked. */
const PATH_STEP = 0.5;
/** The least metres between two drops, so that nobody mistakes one mark for another. */
const APART = 1;

interface Problem {
  readonly path: (string | number)[];
  readonly message: string;
}

interface Layout {
  readonly width: number;
  readonly depth: number;
  readonly timeLimit: number;
}

const distance = (x: number, z: number) => Math.sqrt(x * x + z * z);
const heightOf = ({ size, onItsSide }: ObjectSpec) => (onItsSide ? size[0] : size[1]);
const reachOf = (spec: ObjectSpec) => {
  const { halfLength, halfThickness } = footprint(spec);
  return distance(halfLength, halfThickness);
};

/** Finds cranes that couldn't do their work, or that would drop something where it can't lie. `objects` are in the order of the placements. */
export function findCraneProblems(mechanics: readonly MechanicSettings[], objects: readonly (ObjectSpec | undefined)[], { width, depth, timeLimit }: Layout): Problem[] {
  const cranes = mechanics.flatMap((crane, index) => (crane.type === 'crane' ? [{ crane, index }] : []));
  const others = mechanics.flatMap((mechanic) => {
    if (mechanic.type === 'flee') return Object.keys(mechanic.animals);
    if (mechanic.type === 'heat') return mechanic.kinds;
    return mechanic.type === 'hide' ? mechanic.under : [];
  });
  const isInside = ({ x, z }: { x: number; z: number }) => Math.abs(x) <= width / 2 && Math.abs(z) <= depth / 2;
  const earlier: { readonly x: number; readonly z: number }[] = [];

  return cranes.flatMap(({ crane, index }) => {
    const problems: Problem[] = [];
    const problem = (path: (string | number)[], message: string) => problems.push({ path: ['mechanics', index, ...path], message });
    const { x, z, path, loads, drops, height, release } = crane;
    if (isInside(crane)) problem([], 'its tower must stand beyond the edge of the Level');
    if (isInside({ x: path[0]![0], z: path[0]![1] })) problem(['path', 0], 'must be beyond the edge of the Level, where it picks up its loads');
    path.forEach(([pointX, pointZ], place) => {
      const away = distance(pointX - x, pointZ - z);
      if (away < NEAREST || away > FURTHEST) problem(['path', place], `must be from ${NEAREST} to ${FURTHEST} m from its tower`);
    });
    if (release > height) problem(['release'], `must be at most ${height}, the height at which its loads travel`);

    const line = cranePath(crane);
    const own = objects.flatMap((spec) => {
      const place = spec ? dropOf(crane, spec) : -1;
      return place < 0 ? [] : [{ spec: spec!, place }];
    });
    drops.forEach((drop, place) => {
      if (line.nearest([drop.x, drop.z]).away > ON_PATH) problem(['drops', place], 'is not on the path');
      if (earlier.some((other) => distance(other.x - drop.x, other.z - drop.z) < APART)) problem(['drops', place], `is less than ${APART} m from another drop`);
      earlier.push(drop);
      const here = own.filter((load) => load.place === place).map(({ spec }) => spec);
      if (here.length === 0) problem(['drops', place], 'has no load: place an object of one of the listed kinds there');
      const tallest = Math.max(...here.map(heightOf));
      if (here.length > 1 && release < tallest) problem(['release'], `must be at least ${tallest}, because the load before may still stand at drops[${place}]`);
    });
    const highest = height + Math.max(0, ...own.map(({ spec }) => heightOf(spec)));
    if (highest > HIGHEST) problem(['height'], `lifts the top of a load to ${highest} m, and the most is ${HIGHEST}`);
    loads.forEach((kind, place) => {
      if (loads.indexOf(kind) !== place) problem(['loads', place], `"${kind}" is listed twice`);
      else if (others.includes(kind)) problem(['loads', place], `"${kind}" already belongs to another Mechanic`);
      else if (!own.some(({ spec }) => spec.kind === kind)) problem(['loads', place], `no "${kind}" is placed at one of the drops`);
    });

    const way = Array.from({ length: Math.ceil(line.length / PATH_STEP) + 1 }, (_, step) => line.at(step * PATH_STEP));
    const widest = Math.max(0, ...own.map(({ spec }) => reachOf(spec)));
    objects.forEach((spec, place) => {
      if (!spec || cranes.some((each) => dropOf(each.crane, spec) >= 0)) return;
      const beneath = own.find((load) => overlapsSolid(footprint(load.spec), spec));
      if (beneath) problems.push({ path: ['layout', 'placements', place], message: `the "${spec.kind}" is where a crane drops the "${beneath.spec.kind}"` });
      if ((spec.raised ?? 0) + heightOf(spec) <= height) return;
      const print = footprint(spec);
      if (way.some(([pointX, pointZ]) => nearestTo(print, { x: pointX, z: pointZ }).away < widest)) {
        problems.push({ path: ['layout', 'placements', place], message: `the "${spec.kind}" is taller than ${height} m and stands in the way of a crane` });
      }
    });

    const last = planTurns(crane, own.map(({ place }) => line.nearest([drops[place]!.x, drops[place]!.z]).along)).at(-1);
    if (last && last.released / TICKS_PER_SECOND >= timeLimit) {
      problem([], `drops its last load after ${(last.released / TICKS_PER_SECOND).toFixed(1)} s, but the Level is over after ${timeLimit}`);
    }
    return problems;
  });
}
