import type { Spot } from '@noshwick/simulation';
import { flood } from '../lines.ts';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['roundhouse', 'mammoth', 'giant deer', 'woolly rhino', 'painted rock', 'hide tent', 'dugout canoe', 'hide rack', 'spear rack'] as const;
const BOULDERS = ['boulder small', 'boulder medium', 'boulder large'] as const;
const ANIMALS = ['mammoth', 'giant deer', 'woolly rhino', 'wild boar', 'wolf', 'hedgehog', 'snail', 'duck'] as const;
const CAMP = ['campfire', 'spear rack', 'hide rack', 'grain pot', 'berry basket', 'skin drum', 'flint axe'] as const;

/** Names what this Level is about: things that must be swallowed from the smallest to the largest, as many sizes as the Course has room for. */
function sort(plan: Plan, kinds: readonly string[] = plan.step.course > 20 && plan.chance(0.35) ? [...BOULDERS, 'painted rock'] : BOULDERS): readonly string[] {
  const sizes = plan.upTo(kinds);
  plan.order.push(...sizes);
  for (const kind of kinds) plan.special.add(kind);
  return sizes;
}

/** Those of some kinds that fit here and aren't what is sorted. */
const others = (plan: Plan, kinds: readonly string[]) => plan.upTo(kinds).filter((kind) => !plan.special.has(kind));

/** How many there are of each size, from the smallest. */
const countOf = (plan: Plan, size: number) => Math.max(2, (plan.step.width > 60 ? 6 : 5) - size);

/** Lays each size of what is sorted near one of some spots, in their order. */
function scatter(plan: Plan, sizes: readonly string[], spots: readonly Spot[], radius: number): void {
  for (const [size, kind] of sizes.entries()) {
    const [x, z] = spots[size % spots.length]!;
    plan.heap(kind, x, z, radius * (1 + size * 0.15), countOf(plan, size), { gap: 0.7 });
  }
}

/** Tents round a fire, with whatever the people were busy with. */
function camp(plan: Plan, x: number, z: number, radius: number): void {
  plan.put('campfire', x, z, { gap: 0.6 });
  plan.ring(plan.shuffle(plan.upTo(CAMP.slice(3))).slice(0, 2), x, z, radius * 0.55, 6, { start: plan.whole(0, 59) });
  plan.ring(plan.shuffle(plan.upTo(['hide tent', 'hide rack', 'spear rack', 'grain pot'])).slice(0, 3), x, z, radius, 6, { face: 'in', start: plan.whole(0, 59) });
}

/** A herd that grazes together. */
function herd(plan: Plan, { x, z, width, depth }: Area, kinds: readonly string[]): void {
  plan.grid(kinds, { x, z, width: width - 3, depth: depth - 3 }, 5.8, 5.4, { keep: 0.75, turn: plan.pick([60, 90, 120, -90]) });
}

export const STONE_AGE_CAMP: Recipe = {
  world: 'stone age camp',
  landmark: 'stone circle',
  ease: 0,
  extras: { 6: ['bomb'], 9: ['weight'] },
  later: [[], ['bomb'], ['weight'], ['weight', 'bomb'], ['wall']],
  look: 'fence',
  heavy: ['mammoth bone', 'grain pot', 'skin drum', 'campfire'],
  treasure: ['hide tent', 'hide rack', 'spear rack', 'wild boar', 'berry basket'],
  fillers: [
    'mammoth bone', 'flint axe', 'duck', 'berry basket', 'snail', 'skin drum', 'hedgehog', 'toadstool', 'grain pot', 'wolf', 'campfire', 'wild boar', 'spear rack', 'hide rack', 'dugout canoe', 'hide tent', 'painted rock', 'woolly rhino', 'giant deer', 'mammoth', 'roundhouse',
  ],
  patterns: [
    {
      name: 'boulder path',
      about: 'The boulders lie along a path, the small ones at its near end and the large ones at its far end. Following it puts them in their order, and grows the hole on the way.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const up = plan.pick([-1, 1]);
        const spots: readonly Spot[] = [[-side * width * 0.2, up * depth * 0.24], [side * width * 0.12, up * depth * 0.06], [side * width * 0.34, -up * depth * 0.24]];
        plan.path('earth', 5, [[-side * width * 0.5, up * depth * 0.34], ...spots, [side * width * 0.42, -up * depth * 0.5]], { corner: 7 });
        const sizes = sort(plan);
        plan.showpiece('stone circle', others(plan, LARGE), -side * width * 0.2, -depth * 0.35);
        walls();
        scatter(plan, sizes, spots, Math.min(width, depth) * 0.11);
        camp(plan, -side * width * 0.3, -up * depth * 0.12, 6);
        plan.row(others(plan, ['painted rock', 'hide tent', 'spear rack']), [side * width * 0.42, -depth * 0.02], [side * width * 0.42, depth * 0.42], 6);
        plan.row(['toadstool', 'berry basket', 'flint axe'], [-width * 0.38, up * depth * 0.42], [width * 0.38, up * depth * 0.42], 2.8);
      },
    },
    {
      name: 'rings of stone',
      about: 'The boulders stand in rings round the start, the smallest inside and the largest outside. The hole can\'t go wrong as long as it finishes one ring before it goes on to the next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan, BOULDERS);
        const radius = Math.min(width, depth) / 2;
        plan.area('earth', { x: 0, z: 0, width: radius * 1.1, depth: radius * 1.1 });
        plan.showpiece('stone circle', others(plan, LARGE), plan.pick([-1, 1]) * width * 0.34, plan.pick([-1, 1]) * depth * 0.32);
        walls();
        for (const [size, kind] of sizes.entries()) plan.ring(kind, 0, 0, radius * (0.34 + size * 0.24), countOf(plan, size) + 1, { start: plan.whole(0, 71), gap: 0.7 });
        plan.ring(plan.shuffle(['flint axe', 'skin drum', 'berry basket', 'toadstool']).slice(0, 2), 0, 0, radius * 0.46, 11);
        plan.ring(plan.shuffle(plan.upTo(['spear rack', 'hide rack', 'wild boar', 'campfire'])).slice(0, 2), 0, 0, radius * 0.7, 9, { face: 'in', start: plan.whole(0, 39) });
        for (const side of [-1, 1]) plan.row(plan.shuffle(plan.upTo(ANIMALS.slice(0, 5))).slice(0, 3), [side * width * 0.42, -depth * 0.4], [side * width * 0.42, depth * 0.4], 5.6);
      },
    },
    {
      name: 'tent camp',
      about: 'Tents stand in circles round their fires, and the boulders lie between the circles. The camps are where the hole grows, and it has to look out for boulders that aren\'t next on its way through.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan);
        const lean = plan.pick([-1, 1]);
        plan.showpiece('stone circle', others(plan, LARGE), 0, -depth * 0.36);
        walls();
        const radius = Math.max(5.4, Math.min(width, depth) * 0.13);
        for (const x of [-1, 1]) for (const z of [-1, 1]) camp(plan, x * width * 0.31, z * depth * 0.26 + x * lean * depth * 0.03, radius);
        scatter(plan, sizes, [[0, depth * 0.2], [lean * width * 0.24, 0], [-lean * width * 0.28, 0]], Math.min(width, depth) * 0.12);
        plan.row(['hedgehog', 'snail', 'toadstool'], [-width * 0.42, depth * 0.44], [width * 0.42, depth * 0.44], 3);
      },
    },
    {
      name: 'river camp',
      about: 'A river runs along one side with canoes drawn up beside it. The small boulders are on the bank and the larger ones inland, so the order leads away from the water.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan);
        const lean = plan.pick([-1, 1]);
        flood(plan, { x: 0, z: -depth * 0.39, width, depth: depth * 0.2 });
        plan.showpiece('stone circle', others(plan, LARGE), lean * width * 0.33, depth * 0.33);
        walls();
        plan.row(plan.upTo(['dugout canoe', 'duck', 'duck']), [-width * 0.4, -depth * 0.36], [width * 0.4, -depth * 0.36], 4.8, { turn: 90, free: true });
        plan.row('duck', [-width * 0.42, -depth * 0.44], [width * 0.42, -depth * 0.44], 5, { free: true, keep: 0.7 });
        plan.row(['berry basket', 'duck', 'mammoth bone', 'flint axe'], [-width * 0.42, -depth * 0.25], [width * 0.42, -depth * 0.25], 2.7);
        scatter(plan, sizes, [[-lean * width * 0.14, -depth * 0.16], [lean * width * 0.24, depth * 0.04], [-lean * width * 0.24, depth * 0.24]], Math.min(width, depth) * 0.14);
        camp(plan, 0, depth * 0.34, 5.6);
        plan.row(plan.shuffle(plan.upTo(['hide tent', 'wild boar', 'hide rack', 'wolf'])), [-width * 0.42, depth * 0.1], [width * 0.42, depth * 0.1], 6);
      },
    },
    {
      name: 'three fields',
      about: 'Each size of boulder has a field of its own, each on another side of the start. The order is easy to see and long to walk, and what stands between the fields makes the walk worth it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan, BOULDERS);
        const fields = plan.shuffle<Spot>([[-width * 0.33, depth * 0.08], [width * 0.33, depth * 0.08], [0, -depth * 0.32]]);
        for (const [x, z] of fields) plan.area('earth', { x, z, width: width * 0.24, depth: depth * 0.28 });
        plan.showpiece('stone circle', others(plan, LARGE), plan.pick([-1, 1]) * width * 0.2, depth * 0.36);
        walls();
        for (const [size, kind] of sizes.entries()) {
          const [x, z] = fields[size]!;
          plan.grid(kind, { x, z, width: width * 0.16, depth: depth * 0.15 }, Math.max(3.6, width * 0.08), Math.max(3.4, depth * 0.14));
        }
        for (const side of [-1, 1]) {
          plan.row(plan.shuffle(plan.upTo(CAMP)).slice(0, 3), [side * width * 0.1, -depth * 0.12], [side * width * 0.3, -depth * 0.36], 2.9);
          herd(plan, { x: side * width * 0.32, z: depth * 0.37, width: width * 0.28, depth: depth * 0.18 }, plan.shuffle(plan.upTo(ANIMALS.slice(1, 5))).slice(0, 2));
        }
        plan.row(['grain pot', 'skin drum'], [0, depth * 0.1], [0, depth * 0.42], 2.6);
      },
    },
    {
      name: 'the great herd',
      from: 11,
      about: 'Here the animals have to be taken by size, from the hedgehogs to the largest of the herd. They stand all mixed up on the plain, and only the order says which of them is next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan, plan.pick([['hedgehog', 'wild boar', 'woolly rhino'], ['snail', 'wolf', 'giant deer'], ['duck', 'wild boar', 'giant deer']]));
        const side = plan.pick([-1, 1]);
        plan.area('sand', { x: 0, z: -depth * 0.12, width: width * 0.92, depth: depth * 0.5 });
        plan.showpiece('stone circle', others(plan, LARGE), side * width * 0.2, depth * 0.36);
        walls();
        const spots = plan.shuffle<Spot>([[-0.32, -0.26], [0, -0.3], [0.32, -0.24], [-0.3, 0.02], [0.3, 0.04]]);
        for (const [size, kind] of sizes.entries()) for (let index = 0; index < countOf(plan, size); index += 1) {
          const [x, z] = spots[(index + size) % spots.length]!;
          plan.heap(kind, x * width, z * depth, Math.min(width, depth) * 0.12, 1, { turn: plan.whole(-120, 120), gap: 0.6 });
        }
        plan.row(others(plan, ['painted rock', 'hide rack', 'spear rack']), [-width * 0.4, -depth * 0.43], [width * 0.4, -depth * 0.43], 6);
        camp(plan, -side * width * 0.24, depth * 0.33, 6);
        plan.row(BOULDERS.slice(0, plan.step.tiers > 3 ? 3 : 2), [side * width * 0.42, depth * 0.1], [side * width * 0.42, depth * 0.44], 4);
      },
    },
    {
      name: 'painted gallery',
      from: 31,
      about: 'Painted rocks stand in rows, and they are the last of the four sizes to be sorted. The boulders lie in the aisles between them, where the pictures on the rocks help to find the way back.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan, [...BOULDERS, 'painted rock']);
        const up = plan.pick([-1, 1]);
        plan.showpiece('stone circle', others(plan, LARGE), plan.pick([-1, 1]) * width * 0.3, -up * depth * 0.37);
        walls();
        for (const z of [0.36, 0.14]) plan.row('painted rock', [-width * 0.3, up * z * depth], [width * 0.3, up * z * depth], width * 0.3, { gap: 0.6 });
        const aisle = up * depth * 0.25;
        for (const [size, kind] of sizes.slice(0, 3).entries()) plan.row(kind, [-width * 0.36, size === 0 ? up * depth * 0.02 : size === 1 ? aisle : -up * depth * 0.18], [width * 0.36, size === 0 ? up * depth * 0.02 : size === 1 ? aisle : -up * depth * 0.18], (width * 0.72) / countOf(plan, size), { gap: 0.6 });
        for (const side of [-1, 1]) plan.row(plan.shuffle(plan.upTo(CAMP)), [side * width * 0.44, -depth * 0.4], [side * width * 0.44, depth * 0.4], 3.4);
        herd(plan, { x: 0, z: -up * depth * 0.32, width: width * 0.6, depth: depth * 0.2 }, plan.shuffle(plan.upTo(ANIMALS.slice(1, 5))).slice(0, 2));
      },
    },
    {
      name: 'round village',
      from: 51,
      about: 'Roundhouses stand about a green, with pots and drums at their doors. The boulders were rolled out to the corners, a different size in each, so the hole crosses the green again and again.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan, BOULDERS);
        const corners = plan.shuffle<Spot>([[-0.36, -0.33], [0.36, -0.33], [-0.36, 0.33], [0.36, 0.33]]).map(([x, z]): Spot => [x * width, z * depth]);
        plan.area('grass', { x: 0, z: 0, width: width * 0.44, depth: depth * 0.48 });
        plan.showpiece('stone circle', others(plan, LARGE), ...corners[3]!);
        walls();
        scatter(plan, sizes, corners, Math.min(width, depth) * 0.12);
        const radius = Math.min(width, depth) * 0.29;
        plan.ring(plan.upTo(['roundhouse', 'hide tent', 'hide rack']), 0, 0, radius, 7, { face: 'in', start: plan.whole(0, 50) });
        plan.ring(plan.shuffle(['grain pot', 'skin drum', 'berry basket', 'flint axe']).slice(0, 3), 0, 0, radius * 0.6, 12, { start: plan.whole(0, 29) });
        for (const side of [-1, 1]) plan.row(plan.shuffle(plan.upTo(ANIMALS)).slice(0, 4), [side * width * 0.44, -depth * 0.16], [side * width * 0.44, depth * 0.16], 4.6);
        plan.row(['toadstool', 'snail', 'hedgehog'], [-width * 0.16, plan.pick([-1, 1]) * depth * 0.43], [width * 0.16, plan.pick([-1, 1]) * depth * 0.43], 2.6);
      },
    },
    {
      name: 'the rockslide',
      from: 71,
      about: 'All the boulders came down together, and every heap has some of each size in it. A quick hole swallows the wrong one, so for once it pays to go slowly and pick them out.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const sizes = sort(plan);
        const lean = plan.pick([-1, 1]);
        plan.path('gravel', 7, [[-lean * width * 0.5, -depth * 0.34], [0, -depth * 0.02], [lean * width * 0.5, depth * 0.3]], { corner: 8 });
        plan.showpiece('stone circle', others(plan, LARGE), lean * width * 0.3, -depth * 0.33);
        walls();
        const heaps: readonly Spot[] = [[-lean * width * 0.32, -depth * 0.2], [-lean * width * 0.14, depth * 0.14], [lean * width * 0.18, depth * 0.1], [lean * width * 0.36, depth * 0.26]];
        for (const [size, kind] of sizes.entries()) for (let index = 0; index < countOf(plan, size); index += 1) plan.heap(kind, ...heaps[(index + size) % heaps.length]!, 5.4, 1, { gap: 1 });
        for (const [x, z] of heaps) plan.heap(plan.shuffle(['toadstool', 'mammoth bone', 'snail', 'flint axe']).slice(0, 2), x, z, 6, 5);
        camp(plan, -lean * width * 0.3, depth * 0.32, 6);
        herd(plan, { x: lean * width * 0.02, z: -depth * 0.33, width: width * 0.36, depth: depth * 0.24 }, plan.shuffle(plan.upTo(ANIMALS.slice(0, 5))).slice(0, 3));
        plan.row(others(plan, ['painted rock', 'dugout canoe', 'spear rack']), [-width * 0.12, depth * 0.42], [width * 0.4, depth * 0.42], 6);
      },
    },
  ],
  dress(plan) {
    plan.surface = 'meadow';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['camp cliff'], side, { beyond: 0.7, apart: -0.5 });
  },
};
