import type { Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const GROCERIES = ['tin', 'cereal box', 'drinks bottle', 'kitchen roll'] as const;
const LARGE = ['deli counter', 'trolley shelter', 'pallet rack', 'forklift', 'checkout', 'fruit stand', 'chest freezer'] as const;
const FRONT = ['checkout', 'fruit stand', 'chest freezer'] as const;

/** One stack of shelves with groceries on top. It counts as a tower once it is three high. */
function stack(plan: Plan, x: number, z: number, turn: 0 | 90, high: number, goods: string): void {
  let top = 0;
  for (let level = 0; level < high; level += 1) {
    if (!plan.put('shelf', x, z, { turn, raised: top })) break;
    top = Math.round((top + 0.9) * 100) / 100;
  }
  if (top === 0) return;
  for (const along of [-0.55, 0.55]) plan.put(goods, x + (turn === 0 ? along : 0), z + (turn === 0 ? 0 : along), { turn, raised: top });
}

/** Shelves side by side in a line, all of about the same height. */
function aisle(plan: Plan, fromX: number, fromZ: number, toX: number, toZ: number, high: number): void {
  const turn = fromX === toX ? 90 : 0;
  const long = Math.abs(toX - fromX) + Math.abs(toZ - fromZ);
  const count = Math.max(1, Math.floor(long / 2.45) + 1);
  const goods = plan.pick(GROCERIES);
  for (let index = 0; index < count; index += 1) {
    const share = count === 1 ? 0.5 : index / (count - 1);
    // Some gaps to steer through, and some shelves lower than others.
    if (plan.chance(0.14)) continue;
    stack(plan, fromX + (toX - fromX) * share, fromZ + (toZ - fromZ) * share, turn, plan.chance(0.25) ? Math.max(1, high - 1) : high, goods);
  }
}

/** A pyramid of things with flat tops: a square of them, a smaller square on that, and one on top. */
function pyramid(plan: Plan, kind: string, x: number, z: number, side: number): void {
  const [wide, high, deep] = plan.shapeOf(kind).size;
  for (let level = 0; level < side; level += 1) {
    const across = side - level;
    for (let row = 0; row < across; row += 1) {
      for (let column = 0; column < across; column += 1) {
        plan.put(kind, x + (column - (across - 1) / 2) * (wide + 0.02), z + (row - (across - 1) / 2) * (deep + 0.02), { raised: level * high, gap: 0.01 });
      }
    }
  }
}

/** A pallet or a rack with parcels piled on it. */
function load(plan: Plan, kind: string, x: number, z: number, turn: 0 | 90): void {
  if (!plan.put(kind, x, z, { turn })) return;
  const [wide, high] = plan.shapeOf(kind).size;
  const count = Math.max(1, Math.floor(wide / 1.05));
  for (let index = 0; index < count; index += 1) {
    const along = (index - (count - 1) / 2) * 1.05;
    plan.put('parcel', x + (turn === 0 ? along : 0), z + (turn === 0 ? 0 : along), { turn, raised: high });
  }
}

/** Shelves three high once the hole can grow enough to undermine them quickly, and two before. */
const highOf = (plan: Plan) => (plan.step.tiers > 3 ? 3 : 2);

export const SUPERMARKET: Recipe = {
  world: 'supermarket',
  landmark: 'delivery lorry',
  ease: 0,
  extras: { 3: ['sorting'], 6: ['wall'], 7: ['sorting'], 9: ['wall', 'sorting'] },
  later: [[], ['sorting'], ['wall'], ['weight'], ['sorting', 'weight'], ['wall', 'gate']],
  look: 'fence',
  keys: ['shopping basket', 'wet floor sign', 'pineapple'],
  heavy: ['chest freezer', 'drinks fridge', 'pallet'],
  treasure: ['fruit stand', 'chest freezer', 'drinks fridge', 'flower stand', 'trolley'],
  fillers: [
    'tin', 'cereal box', 'milk carton', 'apple crate', 'watermelon', 'pumpkin', 'cabbage', 'pineapple', 'shopping basket', 'wet floor sign', 'parcel', 'kitchen roll', 'traffic cone', 'cheese', 'bread loaf', 'litter bin',
    'flower stand', 'trolley', 'drinks fridge', 'rocket ride', 'fruit stand', 'pallet', 'chest freezer', 'skip', 'pallet rack', 'forklift', 'checkout', 'deli counter', 'trolley shelter',
  ],
  patterns: [
    {
      name: 'long aisles',
      about: 'Tall shelves run from north to south on both sides of the start. Undermining the end of a row brings down one stack at a time, and the goods scatter along the aisle.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('delivery lorry', LARGE, 0, -depth * 0.4);
        walls();
        const rows = width > 44 ? [-0.36, -0.2, 0.2, 0.36] : [-0.3, -0.13, 0.13, 0.3];
        for (const x of rows) for (const side of [-1, 1]) aisle(plan, x * width, side * depth * 0.09, x * width, side * depth * (0.14 + Math.min(0.12, 10 / depth)), highOf(plan));
        plan.want('checkout', 'chest freezer', 'trolley');
        plan.row(plan.upTo(FRONT), [-width * 0.36, depth * 0.41], [width * 0.36, depth * 0.41], 7.4);
        plan.row(['drinks fridge', 'chest freezer'], [-width * 0.4, -depth * 0.42], [width * 0.4, -depth * 0.42], 5);
        plan.row(['apple crate', 'watermelon', 'pumpkin'], [0, 3], [0, depth * 0.3], 2);
      },
    },
    {
      name: 'cross aisles',
      about: 'The shelves lie across the shop in long walls with a few ways through. The hole has to go round, or eat its own way through and bring the wall down.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('delivery lorry', LARGE, plan.pick([-1, 1]) * width * 0.34, -depth * 0.4);
        walls();
        for (const [index, z] of [-0.27, -0.13, 0.15, 0.29].entries()) {
          const shift = (index % 2 === 0 ? 1 : -1) * width * 0.05;
          const half = Math.min(width * 0.3, 11);
          aisle(plan, shift - half, z * depth, shift + half, z * depth, index % 2 === 0 ? highOf(plan) : highOf(plan) - 1);
        }
        plan.want('drinks fridge', 'fruit stand', 'checkout');
        for (const side of [-1, 1]) plan.row(['drinks fridge', 'chest freezer', 'flower stand'], [side * width * 0.43, -depth * 0.3], [side * width * 0.43, depth * 0.3], 4.6, { turn: side * -90 });
        plan.row(plan.upTo(FRONT), [-width * 0.34, depth * 0.43], [width * 0.34, depth * 0.43], 7);
        plan.row(['milk carton', 'shopping basket', 'cheese', 'bread loaf'], [-width * 0.36, 0], [width * 0.36, 0], 2.6);
      },
    },
    {
      name: 'special offers',
      about: 'Pyramids of tins and crates stand on an open floor. Each one is a feast for a small hole, if it comes from the side where the fall leaves the goods within reach.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('delivery lorry', LARGE, 0, -depth * 0.4);
        walls();
        plan.want('flower stand', 'trolley', 'fruit stand');
        const spots = [[-0.2, -0.16], [0.2, -0.16], [-0.2, 0.2], [0.2, 0.2], [-0.38, 0.02], [0.38, 0.02], [0, 0.3]] as const;
        const kinds = plan.shuffle(['tin', 'apple crate', 'parcel']);
        spots.slice(0, plan.step.tiers + 2).forEach(([x, z], index) => {
          const kind = kinds[index % kinds.length]!;
          plan.area('mat', { x: x * width, z: z * depth, width: 5, depth: 5 });
          pyramid(plan, kind, x * width, z * depth, kind === 'tin' || index % 3 === 0 ? 3 : 2);
        });
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['fruit stand', 'flower stand', 'checkout']), [-width * 0.42, side * depth * 0.43], [width * 0.42, side * depth * 0.43], 6.4);
          aisle(plan, side * width * 0.44, -depth * 0.32, side * width * 0.44, -depth * 0.2, 2);
        }
        plan.heap(['trolley', 'shopping basket'], width * 0.02, depth * 0.12, 4.6, 6);
      },
    },
    {
      name: 'stockroom',
      about: 'Pallets and racks piled with parcels fill the back of the shop. The piles are too large to swallow at first, so the player knocks the parcels down and lives off those.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('concrete', { x: 0, z: -depth * 0.2, width: width * 0.94, depth: depth * 0.52 });
        plan.showpiece('delivery lorry', LARGE, plan.pick([-1, 1]) * width * 0.36, -depth * 0.36);
        walls();
        plan.want('pallet rack', 'pallet', 'forklift', 'skip');
        const racks = plan.step.tiers > 3 ? 'pallet rack' : 'pallet';
        for (const z of [-0.38, -0.2]) for (const x of [-0.3, -0.12, 0.12, 0.3]) load(plan, z < -0.3 ? racks : 'pallet', x * width, z * depth, 0);
        for (const side of [-1, 1]) {
          plan.put(plan.large(['forklift', 'trolley']), side * width * 0.42, -depth * 0.04, { turn: side * 40 });
          load(plan, 'pallet', side * width * 0.38, depth * 0.12, 90);
          aisle(plan, side * width * 0.2, depth * 0.24, side * width * 0.2, depth * 0.36, highOf(plan));
        }
        plan.row(plan.upTo(FRONT), [-width * 0.3, depth * 0.44], [width * 0.3, depth * 0.44], 7.4);
        plan.row(['traffic cone', 'parcel', 'litter bin'], [-width * 0.42, -depth * 0.1], [width * 0.42, -depth * 0.1], 2.8);
      },
    },
    {
      name: 'market hall',
      about: 'Counters and stands make a ring round the start, with short shelves pointing outwards like spokes. Going round is quick, and each spoke is a stack to topple.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const radius = Math.min(width, depth) * 0.23;
        plan.showpiece('delivery lorry', LARGE, plan.pick([-1, 1]) * width * 0.38, -depth * 0.38);
        walls();
        plan.want('deli counter', 'fruit stand', 'flower stand');
        plan.ring(plan.upTo(['deli counter', 'fruit stand', 'flower stand', 'chest freezer']), 0, 0, radius, 8, { face: 'out', start: 22.5 });
        for (const [x, z] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
          const [from, to] = [radius + 3, radius + 3 + (x === 0 ? depth : width) * 0.12];
          aisle(plan, x * from, z * from, x * to, z * to, highOf(plan));
        }
        for (const x of [-1, 1]) for (const z of [-1, 1]) pyramid(plan, plan.pick(['apple crate', 'tin']), x * width * 0.33, z * depth * 0.33, 2);
        plan.ring(['watermelon', 'cabbage', 'pineapple', 'pumpkin'], 0, 0, radius - 2.6, 12);
        plan.row(plan.upTo(FRONT), [-width * 0.36, depth * 0.44], [width * 0.36, depth * 0.44], 7.4);
      },
    },
    {
      name: 'pinwheel',
      from: 11,
      about: 'Short aisles turn this way and that like the sails of a windmill. No two ends point at each other, so there is always another stack to undermine just round the corner.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('delivery lorry', LARGE, plan.pick([-1, 1]) * width * 0.36, -depth * 0.4);
        walls();
        const half = 2.6;
        for (const [index, [x, z]] of ([[-0.17, -0.2], [0.17, -0.14], [0.17, 0.2], [-0.17, 0.14], [-0.38, 0.02], [0.38, 0.02]] as const).entries()) {
          const [atX, atZ] = [x * width, z * depth];
          if (index % 2 === 0) aisle(plan, atX - half, atZ, atX + half, atZ, highOf(plan));
          else aisle(plan, atX, atZ - half, atX, atZ + half, highOf(plan));
        }
        plan.want('flower stand', 'chest freezer', 'checkout');
        for (const side of [-1, 1]) plan.row(['chest freezer', 'flower stand', 'trolley'], [side * width * 0.28, -depth * 0.34], [side * width * 0.28, depth * 0.36], 5.6, { turn: 90 });
        plan.row(plan.upTo(FRONT), [-width * 0.38, depth * 0.43], [width * 0.38, depth * 0.43], 7.6);
        plan.ring(['pumpkin', 'cabbage', 'milk carton'], 0, 0, 5.6, 11);
      },
    },
    {
      name: 'checkout rush',
      from: 31,
      about: 'A long line of checkouts crosses the shop, with trolleys queueing at each. The groceries are all behind it, so the hole eats its way along the shelves before it can clear the tills.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('mat', { x: 0, z: depth * 0.27, width: width * 0.9, depth: depth * 0.2 });
        plan.showpiece('delivery lorry', LARGE, 0, depth * 0.41);
        walls();
        plan.want('checkout', 'trolley', 'fruit stand');
        plan.row(plan.upTo(['checkout', 'fruit stand']), [-width * 0.38, depth * 0.24], [width * 0.38, depth * 0.24], 8, { turn: 90 });
        plan.row(['trolley', 'shopping basket', 'shopping basket'], [-width * 0.42, depth * 0.36], [width * 0.42, depth * 0.36], 3.6);
        for (const x of [-0.34, -0.17, 0.17, 0.34]) aisle(plan, x * width, -depth * 0.32, x * width, -depth * 0.32 + 7.4, highOf(plan));
        for (const side of [-1, 1]) plan.row(['drinks fridge', 'chest freezer'], [side * width * 0.45, -depth * 0.36], [side * width * 0.45, depth * 0.1], 4.8, { turn: side * -90 });
        plan.row(['cheese', 'bread loaf', 'pineapple', 'watermelon'], [-width * 0.4, depth * 0.08], [width * 0.4, depth * 0.08], 2.8);
        plan.row(['apple crate', 'kitchen roll'], [0, -depth * 0.4], [0, -depth * 0.1], 2.6);
      },
    },
    {
      name: 'shop within a shop',
      from: 51,
      about: 'Shelves close off a square round the start, open only at its corners. The hole can live off the inside for a while, then leave by a corner or straight through the shelves.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [halfX, halfZ] = [width * 0.21, depth * 0.22];
        plan.area('boards', { x: 0, z: 0, width: halfX * 2, depth: halfZ * 2 });
        plan.showpiece('delivery lorry', LARGE, plan.pick([-1, 1]) * width * 0.2, -depth * 0.41);
        walls();
        const [reachX, reachZ] = [Math.min(halfX - 3.4, 6.2), Math.min(halfZ - 3.4, 6.2)];
        for (const side of [-1, 1]) {
          aisle(plan, -reachX, side * halfZ, reachX, side * halfZ, highOf(plan));
          aisle(plan, side * halfX, -reachZ, side * halfX, reachZ, highOf(plan));
        }
        plan.want('deli counter', 'drinks fridge', 'fruit stand');
        plan.ring(['cheese', 'bread loaf', 'milk carton', 'wet floor sign'], 0, 0, Math.min(halfX, halfZ) * 0.6, 12);
        for (const x of [-1, 1]) for (const z of [-1, 1]) pyramid(plan, plan.pick(['tin', 'apple crate']), x * width * 0.36, z * depth * 0.32, 2);
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['fruit stand', 'drinks fridge', 'flower stand']), [side * width * 0.42, -depth * 0.2], [side * width * 0.42, depth * 0.2], 5.4, { turn: side * -90 });
          plan.row(['trolley', 'pallet', 'chest freezer'], [-width * 0.4, side * depth * 0.43], [width * 0.4, side * depth * 0.43], 6);
        }
      },
    },
    {
      name: 'seasonal avenue',
      from: 71,
      about: 'Pyramids line an avenue from one end of the shop to the other, with shelves behind them. Each pyramid falls into the avenue, so a run down the middle meets one spill after another.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.path('mat', 7, [[0, -depth * 0.36], [0, depth * 0.46]]);
        plan.showpiece('delivery lorry', LARGE, 0, -depth * 0.41);
        walls();
        plan.want('flower stand', 'rocket ride', 'chest freezer', 'checkout');
        const kinds = plan.shuffle(['tin', 'apple crate', 'parcel']);
        for (const [index, z] of [-0.24, -0.06, 0.12, 0.3].entries()) for (const side of [-1, 1]) pyramid(plan, kinds[index % kinds.length]!, side * width * 0.14, z * depth, 2);
        for (const side of [-1, 1]) {
          for (const z of [-0.22, 0.14]) aisle(plan, side * width * 0.29, z * depth, side * width * 0.29, z * depth + 5, highOf(plan));
          plan.row(['rocket ride', 'flower stand', 'trolley', 'chest freezer'], [side * width * 0.42, -depth * 0.38], [side * width * 0.42, depth * 0.38], 5.2, { turn: side * -90 });
          plan.row(plan.upTo(FRONT), [side * width * 0.14, depth * 0.44], [side * width * 0.4, depth * 0.44], 7.4);
        }
        plan.row(['watermelon', 'pumpkin', 'cereal box'], [0, 3], [0, depth * 0.42], 2.4);
      },
    },
  ],
  finish(plan) {
    plan.mechanics.push({ type: 'topple', stability: 0.4, scatter: Math.round((2.6 + Math.min(0.8, plan.step.course / 80)) * 10) / 10 });
  },
  dress(plan) {
    plan.surface = 'tiles';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['shop wall'], side, { beyond: 0.6 });
  },
};
