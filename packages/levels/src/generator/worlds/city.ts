import type { Spot } from '@noshwick/simulation';
import { cornersOf, putAlong } from '../lines.ts';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const VEHICLES = ['bus', 'van', 'taxi', 'car', 'police car', 'scooter'] as const;
const STALLS = ['newsstand', 'hot dog cart', 'cafe table'] as const;
const SHOPS = ['bakery', 'corner shop', 'fountain', 'billboard', 'bus shelter', 'newsstand'] as const;
const LANE = 3.4;

/** Lays a road round a rectangle, with a lane in each direction if it is wide enough for two, and fills it with traffic. */
function layRoad(plan: Plan, around: Area, lanes: 1 | 2, corner: number, every: number): void {
  const middle = cornersOf(around);
  plan.path('road', lanes * LANE, middle, { closed: true, corner });
  plan.keepLine(middle, lanes * LANE + 0.4, { closed: true, corner });
  const offsets = lanes === 1 ? [0] : [-LANE / 2, LANE / 2];
  const vehicles = plan.upTo(VEHICLES);
  plan.want(...plan.shuffle(vehicles.slice(0, 3)));
  offsets.forEach((offset, lane) => {
    const route = cornersOf({ ...around, width: around.width + 2 * offset, depth: around.depth + 2 * offset }, lane === 1);
    const bend = Math.max(2.5, corner + offset);
    const kinds = putAlong(plan, route, bend, true, plan.shuffle(vehicles), every);
    if (kinds.length === 0) return;
    plan.mechanics.push({
      type: 'traffic',
      route: route.map(([x, z]): [number, number] => [Math.round(x * 100) / 100, Math.round(z * 100) / 100]),
      corner: bend,
      vehicles: kinds,
      speed: Math.round((2.5 + lane * 0.5 + plan.step.course * 0.02) * 10) / 10,
    });
  });
}

/** Paints a crossing over a road that runs from west to east (or from north to south) at a spot. */
function cross(plan: Plan, x: number, z: number, isAcross: boolean, lanes: number): void {
  const half = (lanes * LANE) / 2;
  const points: Spot[] = isAcross ? [[x, z - half], [x, z + half]] : [[x - half, z], [x + half, z]];
  plan.path('crossing', 3, points);
}

export const CITY: Recipe = {
  world: 'city',
  landmark: 'skyscraper',
  ease: 0,
  extras: { 6: ['wall'], 9: ['wall', 'gate'] },
  later: [[], ['wall'], ['bomb'], ['wall', 'gate'], ['sorting'], ['bomb', 'wall']],
  look: 'fence',
  keys: ['post box', 'phone box', 'parcel'],
  treasure: ['newsstand', 'cafe table', 'hot dog cart', 'phone box'],
  fillers: [
    'bollard', 'pigeon', 'traffic cone', 'parcel', 'litter bin', 'flower tub', 'post box', 'road sign', 'fire hydrant', 'traffic light',
    'bench', 'street lamp', 'phone box', 'hot dog cart', 'cafe table', 'street tree', 'skip', 'bus shelter', 'newsstand', 'apple tree', 'billboard', 'fountain', 'corner shop', 'bakery',
  ],
  patterns: [
    {
      name: 'ring road',
      about: 'A park inside a busy ring. Everything small is in the middle, so the hole has to cross the traffic once it has grown.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const ring = { x: 0, z: 0, width: width * 0.66, depth: depth * 0.64 };
        const lanes = width > 40 ? 2 : 1;
        plan.area('grass', { ...ring, width: ring.width - lanes * LANE - 3, depth: ring.depth - lanes * LANE - 3 });
        plan.path('path', 2.4, [[-ring.width / 2 + 3, 0], [ring.width / 2 - 3, 0]]);
        layRoad(plan, ring, lanes, 5, 10);
        for (const side of [-1, 1]) {
          cross(plan, side * ring.width * 0.2, -ring.depth / 2, true, lanes);
          cross(plan, side * ring.width * 0.2, ring.depth / 2, true, lanes);
        }
        plan.showpiece('skyscraper', SHOPS, plan.pick([-1, 1]) * width * 0.44, -depth * 0.44);
        walls();
        plan.ring('bench', 0, 0, Math.min(ring.width, ring.depth) * 0.27, 6, { face: 'in', start: 30 });
        plan.grid(['street tree', 'apple tree'], { x: 0, z: 0, width: ring.width * 0.55, depth: ring.depth * 0.5 }, ring.width * 0.55, ring.depth * 0.5);
        plan.row(['flower tub', 'pigeon'], [-ring.width * 0.32, -2.6], [ring.width * 0.32, -2.6], 2.4);
        plan.row(['pigeon', 'flower tub'], [-ring.width * 0.32, 2.6], [ring.width * 0.32, 2.6], 2.4);
        for (const side of [-1, 1]) plan.row(['street lamp', 'bollard', 'litter bin', 'bollard'], [-width * 0.42, side * depth * 0.45], [width * 0.42, side * depth * 0.45], 3.6);
      },
    },
    {
      name: 'two blocks',
      about: 'A market street runs between two blocks, each with its own traffic, so there are two roads to choose from and stalls to gather between them.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const wide = width * 0.27;
        for (const side of [-1, 1]) {
          const block = { x: side * width * 0.3, z: 0, width: wide, depth: depth * 0.66 };
          plan.area('grass', { ...block, width: wide - LANE - 1.4, depth: block.depth - LANE - 1.4 });
          layRoad(plan, block, 1, 4, 11);
          cross(plan, block.x, block.depth / 2, true, 1);
          cross(plan, block.x, -block.depth / 2, true, 1);
        }
        plan.showpiece('skyscraper', SHOPS, 0, -depth * 0.44);
        walls();
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(STALLS), [side * width * 0.08, -depth * 0.32], [side * width * 0.08, depth * 0.38], 5.4);
          plan.row(['street tree', 'bench'], [side * width * 0.3, -depth * 0.24], [side * width * 0.3, depth * 0.24], 4.4);
          plan.row(['litter bin', 'fire hydrant', 'bollard'], [side * width * 0.46, -depth * 0.4], [side * width * 0.46, depth * 0.4], 4);
        }
        plan.row(['pigeon', 'parcel'], [0, 3], [0, depth * 0.4], 2.2);
      },
    },
    {
      name: 'high street',
      about: 'One long street of shops crosses the north with traffic both ways. The south is an open square, so the player goes back and forth over the road.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const street = { x: 0, z: -depth * 0.25, width: width * 0.8, depth: Math.max(7.5, depth * 0.19) };
        layRoad(plan, street, 1, 3.4, 8.5);
        for (const share of [-0.25, 0, 0.25]) cross(plan, share * width, street.z + street.depth / 2, true, 1);
        plan.area('paving', { x: 0, z: depth * 0.18, width: width * 0.84, depth: depth * 0.5 });
        plan.showpiece('skyscraper', SHOPS, width * plan.pick([-0.3, 0.3]), -depth * 0.46);
        walls();
        plan.row(['bus shelter', 'billboard', 'phone box'], [-width * 0.4, street.z - street.depth / 2 - 3.4], [width * 0.4, street.z - street.depth / 2 - 3.4], 6.4);
        plan.row(['flower tub', 'bollard', 'bollard'], [-width * 0.36, street.z], [width * 0.36, street.z], 2.6);
        plan.row(['street tree', 'street lamp'], [-width * 0.42, depth * 0.44], [width * 0.42, depth * 0.44], 5.2);
        plan.grid(plan.upTo(['cafe table', 'hot dog cart']), { x: 0, z: depth * 0.22, width: width * 0.66, depth: depth * 0.2 }, 6.2, 5.4, { keep: 0.75 });
        plan.heap(['pigeon'], width * 0.2, depth * 0.1, 3, 6);
      },
    },
    {
      name: 'market quarter',
      about: 'All of the traffic goes round one half of the Level, and a crowded market fills the other. The hole can grow in peace, but the vehicles that count are far away.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const block = { x: side * width * 0.27, z: 0, width: width * 0.34, depth: depth * 0.72 };
        const lanes = width > 50 ? 2 : 1;
        layRoad(plan, block, lanes, 5, 8.5);
        cross(plan, block.x, block.depth / 2, true, lanes);
        plan.area('grass', { ...block, width: block.width - lanes * LANE - 1.5, depth: block.depth - lanes * LANE - 1.5 });
        plan.showpiece('skyscraper', SHOPS, -side * width * 0.3, -depth * 0.44);
        walls();
        const market = { x: -side * width * 0.24, z: depth * 0.08, width: width * 0.36, depth: depth * 0.6 };
        plan.grid([plan.large(STALLS, 2), 'hot dog cart', 'cafe table'], market, 5.6, 6.4, { keep: 0.85 });
        plan.grid(['parcel', 'flower tub', 'parcel'], market, 2.8, 3.2, { keep: 0.5 });
        plan.row(['street tree', 'bench'], [block.x, -block.depth * 0.32], [block.x, block.depth * 0.32], 4.6);
      },
    },
    {
      name: 'car park',
      about: 'Rows of parked cars stand inside a slow one-way road. The small things are in the lanes between the rows, which the hole has to thread until the cars fit.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        layRoad(plan, { x: 0, z: 0, width: width * 0.8, depth: depth * 0.78 }, 1, 5.5, 13);
        const rows = Math.max(2, Math.floor((depth * 0.6) / 9));
        plan.showpiece('skyscraper', SHOPS, 0, -depth * 0.2);
        walls();
        const cars = plan.shuffle(plan.upTo(['taxi', 'car', 'police car', 'van']));
        for (let row = 0; row < rows; row += 1) {
          const z = (row - (rows - 1) / 2) * 9;
          plan.area('road', { x: 0, z, width: width * 0.62, depth: 3.6 });
          plan.row(cars, [-width * 0.28, z], [width * 0.28, z], 3.6, { keep: 0.5, turn: plan.pick([0, 180]) });
          plan.row(['traffic cone', 'bollard'], [-width * 0.3, z + 2.8], [width * 0.3, z + 2.8], 3.1);
        }
        for (const side of [-1, 1]) plan.row(['street lamp', 'litter bin', 'fire hydrant'], [-width * 0.42, side * depth * 0.46], [width * 0.42, side * depth * 0.46], 4.4);
      },
    },
    {
      name: 'roundabout',
      without: ['gate'],
      about: 'Traffic circles a round green at the start, with the shops far outside it. Whatever way the player goes, something is coming round.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const across = Math.min(width, depth) * 0.6;
        const lanes = across > 26 ? 2 : 1;
        plan.path('road', LANE, [[-width * 0.7, 0], [-across / 2, 0]]);
        plan.path('road', LANE, [[across / 2, 0], [width * 0.7, 0]]);
        layRoad(plan, { x: 0, z: 0, width: across, depth: across }, lanes, across / 2 - 0.5, 9);
        plan.area('grass', { x: 0, z: 0, width: across * 0.44, depth: across * 0.44 }, 45);
        plan.showpiece('skyscraper', SHOPS, plan.pick([-1, 1]) * width * 0.4, -depth * 0.42);
        walls();
        plan.ring(['flower tub', 'pigeon', 'bollard'], 0, 0, across * 0.5 - lanes * 1.7 - 2, 15);
        plan.ring('street tree', 0, 0, across * 0.5 + lanes * 1.7 + 3.2, 10, { start: 18 });
        for (const x of [-1, 1]) for (const z of [-1, 1]) {
          const at: Spot = [x * width * 0.39, z * depth * 0.36];
          plan.put(plan.large(STALLS, 2), ...at);
          plan.heap(['parcel', 'litter bin', 'traffic cone'], ...at, 5, 5);
        }
        plan.row(['bench', 'street lamp'], [-width * 0.44, depth * 0.45], [width * 0.44, depth * 0.45], 5);
      },
    },
    {
      name: 'opposite corners',
      from: 11,
      about: 'Two busy blocks lie in opposite corners, with stalls in the other two. The quiet corners feed the hole, and each busy one is a trip across the open middle.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        for (const end of [-1, 1]) {
          const block = { x: end * side * width * 0.25, z: end * depth * 0.25, width: width * 0.34, depth: depth * 0.32 };
          layRoad(plan, block, 1, 4, 9);
          plan.area('grass', { ...block, width: block.width - LANE - 1.5, depth: block.depth - LANE - 1.5 });
          cross(plan, block.x, block.z - end * block.depth / 2, true, 1);
        }
        plan.showpiece('skyscraper', SHOPS, side * width * 0.32, -depth * 0.42);
        walls();
        for (const end of [-1, 1]) {
          const market = { x: -end * side * width * 0.26, z: end * depth * 0.27, width: width * 0.32, depth: depth * 0.26 };
          plan.grid(plan.shuffle([...STALLS]), market, 5.8, 5.2, { keep: 0.8 });
          plan.grid(['parcel', 'flower tub', 'pigeon'], market, 2.9, 2.6, { keep: 0.4 });
          plan.put('street tree', end * side * width * 0.25, end * depth * 0.25);
        }
        plan.row(['street lamp', 'bench', 'litter bin'], [side * width * 0.4, -depth * 0.06], [-side * width * 0.4, depth * 0.06], 4);
      },
    },
    {
      name: 'three streets',
      without: ['gate'],
      from: 31,
      about: 'Three narrow blocks stand side by side, each with its own one-way traffic. The lanes between them are safe but thin, so the hole works its way across from one to the next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        for (const x of [-0.32, 0, 0.32]) {
          const block = { x: x * width, z: 0, width: Math.max(8, width * 0.2), depth: depth * (x === 0 ? 0.5 : 0.72) };
          layRoad(plan, block, 1, 3.4, 10);
          plan.area('grass', { ...block, width: block.width - LANE - 1, depth: block.depth - LANE - 1 });
          for (const end of [-1, 1]) cross(plan, block.x, (end * block.depth) / 2, true, 1);
          plan.row(['bench', 'flower tub', 'street lamp'], [block.x, -block.depth * 0.36], [block.x, block.depth * 0.36], 4.2);
        }
        plan.showpiece('skyscraper', SHOPS, 0, -depth * 0.42);
        walls();
        for (const side of [-1, 1]) {
          plan.row(['bollard', 'parcel', 'post box', 'pigeon'], [side * width * 0.16, -depth * 0.36], [side * width * 0.16, depth * 0.36], 2.6);
          plan.row(plan.upTo(STALLS), [side * width * 0.46, -depth * 0.36], [side * width * 0.46, depth * 0.4], 6);
        }
        plan.row(['street tree', 'phone box', 'road sign'], [-width * 0.14, depth * 0.42], [width * 0.14, depth * 0.42], 4);
      },
    },
    {
      name: 'boulevard',
      from: 51,
      about: 'A long green runs down the middle of a wide boulevard, and that is where the hole starts. Shops line the north and a market the south, so every meal means crossing to one side.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const green = { x: 0, z: 0, width: width * 0.84, depth: Math.max(13, depth * 0.3) };
        layRoad(plan, green, 1, 5, 9);
        plan.area('grass', { ...green, width: green.width - LANE - 1.4, depth: green.depth - LANE - 1.4 });
        for (const x of [-0.26, 0.26]) for (const side of [-1, 1]) cross(plan, x * width, (side * green.depth) / 2, true, 1);
        plan.showpiece('skyscraper', SHOPS, plan.pick([-1, 1]) * width * 0.2, -depth * 0.42);
        walls();
        plan.row(['street tree', 'bench', 'fountain', 'bench'], [-green.width * 0.42, 0], [green.width * 0.42, 0], 5);
        plan.row([...SHOPS], [-width * 0.42, -depth * 0.38], [width * 0.42, -depth * 0.38], 7);
        plan.grid(['cafe table', 'hot dog cart', 'newsstand'], { x: 0, z: depth * 0.33, width: width * 0.8, depth: depth * 0.18 }, 6, 4.8, { keep: 0.75 });
        plan.row(['bollard', 'litter bin', 'pigeon', 'parcel'], [-width * 0.42, -depth * 0.25], [width * 0.42, -depth * 0.25], 3);
      },
    },
    {
      name: 'old town',
      from: 71,
      about: 'One ring of traffic turns inside another. The hole starts within both, and what it eats between the rings has to be enough to brave the outer one.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const inner = { x: 0, z: 0, width: width * 0.34, depth: depth * 0.34 };
        layRoad(plan, { x: 0, z: 0, width: width * 0.86, depth: depth * 0.84 }, 1, 6, 11);
        layRoad(plan, inner, 1, 4, 9);
        plan.area('grass', { ...inner, width: inner.width - LANE - 1.4, depth: inner.depth - LANE - 1.4 });
        for (const side of [-1, 1]) {
          cross(plan, 0, (side * inner.depth) / 2, true, 1);
          cross(plan, side * width * 0.2, side * depth * 0.42, true, 1);
        }
        plan.showpiece('skyscraper', SHOPS, plan.pick([-1, 1]) * width * 0.3, -depth * 0.28);
        walls();
        const between = plan.shuffle([...plan.upTo(STALLS), 'street tree', 'phone box']);
        for (const side of [-1, 1]) {
          plan.row(between, [-width * 0.34, side * depth * 0.3], [width * 0.34, side * depth * 0.3], 5.4);
          plan.row(between.toReversed(), [side * width * 0.31, -depth * 0.2], [side * width * 0.31, depth * 0.2], 5);
          plan.row(['parcel', 'litter bin', 'bollard'], [-width * 0.36, side * depth * 0.24], [width * 0.36, side * depth * 0.24], 3);
        }
      },
    },
  ],
  dress(plan) {
    const shops = ['office', 'bakery', 'corner shop', 'cinema'];
    plan.surface = 'paving';
    plan.backdrop(shops, 'north', { apart: 0.6, over: 3 });
    plan.backdrop(shops, 'west', { apart: 0.8 });
    plan.backdrop(shops, 'east', { apart: 0.8 });
    for (const side of [-1, 1]) plan.stand('street tree', side * plan.step.width * 0.52, plan.step.depth / 2 + 4);
  },
};
