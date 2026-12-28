import type { GroundLine } from '../drafts/DraftScene.tsx';
import type { LevelDraft } from '@noshwick/simulation';
import { isValues, type Schema } from '../drafts/schema.ts';

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isSpot = (value: unknown): value is [number, number] => Array.isArray(value) && value.length === 2 && value.every(isNumber);

/** Points around the middle of a circle, enough to look round. */
function circle(x: number, z: number, radius: number): GroundLine {
  return Array.from({ length: 33 }, (_, index) => {
    const angle = (index / 16) * Math.PI;
    return [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius] as const;
  });
}

/** A slice of a circle, or all of it once its two sides meet. */
function slice(x: number, z: number, degrees: number, covered: number, reach: number): GroundLine {
  if (covered >= 360) return circle(x, z, reach);
  const steps = Math.max(2, Math.ceil(covered / 11.25));
  const arc = Array.from({ length: steps + 1 }, (_, index) => {
    const angle = ((degrees - covered / 2 + (covered * index) / steps) * Math.PI) / 180;
    return [x + Math.sin(angle) * reach, z + Math.cos(angle) * reach] as const;
  });
  return [[x, z], ...arc, [x, z]];
}

/** A rectangle with an arrow along its length, which shows where a belt runs to. */
function strip(x: number, z: number, length: number, width: number, degrees: number): GroundLine[] {
  const angle = (degrees * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const at = (along: number, across: number) => [x + along * cos - across * sin, z + along * sin + across * cos] as const;
  const [l, w] = [length / 2, width / 2];
  const head = Math.min(l, w);
  return [
    [at(-l, -w), at(l, -w), at(l, w), at(-l, w), at(-l, -w)],
    [at(l - head, -head / 2), at(l, 0), at(l - head, head / 2)],
    [at(-l, 0), at(l, 0)],
  ];
}

/** A rectangle that isn't turned. */
function rectangle(x: number, z: number, width: number, depth: number): GroundLine {
  const [w, d] = [width / 2, depth / 2];
  return [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d], [x - w, z - d]];
}

/**
 * Lines on the ground that show where a Mechanic acts. They come from what its settings are called and not from
 * which Mechanic it is, so that a new one is drawn too: a list of spots is a line, `x` and `z` are a place, with an
 * area if there is also a `length` and `width`, or a `width` and `depth`, and a list of settings is drawn in the same way.
 */
export function outlineMechanic(schema: Schema | undefined, settings: unknown): GroundLine[] {
  if (!isValues(settings)) return [];
  const lines = Object.entries(settings).flatMap(([key, value]): GroundLine[] => {
    if (!Array.isArray(value)) return [];
    const inner = schema?.properties?.[key];
    if (value.some(isValues)) return value.flatMap((each) => outlineMechanic(inner?.items || undefined, each));
    if (value.length < 2 || !value.every(isSpot)) return [];
    // A line that needs three points or more is a loop, and so is one that says it is closed.
    const closes = (inner?.minItems ?? 0) >= 3 || settings['closed'] === true;
    return [closes ? [...value, value[0]!] : value];
  });
  const { x, z, length, width, depth, radius, direction, turn } = settings;
  if (!isNumber(x) || !isNumber(z)) return lines;
  if (isNumber(length) && isNumber(width)) {
    return [...lines, ...strip(x, z, length, width, isNumber(direction) ? direction : isNumber(turn) ? -turn : 0)];
  }
  if (isNumber(width) && isNumber(depth)) return [...lines, rectangle(x, z, width, depth)];
  return [...lines, circle(x, z, isNumber(radius) ? radius : 0.5)];
}

/** Lines around the ground that each sprinkler of a Level waters, as far as its settings are finished. */
export function outlineSprinklers({ mechanics = [], layout }: LevelDraft): GroundLine[] {
  return mechanics.flatMap((mechanic) => {
    if (mechanic.type !== 'sprinkler') return [];
    const { kinds, reach, spread = 16, sweep = 0, jets = 1 } = mechanic;
    if (![reach, spread, sweep, jets].every(isNumber) || !Array.isArray(kinds)) return [];
    return layout.placements
      .filter(({ kind, x, z }) => kinds.includes(kind) && isNumber(x) && isNumber(z))
      .flatMap(({ x, z, turn = 0 }) => {
        const covered = turn === 'random' ? 360 : sweep + spread;
        if (covered * jets >= 360) return [slice(x, z, 0, 360, reach)];
        return Array.from({ length: jets }, (_, number) => slice(x, z, Number(turn) + (number * 360) / jets, covered, reach));
      });
  });
}
