import type { Spot } from '@noshwick/simulation';
import type { Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['half built house', 'cement lorry', 'scaffolding', 'site cabin', 'digger', 'road roller', 'forklift', 'water tank', 'scaffold tower', 'sand heap'] as const;
/** What a crane can carry, from the largest. All of it can hang from the hook at the height at which loads travel. */
const LOADS = ['dumper', 'girders', 'water tank', 'skip', 'pipes', 'portable toilet', 'generator', 'cable drum', 'brick pallet'] as const;
const MACHINES = ['digger', 'road roller', 'dumper', 'forklift', 'cement mixer', 'skip'] as const;
const MATERIALS = ['bricks', 'cement bag', 'planks', 'paint tin', 'bucket'] as const;
/** Metres from the edge to a crane's tower, and to where it picks up its loads. */
const TOWER = 7;
const PICK_UP = 3.4;

const tidy = (value: number) => Math.round(value * 100) / 100 + 0;

/**
 * Stands a crane beyond one edge. Its hook comes in over the edge at `at` metres along it, goes `reach` metres in, and
 * then runs along the Level for `run` metres, with its drops spread along that.
 */
function crane(plan: Plan, side: 'north' | 'east' | 'west', at: number, reach: number, run: number, drops: number, loads: readonly string[]): void {
  const half = (side === 'north' ? plan.step.depth : plan.step.width) / 2;
  const turnTo = (along: number, out: number): Spot => (side === 'north' ? [along, -out] : [side === 'west' ? -out : out, along]);
  const towards = run < 0 ? -1 : 1;
  const long = Math.min(Math.abs(run), 26);
  const path = [turnTo(at, half + PICK_UP), turnTo(at, half - reach), turnTo(at + towards * long, half - reach)];
  const spots = Array.from({ length: drops }, (_, index) => turnTo(at + towards * (4.6 + (index * (long - 5.4)) / Math.max(1, drops - 1)), half - reach));
  const here = new Set<string>();
  for (const [index, [x, z]] of spots.entries()) {
    const kind = loads[index % loads.length]!;
    if (!plan.put(kind, x, z, { turn: side === 'north' ? 0 : 90, gap: 0.6 })) continue;
    here.add(kind);
    plan.area('concrete', { x, z, width: 5.4, depth: 5.4 });
    plan.keepRound(x, z, 2.9);
  }
  if (here.size === 0) return;
  const placed = spots.filter(([x, z]) => plan.placements.some((each) => here.has(each.kind) && Math.abs(each.x - x) < 0.05 && Math.abs(each.z - z) < 0.05));
  const [x, z] = turnTo(at + towards * long * 0.4, half + TOWER);
  plan.want(...here);
  plan.mechanics.push({
    type: 'crane',
    x: tidy(x),
    z: tidy(z),
    path: path.map(([atX, atZ]): [number, number] => [tidy(atX), tidy(atZ)]),
    drops: placed.map(([atX, atZ]) => ({ x: tidy(atX), z: tidy(atZ) })),
    loads: [...here],
    first: plan.whole(3, 5),
    speed: 8.5,
    pause: 1,
  });
}

/** Different loads for one crane, the largest first. */
const chooseLoads = (plan: Plan, count: number) => plan.shuffle(plan.upTo(LOADS).slice(0, count + 2)).slice(0, count);

export const BUILDING_SITE: Recipe = {
  world: 'building site',
  landmark: 'crane',
  ease: -0.02,
  extras: { 3: ['bomb'], 6: ['bomb'], 7: ['weight'], 9: ['bomb', 'weight'] },
  later: [['bomb'], ['weight'], ['bomb', 'weight'], ['wall'], ['bomb', 'wall'], ['sorting']],
  look: 'fence',
  heavy: ['brick pallet', 'generator', 'cable drum', 'cement mixer'],
  treasure: ['water tank', 'skip', 'cement mixer', 'generator'],
  fillers: [
    'barrier', 'planks', 'traffic cone', 'bricks', 'hard hat', 'paint tin', 'toolbox', 'cement bag', 'bucket', 'lunch box', 'mug', 'plate compactor', 'road sign',
    'cable drum', 'cement mixer', 'portable toilet', 'site light', 'wheelbarrow', 'brick pallet', 'sand heap', 'scaffold tower', 'skip', 'water tank', 'digger', 'road roller', 'van', 'forklift', 'cement lorry', 'site cabin', 'scaffolding',
  ],
  patterns: [
    {
      name: 'north yard',
      about: 'One crane lays its loads out in a line along the north. The rest of the site is open, so the player keeps an eye on the marks and comes back for each load.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        crane(plan, 'north', -side * Math.min(13, width * 0.3), depth * 0.24, side * Math.min(26, width * 0.6), 4, chooseLoads(plan, 3));
        plan.area('concrete', { x: 0, z: -depth * 0.26, width: width * 0.8, depth: 7 });
        plan.path('path', 5, [[-width * 0.55, depth * 0.1], [0, depth * 0.06], [width * 0.55, depth * 0.12]]);
        plan.showpiece('crane', LARGE, side * width * 0.4, depth * 0.02);
        walls();
        plan.row(['barrier'], [-width * 0.36, -depth * 0.14], [width * 0.36, -depth * 0.14], 3.4, { keep: 0.8 });
        plan.grid([...MATERIALS], { x: 0, z: depth * 0.24, width: width * 0.7, depth: depth * 0.2 }, 3.4, 3, { keep: 0.6 });
        plan.row(plan.upTo(MACHINES), [-width * 0.4, depth * 0.42], [width * 0.4, depth * 0.42], 6.6, { turn: 90 });
      },
    },
    {
      name: 'two cranes',
      about: 'A crane on each side works down its own yard. They take turns, so something always lands on the side where the player isn\'t.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const run = Math.min(24, depth * 0.58);
        const drops = plan.step.tiers < 4 ? 3 : 4;
        crane(plan, 'west', -run * 0.5, width * 0.2, run, drops, chooseLoads(plan, 3));
        crane(plan, 'east', run * 0.5, width * 0.2, -run, drops, chooseLoads(plan, 3));
        for (const side of [-1, 1]) plan.area('concrete', { x: side * width * 0.3, z: 0, width: 8, depth: depth * 0.74 });
        plan.path('path', 5, [[0, -depth * 0.55], [0, depth * 0.55]]);
        plan.showpiece('crane', LARGE, 0, -depth * 0.4);
        walls();
        for (const side of [-1, 1]) {
          plan.row(['traffic cone', 'barrier'], [side * width * 0.17, -depth * 0.3], [side * width * 0.17, depth * 0.36], 3, { turn: 90 });
          plan.row(['scaffold tower', 'cement mixer', 'site light'], [side * width * 0.43, -depth * 0.36], [side * width * 0.43, depth * 0.42], 5.4);
        }
        plan.row(['bricks', 'cement bag', 'hard hat'], [-width * 0.08, 3], [-width * 0.08, depth * 0.42], 2);
        plan.row(['toolbox', 'paint tin', 'lunch box'], [width * 0.08, 3], [width * 0.08, depth * 0.42], 2);
      },
    },
    {
      name: 'haul road',
      about: 'A road runs across the site, lined with parked machines and cones, and a crane drops heavy loads at its far end. The player grows along the road to be ready for them.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const run = Math.min(22, depth * 0.54);
        crane(plan, side < 0 ? 'west' : 'east', -run * 0.5, width * 0.14, run, 4, chooseLoads(plan, 2));
        plan.path('path', 8, [[-width * 0.6, depth * 0.02], [width * 0.6, depth * 0.02]]);
        plan.showpiece('crane', LARGE, -side * width * 0.12, -depth * 0.4);
        walls();
        plan.want('digger', 'road roller', 'forklift');
        for (const [z, turn] of [[-0.17, 90], [0.2, -90]] as const) {
          plan.row(plan.upTo(MACHINES), [-side * width * 0.42, z * depth], [side * width * 0.16, z * depth], 6.4, { turn });
          plan.row('traffic cone', [-width * 0.4, (z * 0.55 + 0.01) * depth], [width * 0.2 * side, (z * 0.55 + 0.01) * depth], 3);
        }
        plan.grid(['bricks', 'planks', 'cement bag'], { x: -side * width * 0.12, z: depth * 0.36, width: width * 0.5, depth: depth * 0.1 }, 3, 2.4, { keep: 0.75 });
        plan.row(['sand heap', 'cable drum', 'portable toilet'], [-side * width * 0.42, -depth * 0.34], [side * width * 0.1, -depth * 0.34], 5);
      },
    },
    {
      name: 'brick stacks',
      about: 'Pallets of bricks stand in straight lanes like a small town, and a crane adds to them from above. The lanes hide what is round the corner, loads and all.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        crane(plan, 'north', side * Math.min(12, width * 0.3), depth * 0.2, -side * Math.min(24, width * 0.56), 4, chooseLoads(plan, 3));
        plan.area('concrete', { x: 0, z: depth * 0.12, width: width * 0.86, depth: depth * 0.62 });
        plan.showpiece('crane', LARGE, -side * width * 0.4, -depth * 0.02);
        walls();
        plan.want('brick pallet', 'cable drum', 'water tank');
        const every = plan.step.tiers < 4 ? 6 : 7;
        plan.grid(['brick pallet', 'cable drum', 'brick pallet', 'generator'], { x: 0, z: depth * 0.12, width: width * 0.76, depth: depth * 0.52 }, every, every, { keep: 0.62 });
        plan.grid(['bricks', 'planks', 'toolbox'], { x: every / 2, z: depth * 0.12 + every / 2, width: width * 0.7, depth: depth * 0.44 }, every, every, { keep: 0.75 });
        plan.row(['barrier', 'road sign'], [-width * 0.42, depth * 0.45], [width * 0.42, depth * 0.45], 3.6);
      },
    },
    {
      name: 'foundations',
      about: 'The ground floor of a building is marked out round the start, with barriers on all sides and machines beyond them. Two cranes feed it from the north and from one side.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const [halfX, halfZ] = [width * 0.24, depth * 0.23];
        crane(plan, 'north', -side * halfX * 1.1, depth * 0.17, side * Math.min(22, width * 0.44), 3, chooseLoads(plan, 2));
        crane(plan, side < 0 ? 'west' : 'east', -halfZ * 0.6, width * 0.13, Math.min(20, depth * 0.48), 3, chooseLoads(plan, 2));
        plan.area('concrete', { x: 0, z: 0, width: halfX * 2, depth: halfZ * 2 });
        plan.showpiece('crane', LARGE, -side * width * 0.36, depth * 0.05);
        walls();
        plan.want('scaffold tower', 'cement mixer', 'digger');
        for (const each of [-1, 1]) {
          plan.row(['barrier', 'barrier', 'traffic cone'], [-halfX, each * halfZ], [halfX, each * halfZ], 2.9, { keep: 0.85 });
          plan.row(['barrier', 'barrier', 'traffic cone'], [each * halfX, -halfZ + 1.8], [each * halfX, halfZ - 1.8], 2.9, { keep: 0.85, turn: 90 });
        }
        plan.grid(['bricks', 'cement bag', 'mug', 'hard hat'], { x: 0, z: 0, width: halfX * 1.6, depth: halfZ * 1.5 }, 2.9, 2.7, { keep: 0.6 });
        plan.row(plan.upTo(['scaffolding', 'cement mixer', 'scaffold tower', 'digger', 'sand heap']), [-width * 0.38, depth * 0.4], [width * 0.38, depth * 0.4], 6.8);
      },
    },
    {
      name: 'deep reach',
      from: 11,
      about: 'A crane reaches far into the site and sets its loads down close to the start. The stores stand round the outside, so the player goes out to grow and comes back for the loads.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const run = Math.min(24, depth * 0.56);
        // No crane reaches further than this.
        const reach = Math.min(18, width * 0.32);
        crane(plan, side < 0 ? 'west' : 'east', -run * 0.5, reach, run, 4, chooseLoads(plan, 3));
        plan.area('concrete', { x: side * (width / 2 - reach), z: 0, width: 8, depth: depth * 0.7 });
        plan.showpiece('crane', LARGE, -side * width * 0.36, -depth * 0.36);
        walls();
        plan.want('cement mixer', 'forklift', 'sand heap');
        plan.row(plan.upTo(MACHINES), [-width * 0.42, -depth * 0.43], [width * 0.42, -depth * 0.43], 7);
        plan.row(['sand heap', 'brick pallet', 'cement mixer'], [-width * 0.42, depth * 0.42], [width * 0.42, depth * 0.42], 5.6);
        plan.grid(['bricks', 'planks', 'paint tin', 'toolbox'], { x: -side * width * 0.24, z: depth * 0.04, width: width * 0.36, depth: depth * 0.5 }, 3.8, 3.6, { keep: 0.65 });
        plan.row(['barrier', 'traffic cone'], [side * width * 0.4, -depth * 0.3], [side * width * 0.4, depth * 0.3], 3, { turn: 90 });
      },
    },
    {
      name: 'road works',
      from: 31,
      about: 'A road from north to south has been dug up, with cones along both sides, while a crane works over the yard beside it. The road is quick to clear, and the yard is worth more.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const x = -side * width * 0.24;
        crane(plan, 'north', side * width * 0.08, depth * 0.3, side * Math.min(22, width * 0.36), 3, chooseLoads(plan, 3));
        plan.path('road', 8, [[x, -depth * 0.6], [x, depth * 0.6]]);
        plan.area('gravel', { x: side * width * 0.24, z: -depth * 0.1, width: width * 0.46, depth: depth * 0.6 });
        plan.showpiece('crane', LARGE, side * width * 0.34, depth * 0.34);
        walls();
        plan.want('road roller', 'digger', 'skip');
        for (const each of [-1, 1]) plan.row(['traffic cone', 'barrier'], [x + each * 5, -depth * 0.42], [x + each * 5, depth * 0.42], 3, { turn: 90 });
        plan.row(plan.upTo(MACHINES), [x, -depth * 0.36], [x, depth * 0.4], 8);
        plan.row(['road sign', 'site light', 'plate compactor'], [-side * width * 0.42, -depth * 0.36], [-side * width * 0.42, depth * 0.4], 5);
        plan.grid(['cement bag', 'bricks', 'bucket'], { x: side * width * 0.24, z: depth * 0.18, width: width * 0.36, depth: depth * 0.24 }, 3.6, 3.2, { keep: 0.7 });
      },
    },
    {
      name: 'three cranes',
      from: 51,
      about: 'Cranes work on three sides at once, each with a short row of marks. Somewhere a load is always on its way down, and the only quiet place is the middle, which is soon empty.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const run = Math.min(17, depth * 0.36);
        crane(plan, 'north', -Math.min(9, width * 0.16), depth * 0.17, Math.min(18, width * 0.32), 3, chooseLoads(plan, 2));
        crane(plan, 'west', depth * 0.02, width * 0.17, run, 3, chooseLoads(plan, 2));
        crane(plan, 'east', depth * 0.02, width * 0.17, run, 3, chooseLoads(plan, 2));
        plan.area('concrete', { x: 0, z: depth * 0.04, width: width * 0.4, depth: depth * 0.4 });
        plan.showpiece('crane', LARGE, 0, depth * 0.4);
        walls();
        plan.want('scaffold tower', 'generator', 'dumper');
        plan.grid(['bricks', 'cement bag', 'hard hat', 'planks'], { x: 0, z: depth * 0.04, width: width * 0.36, depth: depth * 0.34 }, 3.6, 3.4, { keep: 0.65 });
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['digger', 'road roller', 'forklift', 'skip']), [side * width * 0.28, -depth * 0.38], [side * width * 0.42, -depth * 0.12], 7);
          plan.row(['barrier', 'traffic cone', 'paint tin'], [side * width * 0.24, -depth * 0.22], [side * width * 0.24, depth * 0.42], 3.2, { turn: 90 });
          plan.row(['cement mixer', 'portable toilet', 'sand heap'], [side * width * 0.12, depth * 0.42], [side * width * 0.44, depth * 0.42], 5);
        }
      },
    },
    {
      name: 'machine depot',
      from: 71,
      about: 'Machines are parked nose to tail in long rows, and a crane loads the last of them from above. Every row needs a larger hole than the one before it, so the order matters.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        crane(plan, 'north', -side * Math.min(11, width * 0.24), depth * 0.15, side * Math.min(24, width * 0.5), 4, chooseLoads(plan, 3));
        plan.area('concrete', { x: 0, z: depth * 0.14, width: width * 0.9, depth: depth * 0.62 });
        plan.showpiece('crane', LARGE, -side * width * 0.4, -depth * 0.12);
        walls();
        plan.want('digger', 'road roller', 'dumper', 'forklift');
        const rows = [['cement mixer', 'wheelbarrow', 'generator'], plan.upTo(['dumper', 'forklift', 'skip']), plan.upTo(['digger', 'road roller', 'van', 'cement lorry'])];
        for (const [index, z] of [-0.08, 0.17, 0.38].entries()) {
          plan.row(rows[index]!, [-width * 0.36, z * depth], [width * 0.36, z * depth], index === 0 ? 5 : 7.4, { turn: 90 });
          plan.row(index === 1 ? ['traffic cone', 'toolbox'] : ['paint tin', 'bricks', 'bucket'], [-width * 0.4, (z + 0.1) * depth], [width * 0.4, (z + 0.1) * depth], 3);
        }
        for (const each of [-1, 1]) plan.row(['site light', 'barrier', 'cable drum'], [each * width * 0.45, -depth * 0.1], [each * width * 0.45, depth * 0.42], 4, { turn: 90 });
      },
    },
  ],
  dress(plan) {
    const { width, depth } = plan.step;
    plan.surface = 'earth';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['hoarding'], side, { beyond: 0.9 });
    // Beyond the hoarding, and beyond the towers of the cranes.
    plan.stand('building frame', -width * 0.24, -depth / 2 - 15);
    plan.stand('building frame', width * 0.26, -depth / 2 - 16, 180);
    for (const side of [-1, 1]) plan.stand('street tree', side * (width / 2 + 5), -depth / 2 - 6);
    plan.stand('site cabin', width / 2 + 5, depth * 0.44, -90);
    plan.stand('sand heap', -width / 2 - 5, depth * 0.44);
  },
};
