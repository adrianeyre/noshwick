import type { Spot } from '@noshwick/simulation';
import type { Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const PUPILS = ['pupil red', 'pupil blue', 'pupil green', 'pupil yellow'];
const LARGE = ['climbing frame', 'bike shelter', 'swings', 'roundabout', 'slide', 'football goal', 'sandpit'] as const;
const PLAY = ['climbing frame', 'swings', 'slide', 'roundabout', 'football goal', 'sandpit', 'basketball hoop'] as const;
/** Metres beyond the edge at which people come out, and at which the front of a door stands. */
const BEYOND = 3;
const DOOR = 3.1;

interface Way {
  readonly path: readonly Spot[];
  readonly size: number;
  readonly abreast: number;
}

/** Keeps the ways of the crowds clear, and rings the bell as often as the longest of them allows. */
function ringBell(plan: Plan, ways: readonly Way[]): void {
  const corner = 5;
  let longest = 0;
  for (const { path, size, abreast } of ways) {
    const half = ((abreast - 1) * 0.95) / 2 + 0.56;
    plan.path('path', half * 2 + 1.2, path, { corner });
    const line = plan.keepLine(path, half * 2 + 1, { corner });
    longest = Math.max(longest, 3 + ((Math.ceil(size / abreast) - 1) * 1.25 + line.length) / 1.8 + 5);
    const [x, z] = path[0]!;
    if (z < -plan.step.depth / 2) plan.stand('school entrance', x, -plan.step.depth / 2 - DOOR);
    else plan.stand('school entrance', Math.sign(x) * (plan.step.width / 2 + DOOR), z, x < 0 ? 90 : -90);
  }
  plan.mechanics.push({
    type: 'bell',
    first: plan.whole(8, 12),
    every: Math.ceil(longest) + plan.whole(6, 10),
    people: PUPILS,
    crowds: ways.map(({ path, size, abreast }) => ({ path: path.map(([x, z]): [number, number] => [Math.round(x * 100) / 100, Math.round(z * 100) / 100]), corner, size, abreast })),
  });
}

/** Desks in rows with a chair behind each, facing a blackboard. */
function classroom(plan: Plan, x: number, z: number, width: number, depth: number): void {
  const columns = Math.min(5, Math.max(2, Math.floor(width / 3)));
  const rows = Math.min(columns > 4 ? 2 : 3, Math.max(1, Math.floor((depth - 2.4) / 3.2)));
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const atX = x + (column - (columns - 1) / 2) * 3;
      const atZ = z - depth / 2 + 3 + row * 3.2;
      if (plan.put('school desk', atX, atZ)) plan.put('school chair', atX, atZ + 1.25, { turn: 180, gap: 0.1 });
    }
  }
  plan.put(plan.chance(0.6) ? 'blackboard' : 'lockers', x, z - depth / 2 + 0.6);
}

export const SCHOOL: Recipe = {
  world: 'school',
  landmark: 'school bus',
  ease: 0.01,
  extras: { 3: ['wall'], 6: ['sorting'], 7: ['wall'], 9: ['wall', 'sorting'] },
  later: [[], ['wall'], ['sorting'], ['wall', 'gate'], ['weight'], ['wall', 'sorting']],
  look: 'fence',
  keys: ['globe', 'trophy', 'books'],
  heavy: ['piano', 'lockers', 'vaulting box'],
  treasure: ['table tennis table', 'piano', 'vaulting box', 'lockers', 'school desk'],
  fillers: [
    'football', 'traffic cone', 'school bag', 'lunch box', 'litter bin', 'pigeon', 'books', 'school chair', 'pencil pot', 'globe', 'trophy',
    'seesaw', 'bench', 'bicycle', 'school desk', 'lockers', 'piano', 'blackboard', 'vaulting box',
    'sandpit', 'basketball hoop', 'street tree', 'apple tree', 'table tennis table', 'swings', 'roundabout', 'slide', 'football goal', 'bike shelter', 'climbing frame',
  ],
  patterns: [
    {
      name: 'one long corridor',
      about: 'A wide crowd walks straight from north to south and cuts the playground in two. The player decides which side to be on when the bell rings.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const x = plan.pick([-1, 1]) * width * 0.2;
        ringBell(plan, [{ path: [[x, -depth / 2 - BEYOND], [x, depth / 2 + BEYOND]], size: Math.min(36, 15 + Math.floor(width / 5)), abreast: 3 }]);
        plan.area('grass', { x: -x * 1.35, z: 0, width: width * 0.5, depth: depth * 0.6 });
        plan.showpiece('school bus', LARGE, -Math.sign(x) * width * 0.3, -depth * 0.4);
        walls();
        plan.want('football goal', 'table tennis table', 'vaulting box');
        plan.row(plan.upTo(PLAY), [-x * 1.4, -depth * 0.2], [-x * 1.4, depth * 0.36], 7.6);
        plan.row('bicycle', [x * 2.15, -depth * 0.36], [x * 2.15, depth * 0.1], 1.9, { turn: 90 });
        plan.row(['table tennis table', 'vaulting box'], [x * 1.7, depth * 0.22], [x * 1.7, depth * 0.42], 4.4);
        plan.grid(['traffic cone', 'football'], { x: -x * 0.4, z: 0, width: width * 0.22, depth: depth * 0.44 }, 3.2, 3.6, { keep: 0.7 });
      },
    },
    {
      name: 'two crossings',
      about: 'Crowds cross from one side to the other, north and south of the start. For a while the middle is an island, so it pays to be where the food is.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const z = depth * 0.22;
        const size = Math.min(30, 10 + Math.floor(width / 6));
        ringBell(plan, [
          { path: [[-width / 2 - BEYOND, -z], [width / 2 + BEYOND, -z]], size, abreast: 2 },
          { path: [[width / 2 + BEYOND, z], [-width / 2 - BEYOND, z]], size, abreast: 2 },
        ]);
        plan.area('grass', { x: 0, z: 0, width: width * 0.7, depth: z * 1.4 });
        plan.showpiece('school bus', LARGE, 0, -depth * 0.42);
        walls();
        plan.want('seesaw', 'bench', 'swings');
        plan.row(plan.upTo(PLAY), [-width * 0.38, -depth * 0.4], [width * 0.38, -depth * 0.4], 8);
        plan.row(plan.upTo(['climbing frame', 'table tennis table', 'bike shelter', 'sandpit']), [-width * 0.38, depth * 0.39], [width * 0.38, depth * 0.39], 8);
        plan.row(['seesaw', 'bench'], [-width * 0.4, 0], [width * 0.4, 0], 6);
        plan.grid(['school bag', 'lunch box', 'football'], { x: 0, z: 0, width: width * 0.76, depth: depth * 0.2 }, 4, 3, { keep: 0.55 });
      },
    },
    {
      name: 'round the corners',
      about: 'Two crowds turn through opposite corners, so those corners are shut for a time while the other two stay open.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const [x, z] = [width * 0.26, depth * 0.24];
        const size = Math.min(26, 9 + Math.floor(width / 7));
        ringBell(plan, [
          { path: [[side * x, -depth / 2 - BEYOND], [side * x, -z], [side * (width / 2 + BEYOND), -z]], size, abreast: 2 },
          { path: [[-side * (width / 2 + BEYOND), z], [-side * x, z], [-side * x, depth / 2 + BEYOND]], size, abreast: 2 },
        ]);
        plan.area('meadow', { x: -side * width * 0.24, z: -depth * 0.24, width: width * 0.42, depth: depth * 0.38 });
        plan.area('meadow', { x: side * width * 0.24, z: depth * 0.24, width: width * 0.42, depth: depth * 0.38 });
        plan.showpiece('school bus', LARGE, -side * width * 0.28, -depth * 0.36);
        walls();
        plan.want('slide', 'roundabout', 'sandpit', 'bicycle');
        const large = plan.shuffle(plan.upTo(PLAY));
        for (const [index, [atX, atZ]] of ([[-0.26, -0.16], [0.26, 0.18], [0.3, 0.38], [-0.4, -0.3]] as const).entries()) plan.put(large[index % large.length]!, side * atX * width, atZ * depth);
        // What waits inside the corners that the crowds go round.
        plan.grid(['bicycle', 'school bag'], { x: side * width * 0.4, z: -depth * 0.38, width: width * 0.1, depth: depth * 0.12 }, 2, 2.6);
        plan.grid(['bicycle', 'lunch box'], { x: -side * width * 0.4, z: depth * 0.38, width: width * 0.1, depth: depth * 0.12 }, 2, 2.6);
        plan.ring(['bench', 'litter bin'], 0, 0, Math.min(width, depth) * 0.16, 8, { face: 'in' });
      },
    },
    {
      name: 'classrooms',
      about: 'Desks and chairs stand in tidy rows in four rooms, and a crowd comes down the corridor between them. The rows are quick to eat if the player keeps to the right rhythm.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const z = plan.pick([-1, 1]) * depth * 0.09;
        ringBell(plan, [{ path: [[-width / 2 - BEYOND, z], [width / 2 + BEYOND, z]], size: Math.min(34, 12 + Math.floor(width / 5)), abreast: 3 }]);
        const [wide, deep] = [width * 0.36, depth * 0.27];
        const rooms = [[-0.26, -0.28], [0.26, -0.28], [-0.26, 0.3], [0.26, 0.3]] as const;
        for (const [x, atZ] of rooms) plan.area('boards', { x: x * width, z: atZ * depth, width: wide, depth: deep });
        plan.showpiece('school bus', LARGE, 0, -depth * 0.42);
        walls();
        plan.want('blackboard', 'piano', 'lockers', 'school desk');
        for (const [x, atZ] of rooms) classroom(plan, x * width, atZ * depth, wide, deep);
        plan.row(['lockers', 'litter bin'], [-width * 0.44, z - 4], [width * 0.44, z - 4], 5, { keep: 0.7 });
        plan.row(['piano', 'globe', 'books'], [0, -depth * 0.36], [0, depth * 0.44], 3.6);
      },
    },
    {
      name: 'sports day',
      about: 'A crowd marches in, round the far end of a football pitch and out again. The goals and the best of the equipment are inside its horseshoe.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [x, z] = [width * 0.36, depth * 0.36];
        ringBell(plan, [{ path: [[-x, -depth / 2 - BEYOND], [-x, z], [x, z], [x, -depth / 2 - BEYOND]], size: Math.min(28, 12 + Math.floor(width / 7)), abreast: 2 }]);
        const pitch = { x: 0, z: -depth * 0.03, width: x * 2 - 7, depth: depth * 0.5 };
        plan.area('grass', pitch);
        plan.showpiece('school bus', LARGE, 0, -depth * 0.42);
        walls();
        plan.want('football goal', 'vaulting box', 'trophy');
        for (const side of [-1, 1]) plan.put('football goal', side * (pitch.width / 2 - 1.4), pitch.z, { turn: side * -90 });
        plan.row('vaulting box', [-pitch.width * 0.36, pitch.z - pitch.depth * 0.42], [pitch.width * 0.36, pitch.z - pitch.depth * 0.42], 4.2, { turn: 90 });
        plan.row('traffic cone', [-pitch.width * 0.4, pitch.z + pitch.depth * 0.42], [pitch.width * 0.4, pitch.z + pitch.depth * 0.42], 2.4);
        plan.ring('football', 0, 0, 4.4, 7);
        plan.row(['bench', 'trophy', 'bench'], [-width * 0.42, depth * 0.45], [width * 0.42, depth * 0.45], 4);
        for (const side of [-1, 1]) plan.row(['basketball hoop', 'street tree', 'bicycle'], [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.3], 5);
      },
    },
    {
      name: 'both sides',
      from: 11,
      about: 'Crowds walk down both sides at once, and the middle of the playground is left alone. What stands at the edges can only be fetched between two bells.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const x = width * 0.29;
        const size = Math.min(28, 10 + Math.floor(depth / 5));
        ringBell(plan, [
          { path: [[-x, -depth / 2 - BEYOND], [-x, depth / 2 + BEYOND]], size, abreast: 2 },
          { path: [[x, -depth / 2 - BEYOND], [x, depth / 2 + BEYOND]], size, abreast: 2 },
        ]);
        plan.area('grass', { x: 0, z: 0, width: x * 1.5, depth: depth * 0.8 });
        plan.showpiece('school bus', LARGE, 0, -depth * 0.4);
        walls();
        plan.want('swings', 'table tennis table', 'bicycle');
        plan.row(plan.upTo(PLAY), [0, -depth * 0.24], [0, depth * 0.42], 8);
        for (const side of [-1, 1]) {
          plan.row(['bench', 'traffic cone', 'football'], [side * x * 0.55, -depth * 0.36], [side * x * 0.55, depth * 0.4], 3.2);
          plan.row(plan.upTo(['table tennis table', 'bicycle', 'vaulting box', 'lockers']), [side * width * 0.43, -depth * 0.38], [side * width * 0.43, depth * 0.4], 4.6);
        }
      },
    },
    {
      name: 'the long way round',
      from: 31,
      about: 'One crowd comes in at the west, bends round the start and leaves at the east. It shuts off a different part of the playground at each moment, so the player follows behind its end.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [x, z] = [width * 0.17, depth * 0.27];
        const up = plan.pick([-1, 1]);
        ringBell(plan, [{ path: [[-width / 2 - BEYOND, -up * z], [x, -up * z], [x, up * z], [width / 2 + BEYOND, up * z]], size: Math.min(32, 12 + Math.floor(width / 6)), abreast: 2 }]);
        plan.area('meadow', { x: -width * 0.22, z: up * depth * 0.12, width: width * 0.44, depth: depth * 0.5 });
        plan.showpiece('school bus', LARGE, width * 0.34, -depth * 0.38);
        walls();
        plan.want('climbing frame', 'roundabout', 'seesaw');
        plan.grid(plan.shuffle(plan.upTo(PLAY)), { x: -width * 0.24, z: up * depth * 0.14, width: width * 0.32, depth: depth * 0.34 }, 8.4, 7.6, { keep: 0.8 });
        plan.grid(['bicycle', 'seesaw', 'school desk'], { x: width * 0.36, z: -up * depth * 0.1, width: width * 0.16, depth: depth * 0.34 }, 4.6, 4, { keep: 0.8 });
        plan.row(['school bag', 'litter bin', 'football'], [-width * 0.42, -up * depth * 0.42], [width * 0.42, -up * depth * 0.42], 3);
        plan.row(['bench', 'street tree'], [-width * 0.42, up * depth * 0.44], [width * 0.42, up * depth * 0.44], 5);
      },
    },
    {
      name: 'exam hall',
      from: 51,
      about: 'Desk after desk fills one great hall, and a crowd passes along its open end. The rows are a feast from end to end, as long as the hole isn\'t at the door when the bell rings.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const z = depth * 0.35;
        ringBell(plan, [{ path: [[-width / 2 - BEYOND, z], [width / 2 + BEYOND, z]], size: Math.min(34, 14 + Math.floor(width / 5)), abreast: 3 }]);
        plan.area('boards', { x: 0, z: -depth * 0.1, width: width * 0.88, depth: depth * 0.66 });
        plan.showpiece('school bus', LARGE, plan.pick([-1, 1]) * width * 0.36, -depth * 0.4);
        walls();
        plan.want('school desk', 'blackboard', 'piano');
        const rows = Math.min(5, Math.floor((depth * 0.5) / 5.4));
        // No more desks than a Target may have, with lockers and tables in the rows between.
        for (let row = 0; row < rows; row += 1) {
          const atZ = -depth * 0.32 + (row * depth * 0.5) / Math.max(1, rows - 1);
          plan.row(row % 2 === 0 ? 'school desk' : plan.upTo(['table tennis table', 'lockers', 'piano']), [-width * 0.34, atZ], [width * 0.34, atZ], Math.max(5.6, width * 0.13));
          plan.row('school chair', [-width * 0.34, atZ + 1.6], [width * 0.34, atZ + 1.6], Math.max(5.6, width * 0.13), { turn: 180, gap: 0.1 });
          plan.row(['books', 'pencil pot', 'globe'], [-width * 0.38, atZ + 3.2], [width * 0.38, atZ + 3.2], 4.2, { keep: 0.7 });
        }
        plan.row(['blackboard', 'lockers'], [-width * 0.24, -depth * 0.43], [width * 0.24, -depth * 0.43], 5.4);
        plan.row(['bench', 'bicycle', 'litter bin'], [-width * 0.42, depth * 0.45], [width * 0.42, depth * 0.45], 3.4);
      },
    },
    {
      name: 'north corners',
      from: 71,
      about: 'Crowds cut off both corners of the north at once, and the best of the playground is inside them. There is time for one corner between two bells, and seldom for both.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [x, z] = [width * 0.2, depth * 0.12];
        const size = Math.min(24, 9 + Math.floor(width / 7));
        ringBell(plan, [-1, 1].map((side) => ({ path: [[side * x, -depth / 2 - BEYOND], [side * x, -z], [side * (width / 2 + BEYOND), -z]] as const, size, abreast: 2 })));
        plan.area('grass', { x: 0, z: depth * 0.24, width: width * 0.86, depth: depth * 0.4 });
        plan.showpiece('school bus', LARGE, 0, depth * 0.38);
        walls();
        plan.want('climbing frame', 'slide', 'sandpit', 'swings');
        const large = plan.shuffle(plan.upTo(PLAY));
        for (const side of [-1, 1]) {
          plan.grid(large, { x: side * width * 0.37, z: -depth * 0.32, width: width * 0.14, depth: depth * 0.2 }, 8, 7);
          plan.row(['school bag', 'football', 'lunch box'], [side * width * 0.27, -depth * 0.44], [side * width * 0.46, -depth * 0.44], 2.4);
          plan.row(['seesaw', 'bench', 'bicycle'], [side * width * 0.12, depth * 0.14], [side * width * 0.44, depth * 0.14], 5);
          plan.row(['basketball hoop', 'table tennis table'], [side * width * 0.42, depth * 0.28], [side * width * 0.16, depth * 0.42], 6);
        }
        plan.row(['traffic cone', 'pigeon'], [0, -depth * 0.42], [0, -depth * 0.1], 2.6);
      },
    },
  ],
  dress(plan) {
    plan.surface = 'paving';
    const doors = plan.scenery.map(({ kind, x, z }) => ({ kind, x, z }));
    const isDoor = (side: 'north' | 'east' | 'west') => (along: number, half: number) =>
      doors.some(({ x, z }) => (side === 'north' ? z < -plan.step.depth / 2 && Math.abs(x - along) < half + 4 : Math.sign(x) === (side === 'east' ? 1 : -1) && Math.abs(x) > plan.step.width / 2 && Math.abs(z - along) < half + 4));
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['classroom block'], side, { beyond: 1.2, apart: 0.7, skip: isDoor(side) });
    for (const side of [-1, 1]) plan.stand('street tree', side * (plan.step.width / 2 + 3), plan.step.depth / 2 + 3);
  },
};
