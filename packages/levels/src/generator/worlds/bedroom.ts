import { sinCos } from '@noshwick/simulation';
import type { Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

/** Furniture that things hide under, from the largest. */
const COVERS = ['bunk bed', 'bed', 'play tent', 'desk', 'chest of drawers', 'armchair', 'beanbag', 'toy chest', 'bedside table', 'blanket'] as const;
const LARGE = ['bunk bed', 'bed', 'bookcase', 'play tent', 'desk', 'dolls house', 'armchair'] as const;
const HIDDEN = ['teddy bear', 'toy train', 'toy robot', 'trainers', 'slippers', 'socks', 'pillow', 'folded clothes', 'books', 'school bag', 'football'] as const;

/** Puts furniture down and hides as much of a kind beneath it as there is room for, up to a number. */
function cover(plan: Plan, furniture: string, item: string, x: number, z: number, turn = 0, most = 3): void {
  // Whatever stands close to something round could seem to be half beneath it.
  if (!plan.put(furniture, x, z, { turn, gap: plan.shapeOf(furniture).shape === 'box' ? 0.35 : 0.8 })) return;
  const { shape, size: [wide, high, deep] } = plan.shapeOf(furniture);
  const { size: [itemWide, itemHigh, itemDeep] } = plan.shapeOf(item);
  // Something flat hides under what is low, and one thing at most under what is round.
  const isRound = shape !== 'box';
  const [across, along] = isRound ? [wide * 0.66, deep * 0.66] : [wide - 0.2, deep - 0.2];
  if (itemHigh > high || itemWide > across || itemDeep > along) return;
  const columns = isRound ? 1 : Math.min(3, Math.floor(across / (itemWide + 0.08)));
  const rows = isRound ? 1 : Math.min(2, Math.floor(along / (itemDeep + 0.08)));
  const [sin, cos] = sinCos(turn);
  const spots = Array.from({ length: columns * rows }, (_, index) => {
    const onX = ((index % columns) - (columns - 1) / 2) * (across / columns);
    const onZ = (Math.floor(index / columns) - (rows - 1) / 2) * (along / rows);
    return [x + onX * cos + onZ * sin, z - onX * sin + onZ * cos] as const;
  });
  for (const [atX, atZ] of plan.shuffle(spots).slice(0, most)) plan.hide(item, atX, atZ, turn);
}

/** Two things for this Level to hide, which become Targets, the flat one for beneath what is low. */
function chooseHidden(plan: Plan): readonly [flat: string, tall: string] {
  const flat = plan.pick(['socks', 'pillow', 'trainers', 'slippers']);
  const tall = plan.pick(HIDDEN.filter((kind) => plan.shapeOf(kind).size[1]! > 0.7));
  plan.needed.push(tall);
  plan.want(flat);
  plan.special.add(flat).add(tall);
  return [flat, tall];
}

export const BEDROOM: Recipe = {
  world: 'bedroom',
  landmark: 'wardrobe',
  ease: -0.05,
  extras: { 4: ['sorting'], 7: ['sorting'], 9: ['weight'] },
  later: [[], ['sorting'], ['weight'], ['sorting', 'weight'], ['bomb']],
  look: 'stone',
  heavy: ['toy chest', 'laundry basket', 'piano', 'bedside table'],
  treasure: ['dolls house', 'armchair', 'rocking horse', 'beanbag'],
  fillers: [
    'slippers', 'teddy bear', 'toy blocks', 'football', 'folded clothes', 'spinning top', 'pillow', 'toy train', 'table lamp', 'toy robot', 'socks', 'trainers', 'alarm clock', 'trophy', 'books', 'school bag', 'pencil pot', 'globe', 'school chair',
    'laundry basket', 'rocking horse', 'rolled rug', 'piano', 'toy chest', 'dolls house', 'floor mirror', 'armchair', 'chest of drawers', 'bookcase', 'desk', 'bed',
  ],
  patterns: [
    {
      name: 'dormitory',
      about: 'Beds stand in two rows with their heads to the wall, and what counts is under them. The player works along a row, and finds out which beds were worth it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [flat, tall] = chooseHidden(plan);
        plan.showpiece('wardrobe', LARGE, 0, -depth * 0.4);
        walls();
        const bed = plan.large(['bunk bed', 'bed', 'desk', 'armchair'], 2);
        const every = plan.shapeOf(bed).size[0]! + 3.6;
        for (const side of [-1, 1]) {
          const z = side * depth * 0.31;
          plan.area('carpet', { x: 0, z, width: width * 0.88, depth: depth * 0.24 });
          const count = Math.min(7, Math.max(2, Math.floor((width * 0.8) / every)));
          for (let index = 0; index < count; index += 1) {
            const x = (index - (count - 1) / 2) * every;
            cover(plan, bed, tall, x, z, 0, 2);
            cover(plan, 'bedside table', 'socks', x + every / 2, z + side * 1.5, 0, 1);
          }
          plan.row('blanket', [-width * 0.36, side * depth * 0.11], [width * 0.36, side * depth * 0.11], 9);
        }
        for (const side of [-1, 1]) cover(plan, 'blanket', flat, side * width * 0.2, 0, 0, 2);
        plan.row(['slippers', 'alarm clock', 'books'], [-width * 0.4, 1.6], [width * 0.4, 1.6], 2.6);
      },
    },
    {
      name: 'playroom',
      about: 'Toys lie all over a round rug, with chests, beanbags and a tent about it. Tidying the open floor is easy, and the rest of the toys are inside the furniture.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const radius = Math.min(width, depth) * 0.3;
        const [flat, tall] = chooseHidden(plan);
        plan.area('rug', { x: 0, z: 0, width: radius * 2.1, depth: radius * 1.8 });
        plan.showpiece('wardrobe', LARGE, plan.pick([-1, 1]) * width * 0.34, -depth * 0.4);
        walls();
        const round = plan.upTo(['play tent', 'toy chest', 'beanbag', 'armchair', 'blanket']);
        for (let index = 0; index < 9; index += 1) {
          const [sin, cos] = sinCos(index * 40);
          const furniture = round[index % round.length]!;
          const isLow = furniture === 'blanket' || furniture === 'beanbag';
          cover(plan, furniture, isLow ? flat : tall, sin * radius, cos * radius, Math.round(index * 40), 1);
        }
        plan.ring(['toy blocks', 'toy train', 'spinning top', 'football'], 0, 0, radius * 0.5, 12);
        plan.ring(['toy robot', 'toy blocks'], 0, 0, radius * 0.74, 10, { start: 18 });
        for (const side of [-1, 1]) {
          plan.row(['rocking horse', 'dolls house', 'laundry basket'], [side * width * 0.42, -depth * 0.3], [side * width * 0.42, depth * 0.36], 4.6, { turn: side * -90 });
          cover(plan, plan.large(['bed', 'desk', 'chest of drawers']), tall, side * width * 0.32, depth * 0.38, 0, 2);
        }
      },
    },
    {
      name: 'blanket forts',
      about: 'Blankets lie in a chequered pattern across the floor, each with something beneath. Every one can be pulled away early on, so it is a hunt from start to finish.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('carpet', { x: 0, z: depth * 0.06, width: width * 0.86, depth: depth * 0.8 });
        for (const side of [-1, 1]) plan.area('rug', { x: side * width * 0.2, z: depth * 0.06, width: width * 0.26, depth: depth * 0.3 });
        const [flat, tall] = chooseHidden(plan);
        plan.showpiece('wardrobe', LARGE, plan.pick([-0.1, 0.1]) * width, -depth * 0.4);
        walls();
        const [columns, rows] = [Math.floor((width * 0.8) / 6.4), Math.floor((depth * 0.72) / 5.2)];
        for (let row = 0; row <= rows; row += 1) {
          for (let column = 0; column <= columns; column += 1) {
            if ((row + column) % 2 === 1) continue;
            const x = (column / columns - 0.5) * width * 0.8;
            const z = (row / rows - 0.42) * depth * 0.74;
            if (plan.chance(0.8)) cover(plan, 'blanket', flat, x, z, plan.pick([0, 0, 90]), plan.count(flat) < 11 ? 1 : 0);
            else cover(plan, plan.large(['armchair', 'beanbag', 'toy chest'], 2), tall, x, z, 0, 1);
          }
        }
        cover(plan, plan.large(['chest of drawers', 'toy chest']), tall, 0, depth * 0.42, 0, 2);
        plan.row(['pillow', 'teddy bear', 'folded clothes'].filter((kind) => kind !== flat && kind !== tall), [-width * 0.4, 0], [width * 0.4, 0], 3.2, { keep: 0.8 });
        for (const side of [-1, 1]) plan.row(['bookcase', 'floor mirror', 'laundry basket'], [side * width * 0.44, -depth * 0.36], [side * width * 0.44, depth * 0.2], 5.4, { turn: side * -90 });
      },
    },
    {
      name: 'homework',
      about: 'Desks and drawers stand back to back in lanes. What is under them only leaps out into the lane, so the player should come from the side with room to catch it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [flat, tall] = chooseHidden(plan);
        plan.showpiece('wardrobe', LARGE, plan.pick([-1, 1]) * width * 0.36, -depth * 0.4);
        walls();
        const desks = plan.upTo(['desk', 'chest of drawers', 'bedside table', 'blanket']);
        const lanes = plan.step.tiers < 4 ? [-0.24, 0.24] : [-0.34, -0.17, 0.17, 0.34];
        for (const [index, x] of lanes.entries()) {
          plan.area('carpet', { x: x * width, z: depth * 0.04, width: 5, depth: depth * 0.72 });
          for (const z of [-0.24, -0.08, 0.1, 0.28]) {
            const desk = desks[(index + Math.round(z * 10) + 4) % Math.min(3, desks.length)]!;
            cover(plan, desk, desk === 'blanket' ? flat : tall, x * width, z * depth, 90, 1);
            plan.put('school chair', x * width + (x < 0 ? 1.9 : -1.9), z * depth, { turn: x < 0 ? -90 : 90 });
          }
        }
        plan.row(['bookcase', 'globe', 'books', 'pencil pot'], [-width * 0.4, -depth * 0.42], [width * 0.4, -depth * 0.42], 3.6);
        for (const side of [-1, 1]) cover(plan, 'blanket', flat, side * width * 0.08, depth * 0.2, 0, 2);
        plan.row(['books', 'pencil pot', 'alarm clock'].filter((kind) => kind !== tall), [0, 3], [0, depth * 0.42], 2.4);
      },
    },
    {
      name: 'four rooms',
      about: 'Bookcases and mirrors part the floor into four small bedrooms. Each room has one piece of furniture that hides more than the rest, and the player looks for it by its clue.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [flat, tall] = chooseHidden(plan);
        plan.showpiece('wardrobe', LARGE, 0, -depth * 0.41);
        walls();
        const rooms = [[-0.27, -0.24], [0.27, -0.24], [-0.27, 0.26], [0.27, 0.26]] as const;
        for (const [index, [x, z]] of rooms.entries()) {
          plan.area(index % 3 === 0 ? 'rug' : 'carpet', { x: x * width, z: z * depth, width: width * 0.34, depth: depth * 0.3 });
          const best = plan.large(COVERS, 3);
          cover(plan, best, best === 'blanket' || best === 'beanbag' ? flat : tall, x * width, z * depth, plan.pick([0, 90]), 3);
          for (const [dx, dz] of [[-1, 0.7], [1, -0.7]] as const) {
            const furniture = plan.large(['armchair', 'beanbag', 'toy chest', 'bedside table', 'blanket'], 4);
            cover(plan, furniture, furniture === 'blanket' || furniture === 'beanbag' ? flat : tall, (x + dx * 0.13) * width, (z + dz * 0.13) * depth, 0, 1);
          }
          plan.heap(['toy blocks', 'folded clothes', 'table lamp'], x * width, z * depth, 6, 5);
        }
        const parts = plan.upTo(['bookcase', 'floor mirror', 'dolls house', 'laundry basket']);
        for (const side of [-1, 1]) {
          plan.row(parts, [side * width * 0.2, 0], [side * width * 0.42, 0], 5);
          plan.row(parts, [0, side * depth * 0.2], [0, side * depth * 0.36], 5, { turn: 90 });
        }
      },
    },
    {
      name: 'sleepover',
      from: 11,
      about: 'Blankets and beanbags are laid out like the rays of a star, with their pillows to the middle. Each ray hides more the further out it goes, so the player decides how far to follow it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [flat, tall] = chooseHidden(plan);
        plan.showpiece('wardrobe', LARGE, plan.pick([-1, 1]) * width * 0.38, -depth * 0.41);
        walls();
        plan.area('rug', { x: 0, z: 0, width: width * 0.3, depth: depth * 0.3 }, 45);
        for (let ray = 0; ray < 6; ray += 1) {
          const [sin, cos] = sinCos(ray * 60 + 30);
          for (const [index, out] of [0.18, 0.3, 0.42].entries()) {
            const furniture = index === 2 ? plan.large(['armchair', 'toy chest', 'beanbag'], 3) : index === 1 ? 'beanbag' : 'blanket';
            cover(plan, furniture, furniture === 'toy chest' || furniture === 'armchair' ? tall : flat, sin * out * width, cos * out * depth, 0, 1);
          }
          const [sinB, cosB] = sinCos(ray * 60);
          plan.row(['toy blocks', 'spinning top', 'books', 'football'].filter((kind) => kind !== tall), [sinB * width * 0.16, cosB * depth * 0.16], [sinB * width * 0.4, cosB * depth * 0.4], 3.4);
        }
        for (const side of [-1, 1]) cover(plan, plan.large(['bed', 'desk', 'chest of drawers', 'toy chest']), tall, side * width * 0.42, depth * 0.02, 90, 2);
      },
    },
    {
      name: 'reading corner',
      from: 31,
      about: 'One corner is packed with bookcases, armchairs and lamps, and the rest of the room is open floor. Most of what is hidden is in the crowded corner, which only a grown hole can work through.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        const [flat, tall] = chooseHidden(plan);
        plan.area('carpet', { x: side * width * 0.25, z: -depth * 0.22, width: width * 0.46, depth: depth * 0.46 });
        plan.showpiece('wardrobe', LARGE, -side * width * 0.34, -depth * 0.4);
        walls();
        const covers = plan.upTo(['armchair', 'desk', 'chest of drawers', 'toy chest', 'beanbag']);
        for (const [index, x] of [0.12, 0.26, 0.4].entries()) for (const [row, z] of [-0.36, -0.2, -0.05].entries()) {
          const furniture = covers[(index + row) % covers.length]!;
          cover(plan, furniture, furniture === 'beanbag' ? flat : tall, side * x * width, z * depth, 0, 1);
        }
        plan.row(['bookcase', 'floor mirror'], [side * width * 0.08, -depth * 0.44], [side * width * 0.42, -depth * 0.44], 5);
        plan.grid(['books', 'table lamp', 'globe'].filter((kind) => kind !== tall), { x: side * width * 0.26, z: -depth * 0.12, width: width * 0.34, depth: depth * 0.4 }, 4.6, 4, { keep: 0.5 });
        plan.area('rug', { x: -side * width * 0.1, z: depth * 0.24, width: width * 0.6, depth: depth * 0.32 });
        plan.grid(['toy blocks', 'toy train', 'football', 'toy robot'].filter((kind) => kind !== tall), { x: -side * width * 0.08, z: depth * 0.25, width: width * 0.66, depth: depth * 0.28 }, 4.4, 3.6, { keep: 0.6 });
        plan.row(['rocking horse', 'dolls house', 'piano', 'laundry basket'], [-side * width * 0.43, -depth * 0.2], [-side * width * 0.43, depth * 0.4], 5, { turn: side * 90 });
        cover(plan, 'blanket', flat, -side * width * 0.2, depth * 0.08, 0, 2);
        cover(plan, 'blanket', flat, side * width * 0.2, depth * 0.38, 0, 2);
      },
    },
    {
      name: 'toy town',
      from: 51,
      about: 'Rows of toys make the streets of a little town, and furniture with something beneath it stands at the crossings. The player follows a street from one crossing to the next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [flat, tall] = chooseHidden(plan);
        plan.showpiece('wardrobe', LARGE, 0, -depth * 0.42);
        walls();
        const toys = ['toy blocks', 'toy train', 'spinning top', 'toy robot', 'football'].filter((kind) => kind !== tall);
        const [streets, avenues] = [[-0.26, 0.04, 0.34], [-0.36, -0.13, 0.13, 0.36]];
        for (const z of streets) plan.path('carpet', 2.6, [[-width * 0.42, z * depth], [width * 0.42, z * depth]]);
        for (const x of avenues) plan.path('carpet', 2.6, [[x * width, -depth * 0.36], [x * width, depth * 0.44]]);
        for (const [row, z] of streets.entries()) for (const [column, x] of avenues.entries()) {
          const furniture = (row + column) % 3 === 0 ? 'blanket' : plan.large(['play tent', 'armchair', 'toy chest', 'chest of drawers', 'beanbag'], 4);
          cover(plan, furniture, furniture === 'blanket' || furniture === 'beanbag' ? flat : tall, x * width, z * depth, 0, 1);
        }
        for (const z of streets) plan.row(toys, [-width * 0.42, z * depth], [width * 0.42, z * depth], 2.9, { keep: 0.8 });
        for (const x of avenues) plan.row(toys.toReversed(), [x * width, -depth * 0.34], [x * width, depth * 0.42], 3.1, { keep: 0.6 });
        for (const x of [-0.245, 0.245]) plan.row(plan.upTo(['dolls house', 'rocking horse', 'bookcase']), [x * width, -depth * 0.11], [x * width, depth * 0.19], depth * 0.3);
      },
    },
    {
      name: 'along the walls',
      from: 71,
      about: 'All the furniture has been pushed against the walls, and the middle is one open floor of clothes. The hole makes a round of the room, and whatever leaps out has the whole floor to land on.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [flat, tall] = chooseHidden(plan);
        plan.area('carpet', { x: 0, z: 0, width: width * 0.62, depth: depth * 0.56 });
        plan.showpiece('wardrobe', LARGE, plan.pick([-0.1, 0.1]) * width, -depth * 0.41);
        walls();
        const covers = plan.upTo(['bed', 'desk', 'chest of drawers', 'armchair', 'toy chest', 'blanket']);
        const against = (index: number, x: number, z: number, turn: number) => {
          const furniture = covers[index % covers.length]!;
          cover(plan, furniture, furniture === 'blanket' ? flat : tall, x * width, z * depth, turn, 1);
        };
        for (const [index, along] of [-0.28, -0.08, 0.12, 0.32].entries()) for (const side of [-1, 1]) against(index + (side + 1), side * 0.42, along, 90);
        for (const [index, along] of [-0.26, -0.09, 0.09, 0.26].entries()) against(index + 1, along, 0.42, 0);
        for (const side of [-1, 1]) against(side + 2, side * 0.27, -0.41, 0);
        plan.grid(['folded clothes', 'trainers', 'pillow', 'school bag', 'slippers'].filter((kind) => kind !== flat && kind !== tall), { x: 0, z: 0, width: width * 0.56, depth: depth * 0.46 }, 4.2, 3.6, { keep: 0.65 });
        plan.ring(['laundry basket', 'rolled rug'], 0, 0, Math.min(width, depth) * 0.27, 6, { start: 30 });
      },
    },
  ],
  finish(plan) {
    plan.mechanics.push({ type: 'hide', under: COVERS.filter((kind) => plan.count(kind) > 0) });
  },
  dress(plan) {
    plan.surface = 'floorboards';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['bedroom wall', 'bedroom wall', 'bedroom window'], side, { beyond: 0.65 });
  },
};
