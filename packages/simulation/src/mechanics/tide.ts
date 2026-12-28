import { z } from 'zod';
import { metres } from '../fields.ts';
import { halfExtent } from '../objects.ts';
import { STEP, toTicks } from '../physics.ts';
import { sinCos } from '../vector.ts';
import { defineMechanic, type Moment, type MovableObject, type TideState } from './mechanic.ts';
import { isOnGround, Water } from './water.ts';

/** Seconds in which the tide reaches its full strength, and dies away again. */
const RISING = 0.8;
/** Metres before the bank at which the tide stops taking something nearer to it, which leaves room to slow down. */
const BANK = 0.3;
/** Metres per second at which something that hangs over the bank is brought back into the water. */
const BACK = 1;
/** Metres past the bank from which something that a boat squeezed out of the water is still brought back. */
const SQUEEZED = 1;

const settings = z.strictObject({
  type: z.literal('tide'),
  water: z
    .array(
      z.strictObject({
        x: z.number(),
        z: z.number(),
        width: metres.meta({ examples: [12] }),
        depth: metres.meta({ examples: [12] }),
      }),
    )
    .min(1, 'must have at least one stretch of water')
    .max(8)
    .describe('Rectangles of water, which are drawn too. Where two touch they are one. Whatever stands in one floats, and stays in it. Everything else is on the dock.'),
  direction: z.number().min(-360).max(360).default(0).describe('Degrees from the x axis towards the z axis in which the tide runs first: 0 is east and 90 is south. After it turns, it runs the other way.'),
  runs: z.number().min(4).max(60).default(10).describe('Seconds for which it runs one way.'),
  slack: z.number().min(1).max(20).default(1.5).describe('Seconds of still water before it runs the other way.'),
  warning: z.number().min(2).max(10).default(3).describe('Seconds before it stops at which the player is told that it is about to turn.'),
  speed: z.number().min(0.3).max(4).default(1.2).describe('Metres per second at which the tide would move something without any mass.'),
  heaviest: z.number().positive().max(200).default(30).describe('Mass from which something afloat is too heavy to be moved. One of half this mass moves half as fast as the lightest.'),
});

export type TideSettings = z.output<typeof settings>;

/** Whether a spot is in the water. */
export function isWater(water: TideSettings['water'], x: number, z_: number): boolean {
  return water.some((pool) => Math.abs(x - pool.x) <= pool.width / 2 && Math.abs(z_ - pool.z) <= pool.depth / 2);
}

/**
 * The part of a way along one axis that keeps something afloat off the bank: none of it if the bank is just ahead.
 * `back` leads into the water if part of it is already over the bank, and is 0 otherwise.
 */
function keepAfloat(way: number, half: number, isAfloatAt: (offset: number) => boolean): { readonly way: number; readonly back: number } {
  const [low, high] = [isAfloatAt(-half), isAfloatAt(half)];
  const back = low === high ? 0 : low ? -1 : 1;
  const blocked = way !== 0 && !isAfloatAt(Math.sign(way) * (half + BANK));
  return { way: blocked ? 0 : way, back };
}

/**
 * A tide that runs one way, stops, and then runs the other way, over and over. It takes whatever floats with it, and
 * nothing that stands on the dock. The pattern never changes, and the player is told before each turn.
 */
export const tide = defineMechanic({
  settings,

  start(its) {
    const { water: pools, direction, runs, slack, warning } = its;
    const [sin, cos] = sinCos(direction);
    const [runTicks, warningTicks, risingTicks] = [toTicks(runs), toTicks(warning), toTicks(RISING)];
    const half = runTicks + toTicks(slack);
    const water = new Water();
    /** What was afloat a moment ago, so that something squeezed over the bank from behind is brought back. */
    let floating: ReadonlySet<number> = new Set();
    let tick = 0;

    const isAfloat = ({ index, state: { spec, position: [x, height, along], rotation } }: MovableObject): boolean => {
      if (!isOnGround(spec, [x, height, along], rotation)) return false;
      if (isWater(pools, x, along)) return true;
      if (!floating.has(index)) return false;
      const [halfX, halfZ] = [halfExtent(spec, rotation, 0) + SQUEEZED, halfExtent(spec, rotation, 2) + SQUEEZED];
      return [-1, 1].some((side) => isWater(pools, x + side * halfX, along) || isWater(pools, x, along + side * halfZ));
    };

    const read = (started: boolean, afloat: readonly number[]): TideState => {
      const since = tick % half;
      const runsNow = since < runTicks;
      // In still water, it is the way that it runs next which matters.
      const turned = Math.floor(tick / half) + (runsNow ? 0 : 1);
      const sign = turned % 2 === 0 ? 1 : -1;
      return Object.freeze({
        x: cos * sign,
        z: sin * sign,
        strength: started && runsNow ? Math.min(1, (since + 1) / risingTicks, (runTicks - since) / risingTicks) : 0,
        turning: since >= runTicks - warningTicks ? (half - since) * STEP : 0,
        afloat: Object.freeze(afloat),
      });
    };
    let state = read(false, []);

    const drift = (object: MovableObject, { x, z: along, strength }: TideState, moment: Moment): void => {
      const { spec, position, rotation } = object.state;
      const past = isWater(pools, position[0], position[2]) ? 0 : SQUEEZED;
      const [halfX, halfZ] = [halfExtent(spec, rotation, 0) + past, halfExtent(spec, rotation, 2) + past];
      const east = keepAfloat(x * strength, halfX, (offset) => isWater(pools, position[0] + offset, position[2]));
      const south = keepAfloat(along * strength, halfZ, (offset) => isWater(pools, position[0], position[2] + offset));
      if (east.way !== 0 || south.way !== 0) water.push(object, { x: east.way, z: south.way }, its, moment);
      if (east.back === 0 && south.back === 0) return;
      // The bank is firm: whatever pushes from behind, nothing gets any further onto it.
      const { position: [lastX, , lastZ] } = object.state.previous;
      const firm = (back: number, moved: number) => (back === 0 ? 0 : Math.max(0, BACK - (back * moved) / STEP) * back);
      object.carry(east.back * BACK, south.back * BACK);
      object.push(firm(east.back, position[0] - lastX), firm(south.back, position[2] - lastZ));
    };

    return {
      get tide() {
        return state;
      },
      step(moment) {
        const { objects, started } = moment;
        const afloat = objects.filter(isAfloat);
        floating = new Set(afloat.map(({ index }) => index));
        state = read(started, [...floating]);
        for (const object of afloat) drift(object, state, moment);
        if (started) tick += 1;
        water.flow(moment);
      },
    };
  },
});
