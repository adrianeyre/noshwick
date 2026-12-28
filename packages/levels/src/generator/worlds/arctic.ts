import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['light aircraft', 'research hut', 'snowcat', 'helicopter', 'fishing boat', 'radar', 'igloo', 'container red', 'expedition tent', 'water tank'] as const;
const ANIMALS = ['polar bear', 'walrus', 'seal pup', 'arctic fox', 'arctic hare', 'puffin'] as const;

interface Sheet extends Area {
  readonly turn?: number;
}

const round = (value: number) => Math.round(value * 100) / 100 + 0;

/** Freezes parts of the ground. The later the Course, the further the hole slides on them. */
function freeze(plan: Plan, sheets: readonly Sheet[]): void {
  plan.mechanics.push({
    type: 'ice',
    ice: sheets.map(({ x, z, width, depth, turn = 0 }) => ({ x: round(x), z: round(z), width: round(width), depth: round(depth), ...(turn === 0 ? {} : { turn }) })),
    grip: Math.round((3.9 - Math.min(1.3, plan.step.course / 60)) * 10) / 10,
  });
}

/** Animals that rest together, the larger of two kinds in the middle. */
function colony(plan: Plan, x: number, z: number, large: string, small: string): void {
  plan.put(plan.large([large, 'seal pup']), x, z, { turn: plan.whole(-60, 60), gap: 0.5 });
  plan.ring(small, x, z, plan.between(3, 3.8), plan.whole(4, 6), { face: 'out', start: plan.whole(0, 59) });
}

export const ARCTIC: Recipe = {
  world: 'arctic',
  landmark: 'iceberg',
  ease: 0,
  extras: { 4: ['wall'], 6: ['wall', 'gate'], 7: ['wall'], 9: ['weight'] },
  later: [[], ['wall'], ['wall', 'gate'], ['weight'], ['sorting'], ['bomb']],
  look: 'stone',
  keys: ['ship lantern', 'toolbox', 'rucksack'],
  heavy: ['oil drum', 'generator', 'cable reel'],
  treasure: ['igloo', 'expedition tent', 'water tank', 'snowman', 'dog sled', 'fish crate'],
  fillers: [
    'drinks bottle', 'snowball', 'traffic cone', 'parcel', 'ship lantern', 'fish crate', 'toolbox', 'puffin', 'oil drum', 'rucksack', 'arctic hare', 'ice block', 'arctic fox', 'kayak', 'seal pup', 'dog sled', 'cable reel', 'generator', 'rowing boat', 'snowmobile', 'snowman',
    'walrus', 'water tank', 'expedition tent', 'polar bear', 'container red', 'igloo', 'radar', 'helicopter', 'snowcat', 'fishing boat', 'research hut', 'light aircraft',
  ],
  patterns: [
    {
      name: 'frozen lake',
      about: 'One great lake lies before the start, with seals and walruses resting on it. The hole steers well on the snow round it and slides once it goes in, so it aims before it leaves the bank.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lake = { x: plan.pick([-0.06, 0.06]) * width, z: -depth * 0.17, width: width * 0.62, depth: depth * 0.42 };
        freeze(plan, [lake]);
        plan.showpiece('iceberg', LARGE, lake.x, -depth * 0.32);
        walls();
        plan.want(...plan.shuffle(['walrus', 'seal pup', 'polar bear', 'igloo']));
        for (const x of [-0.2, 0, 0.2]) colony(plan, lake.x + x * width, lake.z + plan.between(-0.06, 0.08) * depth, plan.pick(['walrus', 'seal pup', 'polar bear']), plan.pick(['puffin', 'ice block']));
        for (const side of [-1, 1]) plan.row(plan.upTo(['igloo', 'snowman', 'dog sled']), [side * width * 0.42, -depth * 0.36], [side * width * 0.42, depth * 0.36], 6);
        plan.row(plan.upTo(['expedition tent', 'dog sled', 'snowmobile']), [-width * 0.32, depth * 0.24], [width * 0.32, depth * 0.24], 6.4);
        plan.row(['rucksack', 'fish crate', 'snowball'], [-width * 0.38, depth * 0.4], [width * 0.38, depth * 0.4], 2.8);
      },
    },
    {
      name: 'two ponds',
      about: 'There is a pond on either side of the start and firm snow between them. What the hole wants is on both, so it slides across one, turns on the snow and slides across the other.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lean = plan.pick([-1, 1]);
        const ponds = [-1, 1].map((side) => ({ x: side * width * 0.28, z: side * lean * depth * 0.1, width: width * 0.32, depth: depth * 0.42, turn: side * lean * 12 }));
        freeze(plan, ponds);
        plan.showpiece('iceberg', LARGE, 0, -depth * 0.4);
        walls();
        plan.want(...plan.shuffle(['arctic fox', 'kayak', 'walrus', 'polar bear']));
        for (const { x, z } of ponds) {
          colony(plan, x, z, plan.pick(['walrus', 'polar bear']), plan.pick(['puffin', 'arctic hare']));
          plan.ring(plan.shuffle(['ice block', 'snowball', 'seal pup']).slice(0, 2), x, z, Math.min(width, depth) * 0.17, 9, { face: 'in', start: plan.whole(0, 39) });
        }
        plan.row(plan.upTo(['snowmobile', 'rucksack', 'dog sled']), [0, depth * 0.12], [0, depth * 0.42], 4);
        for (const side of [-1, 1]) plan.row(plan.upTo(['igloo', 'expedition tent', 'snowman']), [side * width * 0.16, side * lean * -depth * 0.36], [side * width * 0.43, side * lean * -depth * 0.36], 5.6);
      },
    },
    {
      name: 'frozen river',
      about: 'A river has frozen in a line of sheets from one side to the other, with a little snow between them. The hole can follow it by sliding from sheet to sheet, or cross it where the bank is firm.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const way = plan.pick([-1, 1]);
        const spots = [[-0.4, -0.28], [-0.2, -0.2], [0, -0.13], [0.2, -0.04], [0.4, 0.05]].map(([x, z]) => [way * x! * width, z! * depth] as const);
        freeze(plan, spots.map(([x, z], index) => ({ x, z, width: width * 0.21, depth: Math.max(6.5, depth * 0.15), turn: index % 2 === 0 ? 0 : -way * 32 })));
        plan.showpiece('iceberg', LARGE, way * width * 0.22, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['rowing boat', 'kayak', 'fishing boat', 'walrus']));
        const boats = plan.upTo(['fishing boat', 'rowing boat', 'kayak']);
        for (const [index, [x, z]] of spots.entries()) {
          plan.put(boats[index % boats.length]!, x, z, { turn: 90 + way * 14, gap: 0.6 });
          plan.heap(['puffin', 'fish crate', 'ice block'], x, z, Math.max(4, depth * 0.1), 5);
        }
        plan.grid(plan.shuffle(plan.upTo(['igloo', 'expedition tent', 'snowman', 'dog sled'])).slice(0, 2), { x: -way * width * 0.16, z: depth * 0.28, width: width * 0.52, depth: depth * 0.22 }, 7, 6, { keep: 0.8 });
        plan.row(['oil drum', 'toolbox', 'ship lantern'], [-way * width * 0.42, depth * 0.06], [-way * width * 0.08, depth * 0.17], 2.8);
      },
    },
    {
      name: 'research station',
      about: 'Huts and tanks stand on steel plates in the middle of the ice. The station is firm and full, and the only ways to and from it are slippery, so the hole takes all it can before it leaves.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const station = { x: side * width * 0.2, z: -depth * 0.18, width: width * 0.44, depth: depth * 0.44 };
        plan.area('plating', station);
        freeze(plan, [
          { x: station.x, z: depth * 0.14, width: width * 0.48, depth: depth * 0.18 },
          { x: -side * width * 0.16, z: -depth * 0.2, width: width * 0.24, depth: depth * 0.42 },
          { x: -side * width * 0.32, z: depth * 0.24, width: width * 0.22, depth: depth * 0.24, turn: side * 18 },
        ]);
        plan.showpiece('iceberg', LARGE, -side * width * 0.36, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['research hut', 'radar', 'water tank', 'generator']));
        const huts = plan.shuffle(plan.upTo(['research hut', 'radar', 'container red', 'water tank', 'expedition tent', 'generator']));
        plan.grid(huts.slice(0, 3), { ...station, width: station.width - 5, depth: station.depth - 5 }, 7, 6.4, { keep: 0.9 });
        plan.grid(['oil drum', 'toolbox', 'parcel', 'cable reel'], { ...station, x: station.x + 3.5, width: station.width - 6, depth: station.depth - 4 }, 3.5, 3.2, { keep: 0.45 });
        colony(plan, -side * width * 0.32, depth * 0.24, 'walrus', 'puffin');
        plan.row(plan.upTo(['snowcat', 'snowmobile', 'dog sled']), [-width * 0.36, depth * 0.41], [width * 0.36, depth * 0.41], 6);
      },
    },
    {
      name: 'patches of ice',
      about: 'Small sheets lie scattered like stepping stones, with snow all round each. The hole is never on the ice for long, but there is always another patch on the straight way to anything.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const shift = plan.pick([-1, 1]);
        const spots = [-0.27, 0.02, 0.31].flatMap((z, row) => [-0.33, -0.02, 0.3].map((x, column) => ({ x: (x + (row % 2) * shift * 0.06) * width, z: z * depth, isOdd: (row + column) % 2 === 1 }))).filter(({ x, z }) => x * x + z * z > 40);
        freeze(plan, spots.map(({ x, z, isOdd }) => ({ x, z, width: width * 0.17, depth: depth * 0.18, ...(isOdd ? { turn: shift * 25 } : {}) })));
        plan.showpiece('iceberg', LARGE, plan.pick([-0.16, 0.16]) * width, -depth * 0.42);
        walls();
        plan.want(...plan.shuffle(['snowman', 'arctic hare', 'expedition tent', 'igloo']));
        const middles = plan.shuffle(plan.upTo(['snowman', 'igloo', 'expedition tent', 'walrus', 'polar bear', 'seal pup']));
        for (const [index, { x, z }] of spots.entries()) {
          plan.put(middles[index % middles.length]!, x, z, { gap: 0.5 });
          plan.ring(['snowball', 'arctic hare', 'ice block'], x, z, 3.6, 5, { start: 24 * index });
        }
        for (const z of [-0.13, 0.17]) plan.row(plan.upTo(['kayak', 'arctic fox', 'rucksack']), [-width * 0.44, z * depth], [width * 0.44, z * depth], 5);
      },
    },
    {
      name: 'igloo village',
      from: 11,
      about: 'Igloos stand in a ring round the start with their backs to the ice. Inside the village the hole steers as it likes, and every way out of it ends in a slide.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [outX, outZ] = [width * 0.37, depth * 0.36];
        freeze(plan, [
          { x: 0, z: -outZ, width: width * 0.46, depth: depth * 0.2 }, { x: 0, z: outZ, width: width * 0.46, depth: depth * 0.2 },
          { x: -outX, z: 0, width: width * 0.18, depth: depth * 0.44 }, { x: outX, z: 0, width: width * 0.18, depth: depth * 0.44 },
        ]);
        plan.showpiece('iceberg', LARGE, plan.pick([-1, 1]) * width * 0.38, -depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['igloo', 'dog sled', 'snowman', 'arctic fox']));
        const radius = Math.min(width, depth) * 0.26;
        plan.ring(plan.upTo(['igloo', 'snowman', 'expedition tent']), 0, 0, radius, 8, { face: 'in', start: plan.whole(0, 44) });
        plan.ring(['dog sled', 'fish crate', 'rucksack'], 0, 0, radius * 0.58, 9, { face: 'out', start: plan.whole(0, 39) });
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['walrus', 'seal pup', 'puffin']), [-width * 0.22, side * outZ], [width * 0.22, side * outZ], 4.2);
          plan.row(plan.upTo(['kayak', 'ice block', 'polar bear']), [side * outX, -depth * 0.2], [side * outX, depth * 0.2], 5);
        }
      },
    },
    {
      name: 'fishing coast',
      from: 31,
      about: 'The sea along one whole side has frozen, with boats stuck fast in it. The hole feeds on the shore and makes runs out onto the ice, each a long slide that it has to plan.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const up = plan.pick([-1, 1]);
        freeze(plan, [-0.31, 0, 0.31].map((x) => ({ x: x * width, z: up * depth * 0.31, width: width * 0.36, depth: depth * 0.34 })));
        plan.showpiece('iceberg', LARGE, plan.pick([-1, 1]) * width * 0.3, up * depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['fishing boat', 'rowing boat', 'kayak', 'cable reel']));
        const boats = plan.upTo(['fishing boat', 'rowing boat', 'kayak']);
        for (const z of [0.22, 0.38]) plan.row(plan.shuffle(boats), [-width * 0.4, up * z * depth], [width * 0.4, up * z * depth], Math.max(7, width * 0.13), { turn: plan.whole(60, 120), keep: 0.85 });
        plan.row(['puffin', 'fish crate', 'ship lantern'], [-width * 0.42, up * depth * 0.1], [width * 0.42, up * depth * 0.1], 2.6);
        plan.grid(plan.shuffle(plan.upTo(['container red', 'cable reel', 'water tank', 'oil drum', 'expedition tent'])).slice(0, 3), { x: 0, z: -up * depth * 0.24, width: width * 0.8, depth: depth * 0.26 }, 6.4, 5.4, { keep: 0.7 });
      },
    },
    {
      name: 'sled trail',
      from: 51,
      about: 'A trail goes round the whole Level, with ice on each of its corners. Sleds and snowmobiles stand along the straights, and whoever takes the corners too fast ends up in the snow outside.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [x, z] = [width * plan.between(0.29, 0.33), depth * plan.between(0.27, 0.31)];
        plan.path('path', 3.4, [[x, z], [x, -z], [-x, -z], [-x, z]], { closed: true, corner: 7 });
        freeze(plan, [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([sideX, sideZ]) => ({ x: sideX! * x, z: sideZ! * z, width: width * 0.21, depth: depth * 0.24, turn: sideX! * sideZ! * 40 })));
        plan.showpiece('iceberg', LARGE, plan.pick([-1, 1]) * width * 0.16, -depth * 0.42);
        walls();
        plan.want(...plan.shuffle(['dog sled', 'snowmobile', 'snowcat', 'helicopter']));
        const sleds = plan.upTo(['snowcat', 'dog sled', 'snowmobile']);
        for (const side of [-1, 1]) {
          plan.row(sleds, [-x * 0.6, side * z], [x * 0.6, side * z], 5.6, { turn: 90 });
          plan.row(sleds.toReversed(), [side * x, -z * 0.5], [side * x, z * 0.5], 5.6);
          plan.row(['traffic cone', 'snowball'], [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.4], 3.6);
        }
        plan.ring(plan.shuffle(plan.upTo(['expedition tent', 'arctic fox', 'rucksack', 'igloo'])), 0, 0, Math.min(x, z) * 0.66, 9, { start: plan.whole(0, 39) });
      },
    },
    {
      name: 'slanting cracks',
      from: 71,
      about: 'Long narrow sheets lie slantwise across the snow, one beside another. Along them the hole slides far and fast, and across them it hardly notices, so the way that it goes in is what counts.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lean = plan.pick([-1, 1]);
        const lines = [-0.36, -0.17, 0.17, 0.36];
        freeze(plan, lines.map((x) => ({ x: x * width, z: x * lean * depth * 0.1, width: Math.max(5, width * 0.1), depth: depth * 0.74, turn: lean * 24 })));
        plan.showpiece('iceberg', LARGE, -lean * width * 0.1, -depth * 0.39);
        walls();
        plan.want(...plan.shuffle(['polar bear', 'arctic hare', 'walrus', 'ice block']));
        for (const [index, x] of lines.entries()) plan.row(plan.shuffle(plan.upTo(ANIMALS)).slice(0, 3), [(x + lean * 0.13) * width, -depth * 0.32], [(x - lean * 0.13) * width, depth * 0.32], 4.6 + (index % 2), { turn: lean * 24, keep: 0.85 });
        for (const x of [-0.27, 0.27]) plan.row(plan.upTo(['snowman', 'parcel', 'generator', 'expedition tent']), [(x + lean * 0.11) * width, -depth * 0.28], [(x - lean * 0.11) * width, depth * 0.28], 5);
        plan.row(plan.upTo(['snowmobile', 'cable reel', 'toolbox']), [-width * 0.4, depth * 0.44], [width * 0.4, depth * 0.44], 4.6);
      },
    },
  ],
  dress(plan) {
    plan.surface = 'snow';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['glacier'], side, { beyond: 1, apart: -0.8 });
  },
};
