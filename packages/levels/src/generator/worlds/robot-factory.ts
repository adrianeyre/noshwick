import type { Spot } from '@noshwick/simulation';
import { layBelt, type BeltOptions } from '../belts.ts';
import { cornersOf, putAlong } from '../lines.ts';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const PARTS = ['cog', 'microchip', 'battery', 'coil spring', 'robot head', 'oil can', 'toolbox', 'helper robot'] as const;
const LARGE = ['power core', 'stamping press', 'robot truck', 'robot printer', 'walker robot', 'robot arm', 'pallet rack', 'charging station', 'pallet', 'drone'] as const;
const ROBOTS = ['walker robot', 'robot dog', 'drone', 'helper robot', 'sweeper robot'] as const;

/** Lays a belt with parts of robots on it, which a plate turns round if it has one. */
function belt(plan: Plan, path: readonly Spot[], { speed = 0, ...options }: BeltOptions = {}): void {
  layBelt(plan, path, PARTS, { ...options, speed: 1.6 + Math.min(0.7, plan.step.course * 0.04) + speed });
}

const loop = (plan: Plan, area: Area, plate: Spot, isReversed = false) => belt(plan, cornersOf(area, isReversed), { closed: true, every: 3, plate });

/** Machines in a row with their boxes of parts before them. */
function workshop(plan: Plan, from: Spot, to: Spot, every = 6): void {
  plan.row(plan.shuffle(plan.upTo(['robot arm', 'robot printer', 'charging station', 'control panel', 'generator'])), from, to, every);
}

export const ROBOT_FACTORY: Recipe = {
  world: 'robot factory',
  landmark: 'giant robot',
  ease: 0,
  extras: { 4: ['bomb'], 7: ['sorting'], 9: ['weight', 'sorting'] },
  later: [[], ['bomb'], ['sorting'], ['weight'], ['weight', 'sorting'], ['wall']],
  look: 'fence',
  heavy: ['battery', 'generator', 'cable drum'],
  treasure: ['robot arm', 'charging station', 'drone', 'robot dog', 'control panel', 'cargo crate'],
  fillers: [
    'battery', 'microchip', 'cog', 'traffic cone', 'parcel', 'coil spring', 'robot head', 'toolbox', 'oil can', 'hard hat', 'oil drum', 'sweeper robot', 'helper robot', 'cargo crate', 'generator', 'control panel', 'cable drum',
    'robot dog', 'drone', 'pallet', 'charging station', 'forklift', 'container red', 'pallet rack', 'robot arm', 'walker robot', 'robot printer', 'stamping press', 'power core',
  ],
  patterns: [
    {
      name: 'assembly line',
      about: 'Two long belts run from one side to the other, with a plate between them that turns both round. Whichever end the parts are piling up at, one crossing sends them back.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [near, far] = [-depth * plan.between(0.13, 0.17), -depth * plan.between(0.3, 0.34)];
        const plate: Spot = [plan.pick([-1, 1]) * width * 0.12, (near + far) / 2];
        const long = Math.min(width * 0.34, width / 2 - 6.6);
        belt(plan, [[-long, near], [long, near]], { plate });
        belt(plan, [[long, far], [-long, far]], { plate });
        plan.showpiece('giant robot', LARGE, plan.pick([-1, 1]) * width * 0.2, depth * 0.34);
        walls();
        plan.want(...plan.shuffle(['robot arm', 'control panel', 'robot printer']));
        workshop(plan, [-width * 0.4, depth * 0.14], [width * 0.4, depth * 0.14]);
        plan.grid(['cargo crate', 'oil drum', 'toolbox'], { x: 0, z: depth * 0.34, width: width * 0.8, depth: depth * 0.16 }, 4.4, 3.4, { keep: 0.6 });
        plan.row(['traffic cone', 'hard hat'], [-width * 0.42, depth * 0.05], [width * 0.42, depth * 0.05], 3.4);
      },
    },
    {
      name: 'twin cells',
      about: 'A belt goes round on either side of the start, and one plate in the aisle between them turns both. Crossing the aisle changes what comes next, so the hole learns to go round the plate.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const z = plan.pick([-0.1, 0.1]) * depth;
        const plate: Spot = [0, z < 0 ? -depth * 0.18 : depth * 0.18];
        for (const side of [-1, 1]) loop(plan, { x: side * width * 0.26, z, width: width * 0.27, depth: depth * 0.44 }, plate, side < 0);
        plan.showpiece('giant robot', LARGE, 0, -depth * 0.41);
        walls();
        plan.want(...plan.shuffle(['robot dog', 'charging station', 'stamping press']));
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['robot arm', 'charging station', 'control panel']).slice(0, 2), [side * width * 0.26, z - depth * 0.09], [side * width * 0.26, z + depth * 0.09], 5);
          plan.row(['oil drum', 'traffic cone', 'cable drum'], [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.4], 3.8);
        }
        workshop(plan, [-width * 0.38, z < 0 ? depth * 0.36 : -depth * 0.34], [width * 0.38, z < 0 ? depth * 0.36 : -depth * 0.34]);
        plan.row(ROBOTS.slice(1), [-width * 0.36, depth * 0.45], [width * 0.36, depth * 0.45], 4);
      },
    },
    {
      name: 'three lanes',
      about: 'Three belts lie side by side, each with a plate of its own between the lanes. The hole can turn one and leave the others, and gather parts at the end that it chooses.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lanes = plan.step.tiers < 4 ? [-0.24, 0.22] : [-0.32, -0.14, plan.pick([0.16, 0.24])];
        const long = Math.min(width * 0.33, width / 2 - 6.6);
        for (const [index, z] of lanes.entries()) {
          const towards = index % 2 === 0 ? 1 : -1;
          belt(plan, [[-towards * long, z * depth], [towards * long, z * depth]], { every: 2.8, plate: [(index - 1) * width * 0.16, (z + (z < 0 ? 0.085 : -0.085)) * depth] });
        }
        plan.showpiece('giant robot', LARGE, plan.pick([-1, 1]) * width * 0.24, depth * 0.4);
        walls();
        plan.want(...plan.shuffle(['drone', 'pallet rack', 'cable drum', 'pallet']));
        for (const side of [-1, 1]) plan.row(plan.upTo(['pallet rack', 'pallet', 'cargo crate', 'generator']), [side * width * 0.46, -depth * 0.36], [side * width * 0.46, depth * 0.42], 5.2, { turn: 90 });
        plan.row(plan.upTo(['drone', 'robot dog', 'sweeper robot']), [-width * 0.36, depth * 0.36], [width * 0.36, depth * 0.36], 4.6);
        plan.row(['hard hat', 'oil can', 'traffic cone'], [-width * 0.3, 1.5], [width * 0.3, 1.5], 3);
      },
    },
    {
      name: 'the long bend',
      about: 'One belt runs up one side, across and down the other, round the start. Its plate lies in the middle, and turning the belt decides which foot of it the parts pile up at.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const up = plan.pick([-1, 1]);
        const [x, top, foot] = [width * plan.between(0.25, 0.3), up * depth * 0.26, -up * Math.min(depth * 0.24, depth / 2 - 6.6)];
        belt(plan, [[-x, foot], [-x, top], [x, top], [x, foot]], { every: 2.7, plate: [plan.pick([-1, 1]) * 3.2, up * depth * 0.13] });
        plan.showpiece('giant robot', LARGE, 0, up * depth * 0.4);
        walls();
        plan.want(...plan.shuffle(['walker robot', 'charging station', 'helper robot']));
        for (const side of [-1, 1]) {
          workshop(plan, [side * width * 0.42, -depth * 0.36], [side * width * 0.42, depth * 0.36]);
          plan.row(['oil drum', 'cog', 'coil spring'], [side * width * 0.12, -up * depth * 0.08], [side * width * 0.12, -up * depth * 0.42], 2.6);
        }
        plan.row(plan.upTo(['walker robot', 'robot dog', 'helper robot']), [-width * 0.12, -up * depth * 0.32], [width * 0.12, -up * depth * 0.32], 4.6);
        plan.row(['cargo crate', 'traffic cone', 'parcel'], [-width * 0.36, up * depth * 0.42], [width * 0.36, up * depth * 0.42], 3.6);
      },
    },
    {
      name: 'robot yard',
      about: 'Finished robots stand in rows on the concrete, and a belt in one corner still turns out parts. The rows are quiet and the corner is quick, and a plate beside it keeps it that way.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const yard = { x: -side * width * 0.2, z: depth * 0.08, width: width * 0.52, depth: depth * 0.72 };
        plan.area('concrete', yard);
        loop(plan, { x: side * width * 0.3, z: -depth * 0.16, width: width * 0.26, depth: depth * 0.36 }, [side * width * 0.3, depth * 0.12], plan.chance(0.5));
        plan.showpiece('giant robot', LARGE, -side * width * 0.24, -depth * 0.39);
        walls();
        plan.want(...plan.shuffle(['walker robot', 'robot dog', 'drone', 'sweeper robot']));
        const robots = plan.upTo(ROBOTS);
        for (const [index, z] of [-0.18, -0.02, 0.16, 0.34].entries()) plan.row(robots[index % robots.length]!, [yard.x - width * 0.22, z * depth], [yard.x + width * 0.22, z * depth], index % 2 === 0 ? 4.8 : 4.2, { keep: 0.85 });
        workshop(plan, [side * width * 0.16, depth * 0.36], [side * width * 0.44, depth * 0.36], 5);
        plan.row(['oil can', 'toolbox', 'battery'], [side * width * 0.3, -depth * 0.26], [side * width * 0.3, -depth * 0.06], 2.4);
      },
    },
    {
      name: 'four cells',
      from: 11,
      about: 'Four short belts go round in the quarters of the hall. One plate turns the two in the west and another the two in the east, so each crossing changes half of the factory.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const far = plan.between(0.25, 0.28);
        for (const x of [-1, 1]) for (const z of [-1, 1]) loop(plan, { x: x * width * far, z: z * depth * 0.26, width: width * 0.23, depth: depth * 0.23 }, [x * width * far, 0], x * z > 0);
        plan.showpiece('giant robot', LARGE, 0, plan.pick([-1, 1]) * depth * 0.37);
        walls();
        plan.want(...plan.shuffle(['robot printer', 'generator', 'control panel']));
        for (const x of [-1, 1]) for (const z of [-1, 1]) plan.put(plan.large(['charging station', 'control panel', 'cargo crate'], 2), x * width * far, z * depth * 0.26);
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['forklift', 'pallet', 'cable drum']), [side * width * 0.45, -depth * 0.36], [side * width * 0.45, depth * 0.36], 6);
          plan.row(['traffic cone', 'robot head', 'coil spring'], [0, side * depth * 0.12], [0, side * depth * 0.42], 2.8);
        }
      },
    },
    {
      name: 'ring line',
      from: 31,
      about: 'One great belt goes right round the start, with a plate inside it and nothing else in its way. The hole stays within the ring and lets the parts come, now from one side and now from the other.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const ring = { x: 0, z: 0, width: width * plan.between(0.52, 0.6), depth: depth * plan.between(0.5, 0.56) };
        loop(plan, ring, [plan.pick([-1, 1]) * ring.width * 0.3, 0], plan.chance(0.5));
        plan.showpiece('giant robot', LARGE, plan.pick([-1, 1]) * width * 0.4, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['drone', 'robot arm', 'robot dog', 'pallet']));
        plan.ring(plan.shuffle(plan.upTo(['drone', 'control panel', 'robot dog', 'cable drum'])), 0, 0, Math.min(ring.width, ring.depth) * 0.3, 6, { face: 'out', start: plan.whole(0, 59) });
        for (const side of [-1, 1]) {
          workshop(plan, [-width * 0.42, side * depth * 0.4], [width * 0.42, side * depth * 0.4], 6.6);
          plan.row(['oil drum', 'hard hat', 'parcel', 'cargo crate'], [side * width * 0.42, -depth * 0.24], [side * width * 0.42, depth * 0.24], 3);
        }
      },
    },
    {
      name: 'truck round',
      from: 51,
      about: 'Robot trucks drive a road round the outside, and two belts feed the middle. The trucks are worth waiting for, and there is enough on the belts to grow large enough meanwhile.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const road = { x: 0, z: 0, width: width * 0.84, depth: depth * 0.8 };
        const corners = cornersOf(road, plan.chance(0.5));
        plan.path('road', 4.4, corners, { closed: true, corner: 5 });
        plan.keepLine(corners, 4.4, { closed: true, corner: 5 });
        if (putAlong(plan, corners, 5, true, plan.upTo(['robot truck']).concat(plan.step.tiers < 5 ? ['robot dog'] : []), 26).length > 0) {
          plan.mechanics.push({ type: 'traffic', route: corners.map(([x, z]): [number, number] => [Math.round(x * 100) / 100, Math.round(z * 100) / 100]), corner: 5, vehicles: [plan.step.tiers < 5 ? 'robot dog' : 'robot truck'], speed: 2.8 });
        }
        const lean = plan.pick([-1, 1]);
        for (const side of [-1, 1]) belt(plan, [[-side * width * 0.24, side * depth * 0.2], [side * width * 0.24, side * depth * 0.2]], { plate: [side * lean * width * 0.14, side * depth * 0.1] });
        plan.showpiece('giant robot', LARGE, lean * width * 0.22, 0);
        walls();
        plan.want(...plan.shuffle(['robot truck', 'forklift', 'stamping press', 'pallet']));
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['pallet', 'cable drum', 'charging station', 'generator']), [-width * 0.3, side * depth * 0.31], [width * 0.3, side * depth * 0.31], 5.4);
          plan.row(['traffic cone', 'cog', 'hard hat'], [side * width * 0.33, -depth * 0.26], [side * width * 0.33, depth * 0.26], 3);
          plan.row(['oil drum', 'toolbox'], [-width * 0.44, side * depth * 0.46], [width * 0.44, side * depth * 0.46], 4);
        }
      },
    },
    {
      name: 'loading bays',
      from: 71,
      about: 'Belts run north and south at both sides, and a third crosses between them. Containers and racks stand in the bays between, so there is always one belt to see and two to guess at.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const long = Math.min(depth * 0.3, depth / 2 - 6.6);
        const up = plan.pick([-1, 1]);
        for (const side of [-1, 1]) belt(plan, [[side * width * 0.34, side * up * long], [side * width * 0.34, -side * up * long]], { every: 2.8, plate: [side * width * 0.27, up * depth * 0.05] });
        belt(plan, [[-width * 0.14, -up * depth * 0.24], [width * 0.14, -up * depth * 0.24]], { every: 2.4, plate: [0, -up * depth * 0.15] });
        plan.showpiece('giant robot', LARGE, 0, up * depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['container red', 'pallet rack', 'forklift', 'cargo crate']));
        plan.grid(plan.shuffle(plan.upTo(['container red', 'pallet rack', 'forklift', 'pallet', 'cargo crate'])).slice(0, 3), { x: 0, z: up * depth * 0.22, width: width * 0.4, depth: depth * 0.22 }, 6.4, 6, { keep: 0.8 });
        plan.row(plan.upTo(['cable drum', 'generator', 'control panel']), [-width * 0.2, -up * depth * 0.4], [width * 0.2, -up * depth * 0.4], 5);
        for (const side of [-1, 1]) plan.row(['oil can', 'battery', 'traffic cone', 'robot head'], [side * width * 0.44, -depth * 0.4], [side * width * 0.44, depth * 0.4], 3);
      },
    },
  ],
  dress(plan) {
    plan.surface = 'plating';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['factory wall'], side, { beyond: 0.9 });
  },
};
