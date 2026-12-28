import { z } from 'zod';
import { lyingSides } from '../fit.ts';
import { STEP, toTicks } from '../physics.ts';
import { enterSolid } from '../solid.ts';
import { rotate, sinCos } from '../vector.ts';
import { defineMechanic, type Jet, type Moment, type MovableObject, type Sprinkler } from './mechanic.ts';
import { Water } from './water.ts';

/** Seconds for which a sprinkler gurgles before its water comes on. */
export const GURGLE = 1.2;
/** Seconds in which the water reaches its full length, and dies away again. */
const RISING = 0.35;
/** Half the width of a jet where it leaves the sprinkler, in metres. */
export const NOZZLE = 0.2;
/** The cosine of the furthest that a sprinkler can lean and still work. */
const UPRIGHT = 0.9;
/** How much of an object's half width must be in a jet for the water to push it. */
const CAUGHT = 0.6;

const settings = z.strictObject({
  type: z.literal('sprinkler'),
  kinds: z
    .array(z.string().meta({ refers: 'kind' }))
    .min(1, 'must name at least one kind of object')
    .describe('The kinds of object that spray water. Each one starts by spraying the way that it is turned: 0 is south, 90 is east.'),
  reach: z.number().min(2).max(25).meta({ examples: [8], description: 'Metres from the middle of the sprinkler to the end of its jets.' }),
  spread: z.number().min(4).max(60).default(16).describe('Degrees that each jet widens by as it goes out.'),
  jets: z.int().min(1).max(4).default(1).describe('How many jets it has, evenly spaced around it.'),
  sweep: z.number().min(0).max(360).default(0).describe('Degrees that it turns through before it turns back. With 0 it never turns, and with 360 it goes round and round.'),
  turning: z.number().min(5).max(120).default(30).describe('Degrees that it turns in a second.'),
  on: z.number().min(1).max(60).default(5).describe('Seconds for which the water is on.'),
  off: z.number().min(0).max(60).default(0).describe(`Seconds for which it is then off, the last ${GURGLE} of them with a gurgle as a warning. With 0 it is always on.`),
  stagger: z.number().min(0).max(60).default(0).describe('Seconds between one coming on and the next, in the order that they are placed. With none, all come on together.'),
  speed: z.number().min(0.3).max(5).default(2.5).describe('Metres per second at which the water would move something without any mass.'),
  heaviest: z.number().positive().max(200).default(10).describe('Mass from which it can\'t move an object. One of half this mass moves half as fast as the lightest.'),
});

export type SprinklerSettings = z.output<typeof settings>;

/** How far a sprinkler has turned after some seconds of water, in degrees. */
function turnedAfter(seconds: number, { sweep, turning }: SprinklerSettings): number {
  if (sweep === 0) return 0;
  const turned = seconds * turning;
  if (sweep === 360) return turned % 360;
  // From the way it is placed to one side, back past it to the other side, and so on.
  const place = (turned + sweep / 2) % (2 * sweep);
  return (place < sweep ? place : 2 * sweep - place) - sweep / 2;
}

/** Whether the water is on at a step of play, for how long it has been in all, and how long this will last. */
function readClock(tick: number, onTicks: number, offTicks: number): { readonly isOn: boolean; readonly wet: number; readonly since: number; readonly left: number } {
  if (tick < 0) return { isOn: false, wet: 0, since: Infinity, left: -tick };
  if (offTicks === 0) return { isOn: true, wet: tick, since: tick, left: Infinity };
  const cycle = onTicks + offTicks;
  const now = tick % cycle;
  const before = Math.floor(tick / cycle) * onTicks;
  if (now < onTicks) return { isOn: true, wet: before + now, since: now, left: onTicks - now };
  return { isOn: false, wet: before + onTicks, since: now - onTicks, left: cycle - now };
}

/**
 * Sprinklers whose jets push objects the way that the water goes. Each repeats one simple pattern: it turns, or goes on
 * and off, or both. A sprinkler is an ordinary object, so swallowing it stops its water.
 */
export const sprinkler = defineMechanic({
  settings,

  start(its) {
    const { kinds, reach, spread, jets, on, off, stagger } = its;
    const [onTicks, offTicks, risingTicks] = [toTicks(on), toTicks(off), toTicks(RISING)];
    const [sin, cos] = sinCos(spread / 2);
    const widening = sin / cos;
    /** The step of play on which each one first comes on, by its place in the Level. */
    let starts: ReadonlyMap<number, number> | null = null;
    let tick = 0;
    const water = new Water();
    let sprinklers: readonly Sprinkler[] = Object.freeze([]);

    /** Where a sprinkler's water goes now. */
    const read = ({ index, state: { position, rotation } }: MovableObject, start: number, { solids, started }: Moment): Sprinkler => {
      const { isOn, wet, since, left } = readClock(started ? tick - start : -1 - start, onTicks, offTicks);
      const isStanding = rotate([0, 1, 0], rotation)[1] > UPRIGHT;
      const isRunning = started && isOn && isStanding;
      const strength = isRunning ? Math.min(1, (since + 1) / risingTicks) : 0;
      const turned = turnedAfter(wet * STEP, its);
      const [frontX, , frontZ] = rotate([0, 0, 1], rotation);
      const from = { x: position[0], z: position[2] };
      const found = Array.from({ length: isRunning ? jets : 0 }, (_, number): Jet => {
        const [sideways, ahead] = sinCos(turned + (number * 360) / jets);
        const [x, z_] = [frontX * ahead + frontZ * sideways, frontZ * ahead - frontX * sideways];
        const far = reach * strength;
        const to = { x: from.x + x * far, z: from.z + z_ * far };
        // A wall stops the water.
        return Object.freeze({ x, z: z_, length: solids.reduce((least, solid) => Math.min(least, enterSolid(solid, from, to) * far), far) });
      });
      return Object.freeze({
        object: index,
        turned,
        isOn: isRunning,
        gurgling: !isOn && isStanding && started && left <= toTicks(GURGLE) ? left * STEP : 0,
        jets: Object.freeze(found),
        widening,
      });
    };

    /** Whether enough of an object is in a jet for the water to push it. */
    const isIn = (jet: Jet, from: MovableObject, object: MovableObject): boolean => {
      const { spec, position } = object.state;
      const offX = position[0] - from.state.position[0];
      const offZ = position[2] - from.state.position[2];
      const along = offX * jet.x + offZ * jet.z;
      const half = lyingSides(spec).across / 2;
      if (along <= 0 || along - half * CAUGHT > jet.length) return false;
      return Math.abs(offX * jet.z - offZ * jet.x) < NOZZLE + along * widening + half * CAUGHT;
    };

    return {
      get sprinklers() {
        return sprinklers;
      },
      step(moment) {
        const { objects, started } = moment;
        // Before anything can have been swallowed, so that the order never changes.
        starts ??= new Map(objects.filter(({ state: { spec } }) => !spec.pickup && kinds.includes(spec.kind)).map(({ index }, place) => [index, toTicks(place * stagger)]));
        const now: Sprinkler[] = [];
        for (const object of objects) {
          const start = starts.get(object.index);
          if (start === undefined) continue;
          const one = read(object, start, moment);
          now.push(one);
          for (const jet of one.jets) {
            for (const other of objects) if (other !== object && isIn(jet, object, other)) water.push(other, jet, its, moment);
          }
        }
        sprinklers = Object.freeze(now);
        if (started) tick += 1;
        water.flow(moment);
      },
    };
  },
});
