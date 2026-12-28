import type { Spot } from '@noshwick/simulation';
import { cornersOf, putAlong } from '../lines.ts';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['reef arch', 'submarine', 'reef shark', 'dolphin', 'manta ray', 'sea turtle', 'staghorn coral', 'fan coral'] as const;
const CORALS = ['staghorn coral', 'fan coral', 'brain coral', 'tube sponge'] as const;
const SWIMMERS = ['reef shark', 'dolphin', 'manta ray', 'sea turtle', 'octopus'] as const;
/** What a current takes along. */
const DRIFTERS = ['clownfish', 'angelfish', 'jellyfish', 'seahorse', 'pufferfish', 'starfish'] as const;

interface Stream {
  readonly path: readonly Spot[];
  readonly closed?: boolean;
  readonly corner?: number;
  readonly width?: number;
}

const round = (value: number) => Math.round(value * 100) / 100 + 0;

/** Starts the currents of a Level, with light things already on their way in each of them. */
function flow(plan: Plan, streams: readonly Stream[], every = 3.4): void {
  const { course } = plan.step;
  plan.mechanics.push({
    type: 'current',
    streams: streams.map(({ path, closed = false, corner = 6, width = 5 }) => ({ path: path.map(([x, z]): [number, number] => [round(x), round(z)]), ...(closed ? { closed } : {}), corner, width })),
    speed: Math.round((1.5 + Math.min(0.9, course / 50)) * 10) / 10,
    heaviest: Math.round(18 + Math.min(32, course)),
  });
  const drifters = plan.shuffle(DRIFTERS);
  plan.want(drifters[0]!);
  for (const [index, { path, closed = false, corner = 6 }] of streams.entries()) putAlong(plan, path, corner, closed, [drifters[index % 6]!, drifters[(index + 1) % 6]!, drifters[(index + 3) % 6]!], every, closed ? {} : { from: 1, until: 2 });
}

const whirl = (area: Area, isReversed: boolean): Stream => ({ path: cornersOf(area, isReversed), closed: true, corner: Math.min(area.width, area.depth) / 2 });

/** A bed of corals, with small life between them. */
function bed(plan: Plan, { x, z, width, depth }: Area): void {
  const corals = plan.shuffle(plan.upTo(CORALS));
  plan.grid(corals.slice(0, 2), { x, z, width: width - 3, depth: depth - 3 }, 5.2, 4.6, { keep: 0.75 });
  plan.grid(plan.shuffle(['sea urchin', 'seashell', 'crab', 'starfish']).slice(0, 2), { x: x + 2.6, z, width: width - 4, depth: depth - 2 }, 5.2, 2.4, { keep: 0.5 });
}

export const CORAL_REEF: Recipe = {
  world: 'coral reef',
  landmark: 'shipwreck',
  ease: 0,
  extras: { 4: ['sorting'], 7: ['bomb'], 9: ['weight'] },
  later: [[], ['sorting'], ['bomb'], ['weight'], ['sorting', 'weight'], ['wall']],
  look: 'stone',
  heavy: ['anchor', 'treasure chest', 'barrel'],
  treasure: ['staghorn coral', 'treasure chest', 'octopus', 'brain coral', 'trunk', 'amphora'],
  fillers: [
    'seashell', 'seahorse', 'starfish', 'crab', 'sea urchin', 'angelfish', 'lobster pot', 'amphora', 'barrel', 'jellyfish', 'trunk', 'clownfish', 'pufferfish', 'tube sponge', 'brain coral', 'anchor', 'treasure chest', 'octopus',
    'fan coral', 'staghorn coral', 'sea turtle', 'manta ray', 'dolphin', 'reef shark', 'reef arch', 'submarine',
  ],
  patterns: [
    {
      name: 'the great whirl',
      about: 'One current goes right round the start and never ends. Whatever is in it comes past again and again, so the hole can wait in one place and let the shoals swim in.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const ring = { x: 0, z: plan.pick([-0.03, 0.03]) * depth, width: width * plan.between(0.54, 0.64), depth: depth * plan.between(0.5, 0.58) };
        flow(plan, [whirl(ring, plan.chance(0.5))]);
        plan.showpiece('shipwreck', LARGE, plan.pick([-1, 1]) * width * 0.16, -depth * 0.41);
        walls();
        plan.want(...plan.shuffle(['octopus', 'staghorn coral', 'sea turtle']));
        plan.ring(plan.shuffle(plan.upTo(CORALS)), 0, ring.z, Math.min(ring.width, ring.depth) * 0.27, 7, { start: plan.whole(0, 50) });
        for (const side of [-1, 1]) {
          plan.row(plan.shuffle(plan.upTo(['reef arch', 'staghorn coral', 'fan coral', 'brain coral'])), [side * width * 0.43, -depth * 0.36], [side * width * 0.43, depth * 0.36], 5.6, { turn: 90 });
          plan.row(['seashell', 'crab', 'amphora'], [-width * 0.34, side * depth * 0.43], [width * 0.34, side * depth * 0.43], 3);
        }
      },
    },
    {
      name: 'twin whirls',
      about: 'A current goes round on either side, one each way, and the two run side by side up the middle. The hole sits between them, where both bring what they have.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const z = plan.pick([-0.08, 0.08]) * depth;
        const isUp = plan.chance(0.5);
        flow(plan, [-1, 1].map((side) => whirl({ x: side * width * 0.27, z, width: width * 0.32, depth: depth * 0.48 }, (side < 0) === isUp)));
        plan.showpiece('shipwreck', LARGE, 0, -depth * 0.42);
        walls();
        plan.want(...plan.shuffle(['treasure chest', 'manta ray', 'brain coral']));
        for (const side of [-1, 1]) {
          plan.put(plan.large(['reef arch', 'staghorn coral', 'brain coral'], 2), side * width * 0.27, z);
          plan.ring(['treasure chest', 'sea urchin'], side * width * 0.27, z, 4.2, 6, { face: 'out', start: plan.whole(0, 59) });
        }
        plan.row(plan.upTo(SWIMMERS), [-width * 0.4, z < 0 ? depth * 0.34 : -depth * 0.32], [width * 0.4, z < 0 ? depth * 0.34 : -depth * 0.32], 5.6);
        plan.row(['tube sponge', 'lobster pot', 'barrel'], [-width * 0.42, depth * 0.44], [width * 0.42, depth * 0.44], 3.6);
      },
    },
    {
      name: 'the long river',
      about: 'A single current winds from one side to the other in wide bends. Everything light ends up where it ends, so the hole can chase it down the stream or go ahead and wait.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const up = plan.pick([-1, 1]);
        flow(plan, [{ path: [[-side * width * 0.44, -up * depth * 0.36], [-side * width * 0.2, -up * depth * 0.14], [-side * width * 0.04, up * depth * 0.18], [side * width * 0.2, up * depth * 0.2], [side * width * 0.28, -up * depth * 0.12], [side * width * 0.42, -up * depth * 0.3]], corner: 7, width: 5.4 }], 2.8);
        plan.showpiece('shipwreck', LARGE, side * width * 0.06, -depth * 0.41);
        walls();
        plan.want(...plan.shuffle(['dolphin', 'octopus', 'fan coral']));
        bed(plan, { x: -side * width * 0.32, z: up * depth * 0.28, width: width * 0.28, depth: depth * 0.32 });
        bed(plan, { x: side * width * 0.08, z: -up * depth * 0.24, width: width * 0.22, depth: depth * 0.24 });
        plan.row(plan.upTo(SWIMMERS), [side * width * 0.42, -depth * 0.12], [side * width * 0.42, depth * 0.4], 5.4, { turn: 90 });
        plan.row(['amphora', 'trunk', 'seashell'], [-width * 0.2, up * depth * 0.42], [width * 0.36, up * depth * 0.42], 3);
      },
    },
    {
      name: 'crossing currents',
      about: 'Two currents cross ahead of the start, and shoals that come from both sides mix where they meet. That is the busiest place in the reef, and it never stays the same for long.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const up = plan.pick([-1, 1]);
        flow(plan, [-1, 1].map((side) => ({ path: [[side * width * 0.42, -up * depth * 0.34], [side * width * 0.12, up * depth * -0.24], [-side * width * 0.12, up * depth * 0.2], [-side * width * 0.4, up * depth * 0.32]], corner: 7 })), 2.8);
        plan.showpiece('shipwreck', LARGE, 0, up > 0 ? -depth * 0.41 : -depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['sea turtle', 'pufferfish', 'staghorn coral', 'treasure chest']));
        for (const side of [-1, 1]) {
          bed(plan, { x: side * width * 0.37, z: 0, width: width * 0.2, depth: depth * 0.36 });
          plan.row(['lobster pot', 'crab', 'barrel'], [side * width * 0.1, up * depth * 0.42], [side * width * 0.44, up * depth * 0.43], 3);
        }
        plan.row(plan.upTo(['reef arch', 'treasure chest', 'octopus', 'anchor']), [-width * 0.22, up * depth * 0.32], [width * 0.22, up * depth * 0.32], 5);
      },
    },
    {
      name: 'coral gardens',
      about: 'Corals grow in four thick beds, and currents run through the lanes between them. The beds stay as they are, so the hole clears one at a time and catches what drifts by on the way.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const way = plan.pick([-1, 1]);
        const z = way * depth * plan.between(0.04, 0.09);
        flow(plan, [
          { path: [[-way * width * 0.44, z], [way * width * 0.44, z]], width: 4.4 },
          { path: [[plan.pick([-0.02, 0.02]) * width, -way * depth * 0.4], [0, way * depth * 0.4]], width: 4.4 },
        ], 3);
        plan.showpiece('shipwreck', LARGE, plan.pick([-1, 1]) * width * 0.13, -depth * 0.41);
        walls();
        plan.want(...plan.shuffle(['staghorn coral', 'fan coral', 'brain coral', 'reef arch']));
        for (const x of [-1, 1]) for (const side of [-1, 1]) {
          bed(plan, { x: x * width * 0.28, z: side * depth * 0.28, width: width * 0.34, depth: depth * 0.32 });
          plan.put(plan.large(SWIMMERS, 3), x * width * 0.43, side * depth * 0.2, { turn: 90 });
        }
      },
    },
    {
      name: 'treasure trench',
      from: 11,
      about: 'Chests, jars and anchors lie in a line along the bottom, with a current on each side of it that runs the other way. The treasure is too heavy to drift, so only the food has to be caught.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const up = plan.pick([-1, 1]);
        const lane = depth * plan.between(0.2, 0.25);
        flow(plan, [-1, 1].map((side) => ({ path: [[-side * width * 0.44, side * lane * 1.2], [0, side * lane * 0.86], [side * width * 0.42, side * lane * 1.2]], corner: 9 })), 3);
        plan.showpiece('shipwreck', LARGE, plan.pick([-1, 1]) * width * 0.3, 0);
        walls();
        plan.want(...plan.shuffle(['treasure chest', 'anchor', 'submarine', 'trunk']));
        plan.row(plan.shuffle(plan.upTo(['treasure chest', 'amphora', 'anchor', 'trunk'])), [-width * 0.4, 0], [width * 0.4, 0], 3.6);
        plan.row(['barrel', 'amphora'], [-width * 0.36, up * depth * 0.07], [width * 0.36, up * depth * 0.07], 3.2, { keep: 0.7 });
        plan.row(plan.shuffle(plan.upTo(CORALS)), [-width * 0.42, up * depth * 0.4], [width * 0.42, up * depth * 0.4], 5.4);
        plan.row(plan.upTo(SWIMMERS), [-width * 0.38, -up * depth * 0.4], [width * 0.38, -up * depth * 0.4], 6);
      },
    },
    {
      name: 'the lagoon',
      from: 31,
      about: 'A small whirl turns round the start and two currents pass by outside it. What the whirl holds is easy, and the hole leaves it only when it has grown enough for the large swimmers beyond.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const way = plan.pick([-1, 1]);
        const inner = { x: 0, z: 0, width: width * 0.36, depth: depth * 0.38 };
        flow(plan, [
          whirl(inner, way > 0),
          ...[-1, 1].map((side) => ({ path: [[side * width * 0.3, -way * depth * 0.42], [side * width * 0.36, 0], [side * width * 0.3, way * depth * 0.4]], corner: 9, width: 4.6 }) satisfies Stream),
        ], 3.2);
        plan.showpiece('shipwreck', LARGE, 0, -depth * 0.39);
        walls();
        plan.want(...plan.shuffle(['manta ray', 'reef shark', 'dolphin', 'octopus']));
        plan.ring(plan.upTo(['brain coral', 'tube sponge', 'fan coral']), 0, 0, Math.min(inner.width, inner.depth) * 0.27, 6, { start: plan.whole(0, 59) });
        for (const side of [-1, 1]) {
          plan.row(plan.shuffle(plan.upTo(SWIMMERS)), [side * width * 0.45, -depth * 0.36], [side * width * 0.45, depth * 0.36], 5.6);
          plan.row(plan.shuffle(['seashell', 'lobster pot', 'trunk', 'starfish']), [-width * 0.22, side * depth * 0.3], [width * 0.22, side * depth * 0.3], 2.8);
        }
        bed(plan, { x: 0, z: depth * 0.4, width: width * 0.44, depth: depth * 0.14 });
      },
    },
    {
      name: 'opposite lanes',
      from: 51,
      about: 'Currents run straight across the reef in lanes, each the other way from the next. Light things gather at both sides by turns, and the hole crosses from end to end to be where the most is.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const first = plan.pick([-1, 1]);
        const lanes = [-0.3, -0.1, 0.12, 0.32];
        flow(plan, lanes.map((z, index) => ({ path: [[(index % 2 === 0 ? -first : first) * width * 0.43, z * depth], [(index % 2 === 0 ? first : -first) * width * 0.4, z * depth]], width: 4 })), 4.2);
        plan.showpiece('shipwreck', LARGE, plan.pick([-1, 1]) * width * 0.22, -depth * 0.42);
        walls();
        plan.want(...plan.shuffle(['reef arch', 'staghorn coral', 'sea turtle', 'anchor']));
        for (const [index, z] of [-0.2, 0.01, 0.22].entries()) plan.row(plan.shuffle(plan.upTo([...CORALS, 'anchor', 'treasure chest'])).slice(0, 3), [-width * 0.42, z * depth], [width * 0.42, z * depth], 5.4 + index * 0.6);
        plan.row(plan.upTo(['reef arch', 'sea turtle', 'octopus']), [-width * 0.36, depth * 0.43], [width * 0.36, depth * 0.43], 7);
      },
    },
    {
      name: 'the delta',
      from: 71,
      about: 'Three currents set off from one place and part, each to another side. Whatever is missed at the source is spread over the whole reef a moment later, so it pays to start there.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const from: Spot = [side * width * 0.4, -depth * 0.3];
        flow(plan, [
          { path: [from, [0, -depth * 0.26], [-side * width * 0.42, -depth * 0.34]], corner: 8 },
          { path: [from, [side * width * 0.14, -depth * 0.12], [-side * width * 0.4, depth * 0.1]], corner: 8 },
          { path: [from, [side * width * 0.3, depth * 0.06], [side * width * 0.04, depth * 0.38]], corner: 8 },
        ], 2.9);
        plan.showpiece('shipwreck', LARGE, -side * width * 0.2, -depth * 0.41);
        walls();
        plan.want(...plan.shuffle(['dolphin', 'reef shark', 'treasure chest', 'fan coral']));
        bed(plan, { x: -side * width * 0.28, z: depth * 0.34, width: width * 0.34, depth: depth * 0.24 });
        bed(plan, { x: side * width * 0.38, z: depth * 0.28, width: width * 0.18, depth: depth * 0.36 });
        plan.row(plan.shuffle(plan.upTo(SWIMMERS)), [-side * width * 0.42, -depth * 0.12], [side * width * 0.06, -depth * 0.12], 6);
        plan.row(['amphora', 'barrel', 'crab'], [-side * width * 0.16, depth * 0.17], [side * width * 0.12, depth * 0.2], 2.8);
      },
    },
  ],
  dress(plan) {
    plan.surface = 'seabed';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['reef wall'], side, { beyond: 0.5, apart: -0.2 });
  },
};
