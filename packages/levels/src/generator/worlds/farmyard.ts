import { sinCos } from '@noshwick/simulation';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const CROPS = ['sweetcorn', 'cabbage', 'pumpkin'] as const;
const ANIMALS = ['cow', 'sheep', 'pig', 'duck', 'chicken'] as const;
const MACHINES = ['tractor', 'hay trailer', 'water tank', 'chicken coop', 'apple tree'] as const;
const LARGE = ['silo', 'windmill', 'tractor', 'hay trailer', 'water tank', 'chicken coop'] as const;

/** How each animal runs. Chickens give up soonest, and cows are the fastest. */
const RUNS = {
  chicken: { notice: 1.8, speed: 2.2, stamina: 3, rest: 3.5 },
  duck: { notice: 2, speed: 2.4, stamina: 3, rest: 3 },
  sheep: { notice: 2.6, speed: 2.9, stamina: 4, rest: 3 },
  pig: { notice: 2.8, speed: 3.3, stamina: 4, rest: 2.5 },
  cow: { notice: 3.6, speed: 3.6, stamina: 5, rest: 3 },
} as const;

/** A field of one crop in rows, on soil. */
function plant(plan: Plan, field: Area, crop: string): void {
  plan.area('soil', field);
  // A larger field has its rows further apart, and not many more of them.
  const every = Math.max(2.2, Math.sqrt((field.width * field.depth) / 26));
  plan.grid(crop, { ...field, width: field.width - 1.8, depth: field.depth - 1.8 }, every, every, { keep: 0.8 });
}

/** A square of fence with gaps in it, on mud, and animals of one kind inside. */
function pen(plan: Plan, { x, z, width, depth }: Area, animal: string, count: number): void {
  plan.area('mud', { x, z, width, depth });
  for (const side of [-1, 1]) {
    plan.row('fence', [x - width / 2 + 1.3, z + (side * depth) / 2], [x + width / 2 - 1.3, z + (side * depth) / 2], 2.55, { keep: 0.75, gap: 0.05 });
    plan.row('fence', [x + (side * width) / 2, z - depth / 2 + 1.5], [x + (side * width) / 2, z + depth / 2 - 1.5], 2.55, { keep: 0.75, turn: 90, gap: 0.05 });
  }
  plan.put('water trough', x, z - depth / 2 + 1.4, { turn: 90 });
  plan.heap(animal, x, z, Math.min(width, depth) / 2 - 1.2, count);
}

export const FARMYARD: Recipe = {
  world: 'farmyard',
  landmark: 'barn',
  ease: 0.05,
  easeOf: { 3: 0.15, 4: 0.14, 6: 0.11, 7: 0.08 },
  extras: { 4: ['wall'], 7: ['gate', 'wall'], 9: ['wall'] },
  later: [[], ['wall'], ['wall', 'gate'], ['bomb'], ['weight']],
  look: 'fence',
  keys: ['milk churn', 'watering can', 'bucket'],
  heavy: ['round bale', 'water trough', 'hay bale'],
  treasure: ['cow', 'round bale', 'hay bale', 'pumpkin'],
  fillers: [
    'pumpkin', 'scarecrow', 'sunflower', 'apple crate', 'bucket', 'watering can', 'milk churn', 'sweetcorn', 'cabbage', 'beehive', 'pitchfork',
    'hay bale', 'wheelbarrow', 'round bale', 'water trough', 'chicken coop', 'apple tree', 'water tank', 'hay trailer', 'tractor', 'silo', 'windmill',
  ],
  patterns: [
    {
      name: 'crop fields',
      about: 'Fields of crops with tracks between them. The rows give a quick start, and the animals wait in the tracks, where they have a long way to run.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.path('path', 3, [[0, depth * 0.55], [0, -depth * 0.55]]);
        plan.path('path', 3, [[-width * 0.55, 0], [width * 0.55, 0]]);
        plan.showpiece('barn', LARGE, plan.pick([-0.1, 0.1]) * width, -depth * 0.44);
        walls();
        const crops = plan.shuffle([...CROPS, plan.pick(CROPS)]);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], index) => {
          plant(plan, { x: x! * width * 0.25, z: z! * depth * 0.24, width: width * 0.32, depth: depth * 0.3 }, crops[index]!);
        });
        for (const animal of plan.upTo(ANIMALS).slice(0, 3)) {
          plan.want(animal);
          const isAcross = plan.chance(0.5);
          for (const side of [-1, 1]) plan.heap(animal, isAcross ? side * width * 0.4 : 0, isAcross ? 0 : side * depth * 0.38, 3.4, 3);
        }
        plan.row(['scarecrow', 'sunflower'], [-width * 0.44, -depth * 0.43], [width * 0.44, -depth * 0.43], 4.4);
      },
    },
    {
      name: 'paddocks',
      about: 'The animals live in pens with gaps in the fence. The hole can corner them there, but whatever gets out through a gap has the whole farm to run in.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.path('path', 2.8, [[-width * 0.55, 0], [width * 0.55, 0]]);
        plan.showpiece('barn', LARGE, 0, -depth * 0.44);
        walls();
        const animals = plan.shuffle(plan.upTo(ANIMALS)).slice(0, 4);
        plan.want(...animals);
        const wide = Math.max(8.4, width * 0.23);
        const deep = Math.max(7.6, depth * 0.24);
        const spots = [[-0.32, -0.27], [0.32, -0.27], [-0.32, 0.27], [0.32, 0.27], [0, 0.3]] as const;
        spots.slice(0, plan.step.course < 5 ? 4 : 5).forEach(([x, z], index) => {
          pen(plan, { x: x * width, z: z * depth, width: wide, depth: deep }, animals[index % animals.length]!, plan.whole(3, 5));
        });
        plan.row(['hay bale', 'apple crate', 'bucket'], [-width * 0.42, -1.8], [width * 0.42, -1.8], 3.2);
        plan.row(['milk churn', 'pitchfork', 'sunflower'], [-width * 0.42, 2.4], [width * 0.42, 2.4], 3);
      },
    },
    {
      name: 'open pasture',
      about: 'Herds stand on open grass with hardly any cover, so every animal is a chase. Going round a herd to drive it into a corner is quicker than following it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('grass', { x: 0, z: 0, width: width * 0.8, depth: depth * 0.8 });
        plan.showpiece('barn', LARGE, plan.pick([-1, 1]) * width * 0.36, -depth * 0.42);
        walls();
        const animals = plan.upTo(['cow', 'sheep', 'pig', 'duck']).slice(0, 3);
        plan.want(...animals);
        const herds = plan.shuffle([[-0.3, -0.18], [0.3, -0.16], [-0.27, 0.27], [0.28, 0.28], [0, -0.32], [0.02, 0.34]] as const);
        animals.concat(animals[0]!).forEach((animal, index) => plan.heap(animal, herds[index]![0] * width, herds[index]![1] * depth, 4.6, plan.whole(4, 5), { gap: 0.6 }));
        for (const [x, z] of herds.slice(4)) {
          plan.put('water trough', x * width, z * depth, { turn: plan.pick([0, 90]) });
          plan.heap(['hay bale', 'milk churn', 'bucket'], x * width, z * depth, 4, 5);
        }
        plan.ring(['pumpkin', 'apple crate', 'cabbage'], 0, 0, 6.2, 12);
        plan.row('round bale', [-width * 0.4, depth * 0.44], [width * 0.4, depth * 0.44], 7, { keep: 0.7 });
      },
    },
    {
      name: 'orchard',
      about: 'Trees stand in rows, with chickens and ducks loose between the trunks. The birds dodge behind trees that the hole can only pass until it has grown enough to take them.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('barn', LARGE, 0, -depth * 0.44);
        walls();
        const orchard = { x: 0, z: depth * 0.06, width: width * 0.74, depth: depth * 0.56 };
        plan.area('grass', { ...orchard, width: orchard.width + 4, depth: orchard.depth + 4 });
        const every = plan.step.tiers < 4 ? 9 : 8;
        plan.grid('apple tree', orchard, every, every);
        const birds = ['chicken', 'duck'];
        plan.want(plan.pick(birds), 'apple tree');
        plan.grid(birds, orchard, every * 1.5, every, { keep: 0.75 });
        plan.grid(['apple crate', 'beehive'], { ...orchard, depth: orchard.depth - every }, every, every / 2, { keep: 0.42 });
        const herd = plan.large(['cow', 'pig', 'sheep']);
        plan.want(herd);
        for (const side of [-1, 1]) plan.heap(herd, side * width * 0.42, -depth * 0.3, 3, 3);
        plan.row(['wheelbarrow', 'bucket', 'watering can'], [-width * 0.4, depth * 0.45], [width * 0.4, depth * 0.45], 4);
      },
    },
    {
      name: 'stackyard',
      about: 'Lines of bales make lanes that lead away from the start. Pigs and sheep run along the lanes, so the player chooses which end to come in from.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('straw', { x: 0, z: 0, width: width * 0.82, depth: depth * 0.8 });
        plan.showpiece('barn', LARGE, plan.pick([-1, 1]) * width * 0.34, -depth * 0.43);
        walls();
        const apart = Math.max(1, depth / 50);
        const lanes = Math.max(3, Math.round((width * 0.72) / 8));
        const runners = plan.upTo(['cow', 'pig', 'sheep']);
        plan.want(...runners.slice(0, 2), 'round bale');
        for (let lane = 0; lane <= lanes; lane += 1) {
          const x = (lane / lanes - 0.5) * width * 0.74;
          plan.row(['hay bale', 'round bale', 'hay bale'], [x, -depth * 0.32], [x, depth * 0.34], 3.4 * apart, { turn: 90, keep: 0.72 });
          if (lane === lanes) continue;
          const middle = x + (width * 0.37) / lanes;
          plan.row(runners[lane % runners.length]!, [middle, -depth * 0.26], [middle, depth * 0.28], 5.6 * apart, { keep: 0.5, turn: plan.pick([0, 180]) });
          plan.row(['bucket', 'pitchfork', 'apple crate', 'milk churn'], [middle, -depth * 0.3], [middle, depth * 0.32], 2.6 * apart, { keep: 0.6 });
        }
        for (const side of [-1, 1]) plan.put(plan.large(MACHINES, 2), side * width * 0.42, depth * 0.42, { turn: side * 30 });
      },
    },
    {
      name: 'sunflower maze',
      from: 11,
      about: 'Sunflowers and corn stand in squares, one within another, with gaps on different sides. An animal that runs into the maze has to come out through a gap, where the hole can wait.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('barn', LARGE, 0, -depth * 0.44);
        walls();
        const animals = plan.shuffle(plan.upTo(ANIMALS)).slice(0, 2);
        plan.want(...animals);
        // The maze lies off to one side, and no two have their squares, their crops or their gaps in the same places.
        const [offX, offZ] = [plan.between(-0.07, 0.07) * width, plan.between(-0.03, 0.07) * depth];
        const crops = plan.shuffle(['sunflower', 'sweetcorn', 'cabbage', 'scarecrow']);
        const first = plan.between(0.13, 0.2);
        for (const [index, share] of [first, first + plan.between(0.1, 0.13), 0.37].entries()) {
          const [halfX, halfZ] = [width * share, depth * share * 0.95];
        plan.path('soil', 2.2, [[offX - halfX, offZ - halfZ], [offX + halfX, offZ - halfZ], [offX + halfX, offZ + halfZ], [offX - halfX, offZ + halfZ]], { closed: true, corner: 0.5 });
          const crop = crops[index]!;
          for (const side of [-1, 1]) {
            const [gapX, gapZ] = [plan.between(-0.7, 0.7), plan.between(-0.7, 0.7)];
            for (const [from, to] of [[-1, gapX - 0.3], [gapX + 0.3, 1]] as const) if (to - from > 0.15) plan.row(crop, [offX + from * halfX, offZ + side * halfZ], [offX + to * halfX, offZ + side * halfZ], 2.7);
            for (const [from, to] of [[-0.8, gapZ - 0.3], [gapZ + 0.3, 0.8]] as const) if (to - from > 0.15) plan.row(crop, [offX + side * halfX, offZ + from * halfZ], [offX + side * halfX, offZ + to * halfZ], 2.7);
          }
          const [sin, cos] = sinCos(plan.whole(0, 359));
          if (index > 0) plan.heap(animals[index - 1] ?? 'chicken', offX + sin * width * (share - 0.05), offZ + cos * depth * (share - 0.05), 2.8, 4);
        }
        plan.row(['scarecrow', 'pumpkin'], [-width * 0.44, depth * 0.44], [width * 0.44, depth * 0.44], 4);
        for (const side of [-1, 1]) plan.put(plan.large(MACHINES, 3), side * width * 0.45, -depth * 0.36);
      },
    },
    {
      name: 'market day',
      from: 31,
      about: 'Animals wait in small pens along the north, and carts and crates stand in rows to the south. The player loads up among the carts and then opens the pens one by one.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('straw', { x: 0, z: -depth * 0.26, width: width * 0.9, depth: depth * 0.3 });
        plan.path('path', 4, [[-width * 0.55, -depth * 0.05], [width * 0.55, -depth * 0.05]]);
        plan.showpiece('barn', LARGE, plan.pick([-1, 1]) * width * 0.38, depth * 0.36);
        walls();
        const animals = plan.shuffle(plan.upTo(ANIMALS)).slice(0, 4);
        plan.want(...animals);
        for (const [index, x] of [-0.36, -0.12, 0.12, 0.36].entries()) pen(plan, { x: x * width, z: -depth * 0.27, width: Math.max(8, width * 0.19), depth: Math.max(8, depth * 0.22) }, animals[index % animals.length]!, 4);
        for (const [index, z] of [0.12, 0.26, 0.4].entries()) {
          plan.row(plan.shuffle(['hay trailer', 'wheelbarrow', 'water trough', 'tractor']), [-width * 0.38, z * depth], [width * 0.24, z * depth], 7.5);
          plan.row(index === 1 ? ['pumpkin', 'cabbage'] : ['apple crate', 'milk churn', 'bucket'], [-width * 0.42, z * depth - 3], [width * 0.36, z * depth - 3], 2.8, { keep: 0.8 });
        }
      },
    },
    {
      name: 'harvest',
      from: 51,
      about: 'Bales lie in slanting lines over one great field, just as the baler left them. Animals graze between the lines and run along them, so the hole does best by coming across.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const field = { x: 0, z: depth * 0.03, width: width * 0.84, depth: depth * 0.76 };
        plan.area('straw', field);
        plan.showpiece('barn', LARGE, plan.pick([-1, 1]) * width * 0.4, -depth * 0.44);
        walls();
        const grazers = plan.upTo(['cow', 'sheep', 'pig']);
        plan.want('round bale', ...grazers);
        const lean = plan.pick([-1, 1]) * width * 0.1;
        const lines = 6;
        for (let line = 0; line < lines; line += 1) {
          const x = ((line + 0.5) / lines - 0.5) * width * 0.72;
          plan.row(line % 2 === 0 ? 'round bale' : 'hay bale', [x - lean, -depth * 0.3], [x + lean, depth * 0.36], 5, { turn: lean > 0 ? 65 : 115, keep: 0.8 });
          const middle = x + (width * 0.36) / lines;
          if (line < lines - 1) plan.heap(grazers[line % grazers.length] ?? 'chicken', middle, (line % 2 === 0 ? -0.18 : 0.2) * depth, 2.8, 3);
        }
        for (const side of [-1, 1]) plan.row(plan.upTo(MACHINES), [side * width * 0.46, -depth * 0.24], [side * width * 0.46, depth * 0.4], 8);
        plan.row(['pitchfork', 'milk churn', 'scarecrow'], [-width * 0.4, depth * 0.45], [width * 0.4, depth * 0.45], 4);
      },
    },
    {
      name: 'farmhouse green',
      from: 71,
      about: 'Buildings and machines stand round a green, each with a small flock of its own behind it. Every flock runs outwards and round the back, so the player picks one and goes round the other way.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const radius = Math.min(width, depth) * 0.29;
        plan.area('grass', { x: 0, z: 0, width: radius * 1.4, depth: radius * 1.4 }, 45);
        plan.showpiece('barn', LARGE, plan.pick([-1, 1]) * width * 0.38, -depth * 0.42);
        walls();
        const animals = plan.shuffle(plan.upTo(ANIMALS));
        plan.want(...animals.slice(0, 2), 'chicken coop', 'tractor');
        plan.ring(plan.upTo(['chicken coop', 'water tank', 'hay trailer', 'apple tree', 'tractor']), 0, 0, radius, 8, { face: 'in', gap: 0.8 });
        for (const [index, [x, z]] of ([[-1, -0.55], [1, -0.55], [-1, 0.6], [1, 0.6], [0, 1]] as const).entries()) plan.heap(animals[index % animals.length]!, x * width * 0.36, z * depth * 0.38, 3.2, 4);
        plan.ring(['pumpkin', 'cabbage', 'bucket', 'sunflower'], 0, 0, radius * 0.62, 14);
        plan.ring('beehive', 0, 0, radius * 0.36, 5, { start: 20 });
        for (const side of [-1, 1]) plan.row(['fence'], [side * width * 0.46, -depth * 0.36], [side * width * 0.46, depth * 0.36], 2.9, { turn: 90, keep: 0.7 });
      },
    },
  ],
  finish(plan) {
    // A field alone is no farm: there is always somebody to chase.
    const animals = Object.entries(RUNS).filter(([kind]) => plan.count(kind) > 0);
    // They notice sooner and tire later as the campaign goes on, but never outrun the hole.
    const more = 1 + Math.min(0.25, plan.step.course / 200);
    plan.mechanics.push({ type: 'flee', animals: Object.fromEntries(animals.map(([kind, run]) => [kind, { ...run, notice: Math.round(run.notice * more * 10) / 10, speed: Math.round(run.speed * more * 10) / 10 }])) });
  },
  dress(plan) {
    const { width, depth } = plan.step;
    plan.surface = 'meadow';
    for (const side of ['north', 'east', 'south', 'west'] as const) plan.backdrop(['fence'], side, { beyond: 0.33 });
    plan.stand('windmill', -width * 0.3, -depth / 2 - 6, 20);
    plan.stand('silo', width * 0.36, -depth / 2 - 6);
    plan.stand('chicken coop', width * 0.08, -depth / 2 - 3.4);
    for (const [x, z] of [[-0.1, -0.5], [0.22, -0.5]] as const) plan.stand('apple tree', x * width, z * depth - 4);
    for (const side of [-1, 1]) for (const z of [-0.3, 0.12]) plan.stand('apple tree', side * (width / 2 + 3.6), (z + plan.between(-0.08, 0.08)) * depth);
    plan.stand('tractor', width / 2 + 4, depth * 0.3, -70);
    plan.stand('hay trailer', -width / 2 - 3.8, depth * 0.36, 10);
  },
};
