import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const BOATS = ['tugboat', 'fishing boat', 'sailing boat', 'motorboat', 'rowing boat'] as const;
const LARGE = ['harbour houses', 'warehouse', 'harbour office', 'harbour crane', 'container red', 'container blue', 'forklift', 'fish stall', 'cable reel'] as const;
const CONTAINERS = ['container red', 'container blue', 'container yellow'] as const;
const SMALL_AFLOAT = ['mooring buoy', 'life ring', 'barrel'] as const;

const round = (value: number) => Math.round(value * 100) / 100 + 0;

/** Whether some water reaches beyond an edge of the Level. */
const isAt = (plan: Plan, { x, z, width, depth }: Area, side: 'north' | 'east' | 'west' | 'south') => {
  if (side === 'north') return z - depth / 2 <= -plan.step.depth / 2;
  if (side === 'south') return z + depth / 2 >= plan.step.depth / 2;
  return side === 'west' ? x - width / 2 <= -plan.step.width / 2 : x + width / 2 >= plan.step.width / 2;
};

/** Lets in the tide. Water at an edge goes on beyond it, as far as anyone can see. */
function letIn(plan: Plan, water: readonly Area[], direction: number): void {
  const [halfX, halfZ] = [plan.step.width / 2, plan.step.depth / 2];
  for (const pool of water) {
    plan.keepArea({ ...pool, width: pool.width + 0.6, depth: pool.depth + 0.6 });
    for (const side of ['north', 'south'] as const) if (isAt(plan, pool, side)) plan.area('sea', { x: pool.x, z: (side === 'north' ? -1 : 1) * (halfZ + 30), width: pool.width >= plan.step.width ? 200 : pool.width, depth: 60 });
    for (const side of ['west', 'east'] as const) if (isAt(plan, pool, side)) plan.area('sea', { x: (side === 'west' ? -1 : 1) * (halfX + 30), z: pool.z, width: 60, depth: pool.depth });
  }
  plan.mechanics.push({
    type: 'tide',
    water: water.map(({ x, z, width, depth }) => ({ x: round(x), z: round(z), width: round(width), depth: round(depth) })),
    direction,
    runs: plan.whole(9, 11),
    speed: Math.round((1.2 + Math.min(0.5, plan.step.course / 40)) * 10) / 10,
    heaviest: Math.round(30 + Math.min(70, plan.step.course * 7)),
  });
}

/** Sets things afloat in a pool, wholly in the water. Returns how many found room. */
function float(plan: Plan, { x, z, width, depth }: Area, kinds: readonly string[], count: number): number {
  let afloat = 0;
  for (let index = 0; index < count; index += 1) {
    const kind = kinds[index % kinds.length]!;
    const [wide, , deep] = plan.shapeOf(kind).size;
    const turn = plan.pick([0, 90, 90, 180]);
    const [reachX, reachZ] = turn % 180 === 0 ? [wide / 2, deep / 2] : [deep / 2, wide / 2];
    const [roomX, roomZ] = [width / 2 - reachX - 0.3, depth / 2 - reachZ - 0.3];
    if (roomX <= 0 || roomZ <= 0) continue;
    for (let attempt = 0; attempt < 25; attempt += 1) {
      if (!plan.put(kind, x + plan.between(-roomX, roomX), z + plan.between(-roomZ, roomZ), { turn, free: true, gap: 0.7 })) continue;
      afloat += 1;
      break;
    }
  }
  return afloat;
}

/** Boats and small things that float, as many as a pool has room for. */
function fillPool(plan: Plan, pool: Area): void {
  const boats = plan.upTo(BOATS);
  plan.want(...plan.shuffle(boats.slice(0, 3)));
  const space = pool.width * pool.depth;
  float(plan, pool, boats, Math.max(2, Math.min(9, Math.round(space / 62))));
  float(plan, pool, ['channel buoy', ...SMALL_AFLOAT], Math.max(3, Math.min(10, Math.round(space / 48))));
}

/** Containers side by side, each a colour of its own. */
function stackYard(plan: Plan, x: number, z: number, count: number, turn: 0 | 90): void {
  const kinds = plan.upTo(CONTAINERS);
  if (kinds.length === 0) {
    plan.grid('cargo crate', { x, z, width: 6, depth: 4 }, 2.4, 2.4, { keep: 0.8 });
    return;
  }
  const every = 3.4;
  const reach = ((count - 1) * every) / 2;
  if (turn === 0) plan.row(plan.shuffle(kinds), [x - reach, z], [x + reach, z], every);
  else plan.row(plan.shuffle(kinds), [x, z - reach], [x, z + reach], every, { turn });
}

/** Whatever can stand beyond the edges that are quay, and boats off those that are sea. */
function surround(plan: Plan, water: readonly Area[]): void {
  const { width, depth } = plan.step;
  const isSea = (side: 'north' | 'east' | 'west' | 'south') => (along: number, half: number) =>
    water.some((pool) => isAt(plan, pool, side) && (side === 'north' || side === 'south' ? Math.abs(pool.x - along) < pool.width / 2 + half : Math.abs(pool.z - along) < pool.depth / 2 + half));
  plan.backdrop(['warehouse', 'harbour houses', 'harbour office'], 'north', { beyond: 1.2, apart: 1, skip: isSea('north') });
  for (const side of ['west', 'east'] as const) plan.backdrop(['container red', 'container blue', 'container yellow'], side, { beyond: 2.2, apart: 2.6, skip: isSea(side) });
  for (const side of ['north', 'west', 'east', 'south'] as const) {
    const pool = water.find((each) => isAt(plan, each, side));
    if (!pool) continue;
    if (side === 'north') {
      plan.stand('lighthouse', pool.x - pool.width * 0.36, -depth / 2 - 12);
      plan.stand('sailing boat', pool.x + pool.width * 0.1, -depth / 2 - 7, 60);
      plan.stand('tugboat', pool.x + pool.width * 0.34, -depth / 2 - 9, 100);
    } else if (side === 'south') plan.stand('sailing boat', pool.x, depth / 2 + 7, 80);
    else plan.stand('fishing boat', (side === 'west' ? -1 : 1) * (width / 2 + 7), pool.z, 20);
  }
}

export const HARBOUR: Recipe = {
  world: 'harbour',
  landmark: 'cargo ship',
  ease: 0.01,
  easeOf: { 3: 0.1, 4: 0.06 },
  extras: { 3: ['weight'], 6: ['weight'], 7: ['sorting'], 9: ['weight', 'sorting'] },
  later: [[], ['weight'], ['sorting'], ['weight', 'sorting'], ['bomb'], ['wall']],
  look: 'fence',
  heavy: ['anchor', 'cable reel', 'sack stack'],
  treasure: ['fish stall', 'fishing nets', 'cable reel', 'cargo crate'],
  fillers: [
    'rope fence', 'mooring bollard', 'barrel', 'rope coil', 'fish crate', 'gull', 'lobster pot', 'crab', 'oil drum', 'ship lantern', 'fuel pump', 'traffic cone', 'bucket', 'parcel',
    'anchor', 'cable reel', 'cargo crate', 'sack stack', 'fish stall', 'fishing nets', 'container red', 'container blue', 'container yellow', 'van', 'forklift', 'harbour office', 'harbour crane',
  ],
  patterns: [
    {
      name: 'north basin',
      about: 'The whole north is water, and its boats drift from one end to the other. The player feeds on the quay and goes in when the tide has brought the boats together.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const water = [{ x: 0, z: -depth * 0.34, width: width + 2, depth: depth * 0.32 + 1 }];
        letIn(plan, water, plan.pick([0, 180]));
        const inside = { x: 0, z: -depth * 0.31, width: width - 5, depth: depth * 0.24 };
        plan.path('road', 5, [[-width * 0.7, depth * 0.2], [width * 0.7, depth * 0.2]]);
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, plan.pick([-1, 1]) * width * 0.36, depth * 0.34);
        else plan.centrepiece = float(plan, inside, ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        fillPool(plan, inside);
        plan.row(['mooring bollard', 'rope coil'], [-width * 0.42, -depth * 0.12], [width * 0.42, -depth * 0.12], 2.8);
        for (const side of [-1, 1]) stackYard(plan, side * width * 0.3, depth * 0.08, 4, 0);
        plan.row(['fish stall', 'fishing nets', 'fish crate', 'lobster pot'], [-width * 0.38, depth * 0.4], [width * 0.38, depth * 0.4], 4);
      },
    },
    {
      name: 'canal',
      about: 'A canal crosses the south, and there are quays on both sides of it. The tide carries everything along it, so the player can wait at one end while the boats arrive.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const canal = { x: 0, z: depth * 0.26, width: width + 2, depth: Math.max(8, depth * 0.23) };
        letIn(plan, [canal], plan.pick([0, 180]));
        const inside = { ...canal, width: width - 5 };
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, plan.pick([-1, 1]) * width * 0.2, -depth * 0.41);
        else plan.centrepiece = float(plan, inside, ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        fillPool(plan, inside);
        for (const side of [-1, 1]) plan.row(['mooring bollard', 'life ring', 'rope fence'], [-width * 0.42, canal.z + side * (canal.depth / 2 + 1)], [width * 0.42, canal.z + side * (canal.depth / 2 + 1)], 3.4);
        plan.grid(['cargo crate', 'sack stack', 'cable reel'], { x: 0, z: -depth * 0.2, width: width * 0.7, depth: depth * 0.24 }, 5, 4.2, { keep: 0.7 });
        plan.row(['oil drum', 'barrel', 'fish crate'], [-width * 0.42, depth * 0.45], [width * 0.42, depth * 0.45], 2.6);
      },
    },
    {
      name: 'two docks',
      about: 'There is a dock on either side of the start, and the tide runs from north to south in both. While the boats of one are out of reach, those of the other are close.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const wide = Math.max(8, width * 0.24);
        const docks = [-1, 1].map((side) => ({ x: side * (width / 2 + 1 - (wide + 1) / 2), z: depth * 0.02, width: wide + 1, depth: depth * 0.66 }));
        letIn(plan, docks, 90);
        const insides = docks.map((dock) => ({ x: dock.x - Math.sign(dock.x) * 1.4, z: dock.z, width: dock.width - 3.8, depth: dock.depth }));
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, 0, -depth * 0.4);
        else plan.centrepiece = float(plan, plan.pick(insides), ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        for (const inside of insides) fillPool(plan, inside);
        for (const side of [-1, 1]) {
          plan.row(['mooring bollard', 'gull', 'rope coil'], [side * (width / 2 - wide - 1.6), -depth * 0.28], [side * (width / 2 - wide - 1.6), depth * 0.32], 2.6);
          stackYard(plan, side * width * 0.12, depth * 0.3, 3, 90);
        }
        plan.row(['forklift', 'cable reel', 'cargo crate'], [-width * 0.18, -depth * 0.22], [width * 0.18, -depth * 0.22], 4.6);
        plan.row(['lobster pot', 'fish crate', 'oil drum'], [-width * 0.4, depth * 0.44], [width * 0.4, depth * 0.44], 2.6);
      },
    },
    {
      name: 'harbour corner',
      about: 'The water turns a corner, and what drifts along one arm is squeezed into the bend. That is where the player finds the most, for as long as the tide runs that way.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const [wide, deep] = [Math.max(9, width * 0.26), Math.max(9, depth * 0.27)];
        const top = -depth / 2 - 1;
        const across = { x: 0, z: top + (deep + 1) / 2, width: width + 2, depth: deep + 1 };
        const down = { x: side * (width / 2 + 1 - (wide + 1) / 2), z: top + deep + 1 + depth * 0.19, width: wide + 1, depth: depth * 0.38 };
        letIn(plan, [across, down], side > 0 ? 0 : 180);
        const first = { x: 0, z: across.z + 1.2, width: width - 5, depth: across.depth - 3.4 };
        const second = { x: down.x - side * 1.4, z: down.z, width: down.width - 3.8, depth: down.depth };
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, -side * width * 0.36, depth * 0.36);
        else plan.centrepiece = float(plan, first, ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        fillPool(plan, first);
        fillPool(plan, second);
        plan.grid([...plan.shuffle(['cargo crate', 'sack stack', 'barrel'])], { x: -side * width * 0.16, z: depth * 0.16, width: width * 0.5, depth: depth * 0.36 }, 4.4, 4, { keep: 0.65 });
        plan.row(['fishing nets', 'fish stall', 'anchor'], [-side * width * 0.4, -depth * 0.12], [side * width * 0.14, -depth * 0.12], 5);
        stackYard(plan, side * width * 0.28, depth * 0.42, 4, 0);
      },
    },
    {
      name: 'fingers and piers',
      about: 'Narrow docks reach in from the sea with piers of planks between them. A boat in a dock can only go in and out, so each pier is a place to lie in wait.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const docks = width > 52 ? 4 : 3;
        const every = width / docks;
        const wide = Math.max(5.6, every * 0.46);
        const long = depth * 0.34;
        // An even number leaves a pier ahead of the start, and an odd one a dock.
        const water = Array.from({ length: docks }, (_, index) => ({ x: (index - (docks - 1) / 2) * every, z: -depth / 2 - 1 + (long + 1) / 2, width: wide, depth: long + 1 }));
        letIn(plan, water, 90);
        for (let pier = 1; pier < docks; pier += 1) plan.area('planks', { x: (pier - docks / 2) * every, z: -depth / 2 + long / 2, width: every - wide, depth: long });
        const insides = water.map((dock) => ({ ...dock, z: dock.z + 1.6, depth: dock.depth - 3.8 }));
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, plan.pick([-1, 1]) * width * 0.34, depth * 0.38);
        else plan.centrepiece = float(plan, plan.pick(insides), ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        for (const inside of insides) fillPool(plan, inside);
        for (let pier = 1; pier < docks; pier += 1) plan.row(['rope coil', 'lobster pot', 'mooring bollard', 'gull'], [(pier - docks / 2) * every, -depth * 0.42], [(pier - docks / 2) * every, -depth * 0.18], 2.3);
        plan.row(['cargo crate', 'cable reel', 'sack stack', 'anchor'], [-width * 0.42, depth * 0.1], [width * 0.42, depth * 0.1], 4.2);
        for (const side of [-1, 1]) stackYard(plan, side * width * 0.16, depth * 0.3, 4, 0);
      },
    },
    {
      name: 'sea wall',
      from: 11,
      about: 'There is water to the north and to the south, and a long quay between them. The tide runs the same way in both, so the boats of either gather at one end of the quay together.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const deep = Math.max(7.5, depth * 0.2);
        const water = [-1, 1].map((side) => ({ x: 0, z: side * (depth / 2 + 1 - (deep + 1) / 2), width: width + 2, depth: deep + 1 }));
        letIn(plan, water, plan.pick([0, 180]));
        const insides = water.map((pool) => ({ x: 0, z: pool.z - Math.sign(pool.z) * 1.4, width: width - 5, depth: pool.depth - 3.8 }));
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, plan.pick([-1, 1]) * width * 0.38, 0);
        else plan.centrepiece = float(plan, insides[0]!, ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        for (const inside of insides) fillPool(plan, inside);
        for (const side of [-1, 1]) {
          plan.row(['mooring bollard', 'rope coil', 'gull'], [-width * 0.42, side * (depth / 2 - deep - 1.4)], [width * 0.42, side * (depth / 2 - deep - 1.4)], 3);
          stackYard(plan, side * width * 0.28, 0, 4, 0);
        }
        plan.row(['fish stall', 'cargo crate', 'cable reel'], [-width * 0.4, -depth * 0.14], [width * 0.4, -depth * 0.14], 5);
        plan.row(['sack stack', 'fishing nets', 'fish crate'], [-width * 0.4, depth * 0.14], [width * 0.4, depth * 0.14], 4.6);
      },
    },
    {
      name: 'inner basins',
      from: 31,
      about: 'Two basins lie inland in opposite corners, with quay on every side. Nothing can drift away from them, and the player walks round each to meet the boats at whichever end they are.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const water = [-1, 1].map((end) => ({ x: end * side * width * 0.24, z: end * depth * 0.24, width: width * 0.38, depth: depth * 0.28 }));
        plan.path('road', 5, [[-width * 0.8, 0], [width * 0.8, 0]]);
        for (const { x, z, width: wide, depth: deep } of water) plan.area('planks', { x, z, width: wide + 5, depth: deep + 5 });
        letIn(plan, water, plan.pick([0, 180]));
        const insides = water.map((pool) => ({ ...pool, width: pool.width - 2, depth: pool.depth - 1 }));
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, side * width * 0.3, -depth * 0.36);
        else plan.centrepiece = float(plan, insides[0]!, ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        for (const inside of insides) fillPool(plan, inside);
        for (const { x, z, width: wide, depth: deep } of water) for (const edge of [-1, 1]) plan.row(['mooring bollard', 'rope fence', 'life ring'], [x - wide / 2, z + edge * (deep / 2 + 1.3)], [x + wide / 2, z + edge * (deep / 2 + 1.3)], 3);
        for (const end of [-1, 1]) {
          const yard = { x: -end * side * width * 0.27, z: end * depth * 0.24, width: width * 0.3, depth: depth * 0.26 };
          plan.grid(plan.shuffle(['cargo crate', 'sack stack', 'cable reel', 'fish stall']), yard, 5, 4.4, { keep: 0.7 });
          stackYard(plan, yard.x, end * depth * 0.43, 3, 0);
        }
        plan.row(['oil drum', 'barrel', 'lobster pot'], [-width * 0.44, side * 1.6], [width * 0.44, side * 1.6], 3);
      },
    },
    {
      name: 'open side',
      from: 51,
      about: 'The whole of one side is sea, and the town crowds up to it on the other. The tide takes the boats from north to south and back, so the player waits by the pier in the middle.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const wide = Math.max(9, width * 0.29);
        const pool = { x: side * (width / 2 + 1 - (wide + 1) / 2), z: 0, width: wide + 1, depth: depth + 2 };
        letIn(plan, [pool], 90);
        const inside = { x: pool.x - side * 1.4, z: 0, width: pool.width - 3.8, depth: depth - 5 };
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, -side * width * 0.36, -depth * 0.38);
        else plan.centrepiece = float(plan, inside, ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        fillPool(plan, inside);
        const edge = side * (width / 2 - wide - 1.6);
        plan.row(['mooring bollard', 'rope coil', 'gull', 'lobster pot'], [edge, -depth * 0.42], [edge, depth * 0.42], 2.6);
        for (const z of [-0.24, 0.12, 0.36]) stackYard(plan, -side * width * 0.32, z * depth, 4, 0);
        plan.row(['fish stall', 'anchor', 'fishing nets'], [edge - side * 5, -depth * 0.38], [edge - side * 5, depth * 0.4], 5, { turn: 90 });
        plan.grid(['cargo crate', 'barrel', 'sack stack'], { x: -side * width * 0.14, z: depth * 0.02, width: width * 0.26, depth: depth * 0.6 }, 4.6, 4.2, { keep: 0.55 });
      },
    },
    {
      name: 'row of locks',
      from: 71,
      about: 'Three small basins lie in a row with bridges of quay between them. Each holds its own boats at its own end, and the hole crosses the bridges to be at the right one in time.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const up = plan.pick([-1, 1]);
        const every = width * 0.31;
        const water = [-1, 0, 1].map((index) => ({ x: index * every, z: up * depth * 0.27, width: every - Math.max(4.6, width * 0.08), depth: depth * 0.3 }));
        for (const index of [-0.5, 0.5]) plan.area('planks', { x: index * every, z: up * depth * 0.27, width: Math.max(4.6, width * 0.08), depth: depth * 0.3 });
        plan.path('road', 5, [[-width * 0.8, -up * depth * 0.05], [width * 0.8, -up * depth * 0.05]]);
        letIn(plan, water, plan.pick([0, 90]));
        const insides = water.map((pool) => ({ ...pool, width: pool.width - 1.2, depth: pool.depth - 1.2 }));
        if (!plan.step.isFinale) plan.showpiece('cargo ship', LARGE, plan.pick([-1, 1]) * width * 0.34, -up * depth * 0.38);
        else plan.centrepiece = float(plan, insides[1]!, ['cargo ship'], 1) === 1 ? 'cargo ship' : null;
        walls();
        for (const inside of insides) fillPool(plan, inside);
        for (const index of [-0.5, 0.5]) plan.row(['life ring', 'mooring bollard'], [index * every, up * depth * 0.14], [index * every, up * depth * 0.42], 2.6);
        plan.row(['rope fence', 'mooring bollard', 'gull'], [-width * 0.44, up * depth * 0.09], [width * 0.44, up * depth * 0.09], 3.2);
        for (const side of [-1, 1]) stackYard(plan, side * width * 0.2, -up * depth * 0.18, 4, 0);
        plan.grid(['cargo crate', 'cable reel', 'fish stall', 'sack stack'], { x: 0, z: -up * depth * 0.34, width: width * 0.8, depth: depth * 0.14 }, 5, 4.4, { keep: 0.7 });
        plan.row(['oil drum', 'fish crate', 'lobster pot'], [-width * 0.42, up * depth * 0.45], [width * 0.42, up * depth * 0.45], 3);
      },
    },
  ],
  dress(plan) {
    plan.surface = 'quay';
    const tide = plan.mechanics.find((mechanic) => mechanic.type === 'tide');
    if (tide?.type === 'tide') surround(plan, tide.water.map(({ x, z, width, depth }) => ({ x, z, width, depth })));
  },
};
