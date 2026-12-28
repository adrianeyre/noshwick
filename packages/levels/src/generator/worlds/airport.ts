import type { Spot } from '@noshwick/simulation';
import { layBelt, type BeltOptions } from '../belts.ts';
import { cornersOf } from '../lines.ts';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LUGGAGE = ['suitcase', 'holdall', 'rucksack', 'trunk', 'hat box', 'cat carrier', 'guitar case', 'cabin case'] as const;
const LARGE = ['light aircraft', 'helicopter', 'airport fire engine', 'fuel tanker', 'jet engine', 'passenger steps', 'departures board', 'luggage cart', 'baggage tug'] as const;

/** Lays a belt and puts luggage on it. */
function belt(plan: Plan, path: readonly Spot[], { speed = 0, ...options }: Omit<BeltOptions, 'plate'> = {}): void {
  layBelt(plan, path, LUGGAGE, { ...options, speed: 1.7 + Math.min(0.9, plan.step.course * 0.05) + speed });
}

const loop = (plan: Plan, area: Area, isReversed: boolean) => belt(plan, cornersOf(area, isReversed), { closed: true, every: 3.2 });

/** Seats in rows, all looking the same way. */
function lounge(plan: Plan, area: Area): void {
  plan.area('carpet', area);
  plan.grid('airport seats', { ...area, width: area.width - 3.4, depth: area.depth - 1.8 }, 4.4, 3.4, { keep: 0.8 });
}

export const AIRPORT: Recipe = {
  world: 'airport',
  landmark: 'aeroplane',
  ease: -0.02,
  extras: { 3: ['wall'], 4: ['gate', 'wall'], 7: ['gate', 'wall'], 9: ['sorting'] },
  later: [[], ['wall'], ['wall', 'gate'], ['sorting'], ['weight'], ['wall', 'gate']],
  look: 'fence',
  keys: ['passport'],
  heavy: ['trunk', 'luggage scanner', 'check in desk'],
  treasure: ['luggage cart', 'baggage tug', 'luggage scanner', 'luggage trolley', 'airport seats'],
  fillers: [
    'suitcase', 'holdall', 'rucksack', 'queue post', 'check in kiosk', 'hat box', 'parcel', 'litter bin', 'teddy bear', 'drinks bottle', 'cabin case', 'traffic cone', 'wet floor sign', 'books', 'aircraft wheel', 'wheel chock', 'trunk',
    'airport seats', 'luggage trolley', 'airport sign', 'windsock', 'propeller', 'security arch', 'luggage cart', 'baggage tug', 'luggage scanner', 'check in desk', 'radar', 'passenger steps', 'departures board', 'jet engine', 'helicopter', 'fuel tanker', 'airport fire engine', 'light aircraft',
  ],
  patterns: [
    {
      name: 'carousels',
      about: 'Two carousels turn on either side of the start. Waiting at one place lets the luggage come to the hole, and the middle of each loop is a good place to wait.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [wide, deep] = [width * 0.26, depth * 0.42];
        for (const side of [-1, 1]) loop(plan, { x: side * width * 0.25, z: -depth * 0.1, width: wide, depth: deep }, side < 0);
        plan.showpiece('aeroplane', LARGE, 0, -depth * 0.41);
        walls();
        plan.want('luggage trolley', 'departures board', 'luggage scanner');
        for (const side of [-1, 1]) plan.row(['parcel', 'teddy bear', 'litter bin'], [side * width * 0.25, -depth * 0.24], [side * width * 0.25, depth * 0.04], 2.6);
        plan.row('luggage trolley', [-width * 0.36, depth * 0.24], [width * 0.36, depth * 0.24], 4.4);
        lounge(plan, { x: 0, z: depth * 0.38, width: width * 0.7, depth: depth * 0.16 });
        plan.row(['queue post', 'cabin case'], [0, -depth * 0.3], [0, depth * 0.2], 2.6);
      },
    },
    {
      name: 'sorting hall',
      about: 'Long belts run side by side, each the other way from the one beside it. Luggage piles up at both ends, and the hole can ride along or cross against the flow.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        for (const side of [-1, 1]) plan.area('paving', { x: side * width * 0.45, z: 0, width: width * 0.1, depth });
        plan.area('carpet', { x: 0, z: 0, width: width * 0.66, depth: Math.max(3.4, depth * 0.09) });
        const belts = plan.step.tiers < 4 ? [-0.24, 0.2] : [-0.3, -0.12, 0.14, 0.32];
        for (const [index, z] of belts.entries()) {
          const towards = index % 2 === 0 ? 1 : -1;
          belt(plan, [[-towards * width * 0.36, z * depth], [towards * width * 0.27, z * depth]], { every: 2.9 });
        }
        plan.showpiece('aeroplane', LARGE, plan.pick([-1, 1]) * width * 0.12, -depth * 0.43);
        walls();
        plan.want('luggage scanner', 'luggage cart', 'baggage tug');
        for (const side of [-1, 1]) plan.row(plan.upTo(['luggage scanner', 'luggage cart', 'baggage tug', 'luggage trolley']), [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.42], 5, { turn: 90 });
        plan.row(['trunk', 'parcel', 'hat box'], [-width * 0.3, 0], [width * 0.3, 0], 2.8);
        plan.row(['wet floor sign', 'litter bin', 'queue post'], [-width * 0.36, depth * 0.44], [width * 0.36, depth * 0.44], 3);
      },
    },
    {
      name: 'baggage reclaim',
      without: ['gate'],
      about: 'One great carousel goes right round the start, and two short belts keep it filled. The hole begins inside the ring, and everything it needs goes past.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const ring = { x: 0, z: 0, width: width * 0.54, depth: depth * 0.5 };
        plan.area('carpet', { x: 0, z: 0, width: ring.width * 0.76, depth: ring.depth * 0.72 });
        for (const side of [-1, 1]) plan.area('paving', { x: side * width * 0.42, z: 0, width: width * 0.16, depth });
        loop(plan, ring, plan.chance(0.5));
        const from = depth / 2 - 3.2;
        belt(plan, [[-ring.width * 0.2, -from], [-ring.width * 0.2, -ring.depth / 2]], { every: 2.4, joins: true, speed: -0.2 });
        belt(plan, [[ring.width * 0.2, from], [ring.width * 0.2, ring.depth / 2]], { every: 2.4, joins: true, speed: -0.2 });
        plan.showpiece('aeroplane', LARGE, width * 0.38, -depth * 0.36);
        walls();
        plan.want('airport seats', 'luggage trolley', 'check in desk');
        plan.ring(['airport seats', 'litter bin'], 0, 0, Math.min(ring.width, ring.depth) * 0.29, 8, { face: 'out' });
        for (const side of [-1, 1]) {
          plan.row(['luggage trolley', 'check in kiosk'], [side * width * 0.4, -depth * 0.2], [side * width * 0.4, depth * 0.36], 3.8);
          plan.row(plan.upTo(['check in desk', 'security arch', 'airport sign']), [side * width * 0.2, side * depth * 0.42], [side * width * 0.42, side * depth * 0.42], 4.6);
        }
      },
    },
    {
      name: 'out on the apron',
      about: 'Aircraft and vehicles are parked in the open, and a belt brings luggage out to them from the terminal. The food is by the belt and the prizes are far from it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        plan.area('apron', { x: 0, z: -depth * 0.16, width: width * 0.96, depth: depth * 0.6 });
        plan.path('taxiway', 7, [[-width * 0.6, -depth * 0.2], [width * 0.6, -depth * 0.2]]);
        belt(plan, [[side * width * 0.4, depth * 0.38], [side * width * 0.4, depth * 0.2], [-side * width * 0.24, depth * 0.2]], { every: 2.5 });
        plan.showpiece('aeroplane', LARGE, -side * width * 0.32, -depth * 0.36);
        walls();
        plan.want('helicopter', 'jet engine', 'passenger steps', 'propeller', 'luggage cart');
        const parked = plan.upTo(['helicopter', 'jet engine', 'fuel tanker', 'passenger steps', 'luggage cart', 'propeller', 'windsock']);
        plan.row(parked.slice(0, 4), [-width * 0.38, -depth * 0.2], [width * 0.38, -depth * 0.2], 8.4);
        plan.row(parked.slice(2, 6), [-width * 0.3, -depth * 0.38], [width * 0.38, -depth * 0.38], 8.4);
        for (const z of [-0.1, -0.29]) plan.row(['wheel chock', 'aircraft wheel', 'traffic cone'], [-width * 0.42, z * depth], [width * 0.42, z * depth], 3);
        plan.row(['luggage trolley', 'cabin case', 'trunk'], [-width * 0.36, depth * 0.38], [width * 0.3, depth * 0.38], 3.4);
      },
    },
    {
      name: 'the long queue',
      without: ['gate'],
      about: 'A single belt winds back and forth between rows of posts and desks. Following it from the start gathers everything once, and stepping across a bend catches it twice.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const [x, top] = [width * 0.3 * side, depth * 0.3];
        const middle = Math.max(4.4, depth * 0.13);
        for (const each of [-1, 1]) {
          plan.area('carpet', { x: 0, z: (each * (top + middle)) / 2, width: width * 0.52, depth: Math.max(2.4, top - middle - 3) });
          plan.area('paving', { x: 0, z: each * depth * 0.44, width, depth: depth * 0.12 });
        }
        belt(plan, [[-x * 1.2, -top], [x, -top], [x, -middle], [-x, -middle], [-x, middle], [x, middle], [x, top], [-x * 0.6, top]], { every: 3 });
        plan.showpiece('aeroplane', LARGE, -side * width * 0.38, -depth * 0.43);
        walls();
        plan.want('check in desk', 'security arch', 'departures board', 'check in kiosk');
        for (const each of [-1, 1]) {
          plan.row(['queue post', 'cabin case', 'queue post', 'rucksack'], [-width * 0.24, (each * (top + middle)) / 2], [width * 0.24, (each * (top + middle)) / 2], 2.4);
          plan.row(plan.upTo(['check in desk', 'departures board', 'luggage scanner', 'security arch']), [-width * 0.4, each * depth * 0.44], [width * 0.4, each * depth * 0.44], 5.6);
          plan.row(['airport sign', 'check in kiosk', 'litter bin'], [each * width * 0.44, -depth * 0.3], [each * width * 0.44, depth * 0.34], 4);
        }
        plan.row(['hat box', 'parcel'], [-width * 0.2, 0], [width * 0.2, 0], 2.8);
      },
    },
    {
      name: 'pinwheel',
      from: 11,
      about: 'Four belts run round the start like the sails of a windmill, each ending where the next begins. Luggage is thrown out at every corner, and the hole goes round to meet it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [x, z] = [width * 0.33, depth * 0.31];
        const way = plan.pick([-1, 1]);
        const corners: readonly Spot[] = [[-way * x, -z], [way * x, -z], [way * x, z], [-way * x, z]];
        for (const [index, [fromX, fromZ]] of corners.entries()) {
          const [toX, toZ] = corners[(index + 1) % 4]!;
          const at = (share: number): Spot => [fromX + (toX - fromX) * share, fromZ + (toZ - fromZ) * share];
          belt(plan, [at(0.08), at(0.62)], { every: 2.5 });
        }
        plan.showpiece('aeroplane', LARGE, -way * width * 0.08, -depth * 0.43);
        walls();
        plan.want('luggage scanner', 'check in desk', 'luggage trolley');
        lounge(plan, { x: 0, z: 0, width: width * 0.4, depth: depth * 0.28 });
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['check in desk', 'luggage scanner', 'luggage cart', 'airport sign']), [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.4], 5.4, { turn: 90 });
          plan.row(['litter bin', 'parcel', 'queue post'], [-width * 0.36, side * depth * 0.44], [width * 0.36, side * depth * 0.44], 3);
        }
      },
    },
    {
      name: 'the long loop',
      from: 31,
      about: 'One thin loop runs almost the whole width of the hall, with seats on one side and vehicles on the other. The luggage takes a while to come round, so the far side is worth the walk.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const up = plan.pick([-1, 1]);
        const area = { x: 0, z: up * depth * 0.23, width: width * 0.8, depth: Math.max(8, depth * 0.17) };
        loop(plan, area, plan.chance(0.5));
        plan.showpiece('aeroplane', LARGE, plan.pick([-1, 1]) * width * 0.3, -up * depth * 0.36);
        walls();
        plan.want('airport seats', 'baggage tug', 'departures board', 'luggage cart');
        for (const x of [-0.27, 0, 0.27]) lounge(plan, { x: x * width, z: -up * depth * 0.12, width: width * 0.22, depth: depth * 0.17 });
        plan.row(plan.upTo(['baggage tug', 'luggage cart', 'fuel tanker', 'passenger steps', 'jet engine']), [-width * 0.42, -up * depth * 0.33], [width * 0.42, -up * depth * 0.33], 7.6, { turn: 90 });
        plan.row(['luggage trolley', 'check in kiosk', 'trunk'], [-width * 0.42, up * depth * 0.42], [width * 0.42, up * depth * 0.42], 4);
        plan.row(['teddy bear', 'books', 'drinks bottle', 'parcel'], [-width * 0.4, up * depth * 0.05], [width * 0.4, up * depth * 0.05], 2.8);
        for (const side of [-1, 1]) plan.row(['airport sign', 'queue post'], [side * width * 0.46, -depth * 0.36], [side * width * 0.46, depth * 0.36], 4.4);
      },
    },
    {
      name: 'three reclaims',
      from: 51,
      about: 'Three small carousels stand in a triangle, and no two turn the same way at the same place. The hole can clear one while the others fill the floor with things it will want next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [wide, deep] = [Math.max(9.4, width * 0.23), Math.max(9, depth * 0.23)];
        const up = plan.pick([-1, 1]);
        const spots = [[-0.28, -0.2 * up], [0.28, -0.2 * up], [0, 0.27 * up]] as const;
        for (const [x, z] of spots) plan.area('carpet', { x: x * width, z: z * depth, width: wide + 5, depth: deep + 5 });
        plan.area('paving', { x: 0, z: -up * depth * 0.45, width, depth: depth * 0.1 });
        for (const [index, [x, z]] of spots.entries()) loop(plan, { x: x * width, z: z * depth, width: wide, depth: deep }, index % 2 === 0);
        plan.showpiece('aeroplane', LARGE, width * 0.36, up * depth * 0.36);
        walls();
        plan.want('departures board', 'luggage scanner', 'security arch', 'luggage trolley');
        for (const [x, z] of spots) plan.heap(['hat box', 'teddy bear', 'litter bin'], x * width, z * depth, 2.4, 3);
        for (const side of [-1, 1]) {
          plan.grid(plan.upTo(['luggage trolley', 'security arch', 'check in desk']), { x: side * width * 0.32, z: up * depth * 0.24, width: width * 0.18, depth: depth * 0.24 }, 5, 4.6, { keep: 0.8 });
          plan.row(['cabin case', 'queue post', 'wet floor sign'], [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.4], 3.2);
        }
        plan.row(['queue post', 'books'], [0, -up * depth * 0.4], [0, -up * depth * 0.1], 2.4);
        plan.row(['airport seats', 'departures board'], [-width * 0.4, -up * depth * 0.42], [width * 0.4, -up * depth * 0.42], 5.6);
      },
    },
    {
      name: 'transfers',
      from: 71,
      about: 'Two belts come in from the sides, turn towards each other and run down past the start together. The middle is rich but narrow, and stepping out of it means going round a belt.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [out, inner, top] = [width * 0.42, Math.max(5.4, width * 0.13), depth * 0.32];
        plan.area('carpet', { x: 0, z: -depth * 0.03, width: 2 * inner - 3, depth: depth * 0.6 });
        for (const side of [-1, 1]) plan.area('paving', { x: side * width * 0.33, z: -depth * 0.02, width: width * 0.24, depth: depth * 0.42 });
        for (const side of [-1, 1]) belt(plan, [[side * out, -top], [side * inner, -top], [side * inner, depth * 0.26]], { every: 2.7 });
        plan.showpiece('aeroplane', LARGE, plan.pick([-1, 1]) * width * 0.34, depth * 0.28);
        walls();
        plan.want('helicopter', 'luggage cart', 'check in desk', 'jet engine');
        plan.row(['suitcase', 'parcel', 'teddy bear'], [0, -depth * 0.26], [0, depth * 0.24], 2.6);
        for (const side of [-1, 1]) {
          plan.grid(plan.upTo(['airport seats', 'luggage cart', 'luggage scanner', 'check in desk']), { x: side * width * 0.32, z: -depth * 0.02, width: width * 0.2, depth: depth * 0.36 }, 5.4, 4.8, { keep: 0.8 });
          plan.row(['trunk', 'cabin case', 'litter bin'], [side * width * 0.22, -depth * 0.2], [side * width * 0.22, depth * 0.38], 3);
        }
        plan.row(plan.upTo(['departures board', 'security arch', 'baggage tug']), [-width * 0.4, -depth * 0.43], [width * 0.4, -depth * 0.43], 6);
        plan.row(['queue post', 'wet floor sign', 'check in kiosk'], [-width * 0.42, depth * 0.44], [width * 0.42, depth * 0.44], 3.4);
      },
    },
  ],
  dress(plan) {
    const { width, depth } = plan.step;
    plan.surface = 'terrazzo';
    plan.backdrop(['terminal wall'], 'north', { beyond: 0.5 });
    plan.stand('control tower', width / 2 + 7, -depth / 2 - 3);
    plan.stand('hangar', -width / 2 - 7, -depth / 2 - 2);
    plan.stand('light aircraft', width / 2 + 6, -depth * 0.2, -70);
    plan.stand('fuel tanker', -width / 2 - 6, -depth * 0.16, 15);
    plan.stand('windsock', -width / 2 - 3, depth * 0.18);
    for (const z of [0.3, 0.4]) plan.stand('traffic cone', width / 2 + 1.6, z * depth);
  },
};
