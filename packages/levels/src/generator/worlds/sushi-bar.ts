import type { Spot } from '@noshwick/simulation';
import { layBelt, type BeltOptions } from '../belts.ts';
import { cornersOf } from '../lines.ts';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const DISHES = ['salmon nigiri', 'sushi rolls', 'onigiri', 'miso soup', 'plates', 'steamer basket', 'teapot'] as const;
const LARGE = ['tea house', 'sushi counter', 'cooker', 'noodle cart', 'dining table', 'koi pond', 'fish tank', 'low table'] as const;
/** For rooms where no counter belongs. It is the only thing of its Tier, so they end with something else. */
const FURNITURE = LARGE.filter((kind) => kind !== 'sushi counter');

/** Lays a belt and puts dishes on it. */
function belt(plan: Plan, path: readonly Spot[], { speed = 0, ...options }: Omit<BeltOptions, 'plate'> = {}): void {
  layBelt(plan, path, DISHES, { ...options, speed: 1.6 + Math.min(0.8, plan.step.course * 0.05) + speed });
}

const loop = (plan: Plan, area: Area, isReversed: boolean) => belt(plan, cornersOf(area, isReversed), { closed: true, every: 2.9 });

/** Low tables on woven mats, each with something to drink from beside it. */
function tatami(plan: Plan, area: Area): void {
  plan.area('tatami', area);
  const large = plan.step.tiers > 2 ? 'low table' : 'bonsai';
  plan.grid(large, { ...area, width: area.width - 4, depth: area.depth - 3 }, 5.4, 4.6, { keep: 0.8 });
  plan.grid(plan.shuffle(['teapot', 'miso soup', 'lucky cat', 'bonsai']).slice(0, 2), { ...area, x: area.x + 2.7, width: area.width - 6, depth: area.depth - 2 }, 5.4, 2.8, { keep: 0.6 });
}

export const SUSHI_BAR: Recipe = {
  world: 'sushi bar',
  landmark: 'sushi boat',
  ease: 0,
  extras: { 4: ['wall'], 7: ['sorting'], 9: ['sorting', 'weight'] },
  later: [[], ['wall'], ['sorting'], ['weight'], ['sorting', 'weight'], ['bomb']],
  look: 'fence',
  heavy: ['fish crate', 'barrel', 'saucepan'],
  treasure: ['noodle cart', 'koi pond', 'fish tank', 'low table', 'bonsai', 'drinks fridge'],
  fillers: [
    'salmon nigiri', 'sushi rolls', 'onigiri', 'miso soup', 'plates', 'steamer basket', 'teapot', 'soy sauce', 'drinks bottle', 'kitchen roll', 'parcel', 'cabbage', 'fish crate', 'cutlery pot', 'litter bin', 'plant pot', 'watering can', 'lucky cat',
    'barrel', 'bar stool', 'flower tub', 'saucepan', 'paper lantern', 'frying pan', 'bonsai', 'drinks fridge', 'folding screen', 'low table', 'fish tank', 'koi pond', 'dining table', 'noodle cart', 'cooker', 'sushi counter', 'tea house',
  ],
  patterns: [
    {
      name: 'round the counter',
      about: 'One belt goes right round the start with stools on both sides of it. The hole begins behind the counter, and every dish in the house comes past sooner or later.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const ring = { x: 0, z: depth * 0.02, width: width * plan.between(0.46, 0.56), depth: depth * plan.between(0.42, 0.5) };
        loop(plan, ring, plan.chance(0.5));
        plan.showpiece('sushi boat', LARGE, plan.pick([-1, 1]) * width * 0.16, -depth * 0.41);
        walls();
        plan.want(...plan.shuffle(['low table', 'fish tank', 'noodle cart']));
        for (const side of [-1, 1]) {
          for (const out of [-2.4, 2.4]) plan.row(['bar stool', 'bar stool', 'soy sauce'], [-ring.width * 0.36, ring.z + side * (ring.depth / 2 + out)], [ring.width * 0.36, ring.z + side * (ring.depth / 2 + out)], 2.5);
          tatami(plan, { x: side * width * 0.4, z: depth * 0.24, width: width * 0.17, depth: depth * 0.4 });
        }
        plan.row(plan.shuffle(['fish tank', 'drinks fridge', 'folding screen']), [-width * 0.42, -depth * 0.42], [width * 0.42, -depth * 0.42], 5.4);
      },
    },
    {
      name: 'twin belts',
      about: 'Two belts go round on either side of the start, one each way. The aisle between them is the place to choose from, and both bring something new every few seconds.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const z = plan.pick([-0.1, 0.08]) * depth;
        for (const side of [-1, 1]) loop(plan, { x: side * width * 0.26, z, width: width * 0.26, depth: depth * 0.46 }, side < 0);
        plan.showpiece('sushi boat', LARGE, 0, -depth * 0.41);
        walls();
        plan.want(...plan.shuffle(['sushi counter', 'dining table', 'bonsai']));
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['sushi counter', 'dining table', 'low table', 'bonsai']).slice(0, 2), [side * width * 0.26, z - depth * 0.1], [side * width * 0.26, z + depth * 0.1], 5);
          plan.row(['bar stool', 'cutlery pot'], [side * width * 0.09, z - depth * 0.2], [side * width * 0.09, z + depth * 0.2], 2.6);
          plan.row(['paper lantern', 'plant pot'], [side * width * 0.45, -depth * 0.38], [side * width * 0.45, depth * 0.38], 4);
        }
        tatami(plan, { x: 0, z: z > 0 ? -depth * 0.3 : depth * 0.36, width: width * 0.7, depth: depth * 0.16 });
      },
    },
    {
      name: 'long lanes',
      about: 'Straight belts run side by side, each the other way from the one before. The dishes gather at the ends, so the hole can cross the lanes for a little or follow one for a lot.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lanes = plan.step.tiers < 4 ? [-0.22, 0.2] : [-0.31, -0.14, 0.15, 0.32];
        const first = plan.pick([-1, 1]);
        for (const [index, z] of lanes.entries()) {
          const towards = index % 2 === 0 ? first : -first;
          belt(plan, [[-towards * width * 0.36, z * depth], [towards * width * 0.26, z * depth]], { every: 2.7 });
        }
        plan.special.add('sushi counter');
        plan.showpiece('sushi boat', FURNITURE, plan.pick([-1, 1]) * width * 0.2, -depth * 0.43);
        walls();
        plan.want(...plan.shuffle(['noodle cart', 'folding screen', 'drinks fridge']));
        for (const side of [-1, 1]) plan.row(plan.upTo(['noodle cart', 'drinks fridge', 'fish tank', 'bonsai']), [side * width * 0.45, -depth * 0.36], [side * width * 0.45, depth * 0.4], 5);
        plan.row(['bar stool', 'soy sauce', 'teapot'], [-width * 0.34, 0], [width * 0.34, 0], 2.7);
        plan.row(['folding screen', 'plant pot', 'lucky cat'], [-width * 0.38, depth * 0.44], [width * 0.38, depth * 0.44], 3.6);
      },
    },
    {
      name: 'tatami rooms',
      about: 'Mats with low tables fill the corners, and one belt in the middle serves all of them. The small food is on the belt and the large things are in the rooms, so the hole goes to and fro.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const north = plan.pick([-1, 1]);
        loop(plan, { x: 0, z: -north * depth * 0.2, width: width * 0.36, depth: Math.max(8.4, depth * 0.24) }, plan.chance(0.5));
        plan.special.add('sushi counter');
        plan.showpiece('sushi boat', FURNITURE, 0, north * depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['low table', 'folding screen', 'bonsai', 'tea house']));
        for (const x of [-1, 1]) for (const z of [-1, 1]) {
          tatami(plan, { x: x * width * 0.35, z: z * depth * 0.31, width: width * 0.23, depth: depth * 0.27 });
          plan.put('folding screen', x * width * 0.35, z * depth * 0.12, { turn: 0 });
        }
        for (const side of [-1, 1]) plan.row(['paper lantern', 'flower tub', 'lucky cat'], [side * width * 0.42, -depth * 0.05], [side * width * 0.2, -depth * 0.05], 3);
        plan.row(plan.shuffle(['bar stool', 'steamer basket', 'cutlery pot']), [-width * 0.18, north * depth * 0.16], [width * 0.18, north * depth * 0.16], 2.5);
      },
    },
    {
      name: 'the kitchen pass',
      about: 'The kitchen is along the north, and belts bring what it makes down to the tables. Later its stockpots get hot, so the hole eats where the belts end until the kitchen is safe.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('tiles', { x: 0, z: -depth * 0.38, width: width * 0.98, depth: depth * 0.22 });
        const lanes = plan.step.tiers < 4 ? [-0.24, 0.24] : [-0.32, plan.pick([-0.11, 0.11]), 0.32];
        for (const x of lanes) belt(plan, [[x * width, -depth * 0.25], [x * width, depth * plan.between(0.1, 0.2)]], { every: 2.4, speed: -0.2 });
        plan.showpiece('sushi boat', LARGE, plan.pick([-1, 1]) * width * 0.2, -depth * 0.39);
        walls();
        plan.want(...plan.shuffle(['cooker', 'stockpot', 'sushi counter', 'dining table']));
        plan.row(plan.upTo(['cooker', 'stockpot', 'drinks fridge', 'frying pan']), [-width * 0.42, -depth * 0.42], [width * 0.42, -depth * 0.42], 6.4);
        plan.row(['saucepan', 'plates', 'cabbage', 'kitchen roll'], [-width * 0.42, -depth * 0.32], [width * 0.42, -depth * 0.32], 2.9);
        plan.row(plan.upTo(['dining table', 'low table', 'bonsai']), [-width * 0.38, depth * 0.4], [width * 0.38, depth * 0.4], 6.6);
        plan.row(['bar stool', 'soy sauce'], [-width * 0.4, depth * 0.32], [width * 0.4, depth * 0.32], 2.8);
      },
    },
    {
      name: 'koi garden',
      from: 11,
      about: 'Half the floor is a garden of gravel, ponds and bonsai, and the belt goes round the other half. The garden has the large things and nothing moves there, so the belt is for growing first.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const garden = { x: side * width * 0.28, z: depth * 0.05, width: width * 0.4, depth: depth * 0.78 };
        plan.area('gravel', garden);
        loop(plan, { x: -side * width * 0.24, z: 0, width: width * 0.3, depth: depth * 0.6 }, side > 0);
        plan.special.add('sushi counter');
        plan.showpiece('sushi boat', FURNITURE, garden.x, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['koi pond', 'bonsai', 'tea house']));
        const pond = plan.large(['koi pond', 'low table', 'bonsai']);
        for (const [x, z] of [[-0.09, 0.02], [0.1, 0.16], [-0.07, 0.32]] as const) {
          plan.put(pond, garden.x + x * width, z * depth, { gap: 0.6 });
          plan.ring(plan.shuffle(['bonsai', 'plant pot', 'flower tub', 'watering can']).slice(0, 2), garden.x + x * width, z * depth, 4, 7, { start: plan.whole(0, 50) });
        }
        plan.row(['bar stool', 'soy sauce', 'steamer basket'], [-side * width * 0.24, -depth * 0.2], [-side * width * 0.24, depth * 0.2], 2.6);
        plan.row(['paper lantern', 'lucky cat'], [-side * width * 0.44, -depth * 0.4], [-side * width * 0.44, depth * 0.42], 3.8);
      },
    },
    {
      name: 'winding belt',
      from: 31,
      without: ['wall'],
      about: 'One long belt winds back and forth across the whole room. A dish that is missed on one lane can be met on the next, if the hole takes the short way across.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const [x, top] = [width * 0.31 * side, depth * 0.3];
        const middle = Math.max(4.4, depth * 0.12);
        belt(plan, [[-x * 1.15, -top], [x, -top], [x, -middle], [-x, -middle], [-x, middle], [x, middle], [x, top], [-x * 0.6, top]], { every: 2.9 });
        plan.showpiece('sushi boat', LARGE, side * width * 0.1, -depth * 0.43);
        walls();
        plan.want(...plan.shuffle(['sushi counter', 'cooker', 'fish tank', 'low table']));
        for (const edge of [-1, 1]) plan.row(plan.upTo(['sushi counter', 'fish tank', 'noodle cart', 'bonsai']), [edge * width * 0.44, -depth * 0.34], [edge * width * 0.44, depth * 0.38], 6, { turn: 90 });
        for (const z of [-0.21, 0.21]) plan.row(plan.shuffle(['bar stool', 'cutlery pot', 'paper lantern', 'barrel']), [-width * 0.24, z * depth], [width * 0.24, z * depth], 3);
        plan.row(['folding screen', 'low table'], [-width * 0.38, depth * 0.44], [width * 0.38, depth * 0.44], 5.6);
      },
    },
    {
      name: 'four small belts',
      from: 51,
      about: 'Four short belts go round in the quarters of the room, each with its own dishes. None has much, so the hole makes a tour and comes back when a belt has filled its near side again.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const far = plan.between(0.25, 0.28);
        for (const x of [-1, 1]) for (const z of [-1, 1]) loop(plan, { x: x * width * far, z: z * depth * 0.25, width: width * 0.22, depth: depth * 0.23 }, x * z > 0);
        plan.special.add('sushi counter');
        plan.showpiece('sushi boat', FURNITURE, plan.pick([-1, 1]) * width * 0.03, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['dining table', 'koi pond', 'folding screen']));
        for (const x of [-1, 1]) for (const z of [-1, 1]) plan.put(plan.large(['fish tank', 'bonsai']), x * width * far, z * depth * 0.25);
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['dining table', 'folding screen', 'drinks fridge']), [side * width * 0.13, 0], [side * width * 0.43, 0], 5);
          plan.row(['paper lantern', 'plant pot', 'barrel'], [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.4], 4);
        }
        plan.row(['lucky cat', 'bar stool', 'flower tub'], [0, depth * 0.12], [0, depth * 0.43], 2.6);
      },
    },
    {
      name: 'pinwheel',
      from: 71,
      about: 'Four belts start near the middle and run outwards, each to another side. Everything is on its way out from the start, so the hole follows a belt and comes back along the next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const way = plan.pick([-1, 1]);
        const [nearX, nearZ] = [width * 0.13, depth * 0.15];
        belt(plan, [[-way * width * 0.06, -nearZ], [way * width * 0.36, -nearZ]], { every: 2.4 });
        belt(plan, [[way * width * 0.06, nearZ], [-way * width * 0.36, nearZ]], { every: 2.4 });
        belt(plan, [[-way * nearX, -nearZ * 1.2], [-way * nearX, -depth * 0.37]], { every: 2.2 });
        belt(plan, [[way * nearX, nearZ * 1.2], [way * nearX, depth * 0.37]], { every: 2.2 });
        plan.special.add('sushi counter');
        plan.showpiece('sushi boat', FURNITURE, way * width * 0.26, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['tea house', 'noodle cart', 'low table', 'fish tank']));
        tatami(plan, { x: -way * width * 0.33, z: -depth * 0.28, width: width * 0.24, depth: depth * 0.3 });
        tatami(plan, { x: way * width * 0.33, z: depth * 0.3, width: width * 0.24, depth: depth * 0.28 });
        plan.grid(plan.upTo(['noodle cart', 'koi pond', 'bonsai']), { x: -way * width * 0.28, z: depth * 0.34, width: width * 0.2, depth: depth * 0.14 }, 5.4, 5);
        for (const side of [-1, 1]) plan.row(['bar stool', 'paper lantern', 'steamer basket'], [side * width * 0.2, 0], [side * width * 0.44, 0], 3);
      },
    },
  ],
  finish(plan) {
    // The hot stockpots of the designed Level 8 come back only after it.
    if (plan.step.course > 8 && plan.count('stockpot') > 0) plan.mechanics.push({ type: 'heat', kinds: ['stockpot'], first: 8, warning: 2, hot: 4, cool: 8, stagger: 3 });
  },
  dress(plan) {
    plan.surface = 'boards';
    plan.backdrop(['sushi bar wall'], 'north', { beyond: 0.6 });
    for (const side of ['west', 'east'] as const) plan.backdrop(['paper lantern'], side, { beyond: 0.9, apart: 13 });
  },
};
