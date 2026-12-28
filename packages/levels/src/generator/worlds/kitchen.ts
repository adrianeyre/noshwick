import { sinCos } from '@noshwick/simulation';
import type { Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['kitchen island', 'range cooker', 'dresser', 'dining table', 'washing machine', 'breakfast table'] as const;
const PANS = ['saucepan', 'frying pan', 'stockpot'] as const;
const COOKERS = ['range cooker', 'cooker'] as const;
const FOOD = ['bread', 'cheese board', 'cupcake', 'jelly', 'cabbage', 'pumpkin', 'sweetcorn', 'apple crate'] as const;
const CHINA = ['mug', 'plates', 'teapot', 'cutlery pot', 'pepper mill'] as const;

/** Hot things that fit by the last Tier, with a pan first, since every kitchen has some. */
const hotKinds = (plan: Plan) => [plan.pick(PANS), ...plan.upTo(PANS)];

/** A table with chairs that face it on every side. */
function table(plan: Plan, kind: string, x: number, z: number): void {
  if (!plan.put(kind, x, z)) return;
  const [wide, , deep] = plan.shapeOf(kind).size;
  const gap = 1.1;
  if (kind === 'breakfast table') {
    plan.ring('kitchen chair', x, z, wide / 2 + gap, 4, { face: 'in', start: 45 });
    return;
  }
  for (const side of [-1, 1]) for (const along of [-0.25, 0.25]) plan.put('kitchen chair', x + along * wide, z + side * (deep / 2 + gap), { turn: side < 0 ? 0 : 180 });
}

/** Cooking pans round a spot, with things to eat between them. */
function hob(plan: Plan, x: number, z: number, count: number, radius: number): void {
  plan.area('mat', { x, z, width: radius * 2 + 3, depth: radius * 2 + 3 });
  plan.ring(hotKinds(plan), x, z, radius, count, { start: plan.whole(0, 60), gap: 1.1 });
  plan.heap(plan.shuffle(FOOD).slice(0, 2), x, z, Math.max(1.6, radius - 1.8), 3);
}

export const KITCHEN: Recipe = {
  world: 'kitchen',
  landmark: 'fridge',
  ease: 0.01,
  extras: { 4: ['weight'], 7: ['sorting'], 9: ['weight'] },
  later: [[], ['weight'], ['sorting'], ['weight', 'sorting'], ['wall']],
  look: 'stone',
  heavy: ['microwave', 'stand mixer', 'kettle', 'toaster'],
  treasure: ['washing machine', 'stand mixer', 'microwave', 'kitchen chair'],
  fillers: [
    'teapot', 'apple crate', 'cupcake', 'toaster', 'pepper mill', 'cheese board', 'jelly', 'kettle', 'bread', 'cabbage', 'cutlery pot', 'rolling pin', 'mug', 'pumpkin', 'plates', 'pedal bin', 'sweetcorn', 'bucket', 'lunch box', 'books',
    'kitchen chair', 'stand mixer', 'microwave', 'breakfast table', 'washing machine', 'dining table', 'dresser', 'kitchen island',
  ],
  patterns: [
    {
      name: 'dining room',
      about: 'Tables with chairs round them stand on an open floor, and hot pans wait in the aisles. The way between two tables is only safe at the right moment.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('fridge', LARGE, 0, -depth * 0.41);
        walls();
        plan.want('dining table', 'breakfast table', 'kitchen chair', 'stockpot');
        const spots = [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.24], [0.3, 0.24], [0, 0.3]] as const;
        const tables = plan.upTo(['dining table', 'breakfast table']);
        spots.forEach(([x, z], index) => {
          plan.area('boards', { x: x * width, z: z * depth, width: 9, depth: 8 });
          table(plan, tables[index % tables.length]!, x * width, z * depth);
        });
        plan.row(hotKinds(plan), [-width * 0.42, 0], [width * 0.42, 0], 6.4, { gap: 1.1 });
        plan.row(hotKinds(plan), [0, -depth * 0.26], [0, depth * 0.16], 7, { gap: 1.1 });
        plan.row(['dresser', 'washing machine', 'pedal bin'], [-width * 0.42, -depth * 0.43], [width * 0.42, -depth * 0.43], 5.4);
        plan.grid([...CHINA], { x: 0, z: 0, width: width * 0.8, depth: depth * 0.7 }, 5.2, 4.4, { keep: 0.45 });
      },
    },
    {
      name: 'cooking line',
      about: 'Cookers and pans stand in long lines, and each line heats up from one end to the other. The player follows the heat along instead of waiting for it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('fridge', LARGE, plan.pick([-1, 1]) * width * 0.36, -depth * 0.41);
        walls();
        const cookers = plan.upTo(COOKERS);
        plan.want(...cookers, 'stockpot', 'microwave');
        const lines = [-0.24, 0.12, 0.34];
        for (const [index, z] of lines.entries()) {
          plan.area('tiles', { x: 0, z: z * depth, width: width * 0.8, depth: 4 });
          const hot = index === 0 && cookers.length > 0 ? cookers : hotKinds(plan);
          plan.row(hot, [-width * 0.35, z * depth], [width * 0.35, z * depth], index === 0 ? 7 : 5, { gap: 1 });
          plan.row(index % 2 === 0 ? [...FOOD] : [...CHINA], [-width * 0.38, z * depth + 3.2], [width * 0.38, z * depth + 3.2], 2.3, { keep: 0.75 });
        }
        for (const side of [-1, 1]) plan.row(['washing machine', 'stand mixer', 'microwave'], [side * width * 0.44, -depth * 0.3], [side * width * 0.44, depth * 0.3], 4.4, { turn: side * -90 });
      },
    },
    {
      name: 'islands',
      about: 'Rings of hot pans guard small feasts on separate islands. Each ring can only be entered while its pans are cool, so the player plans which island comes next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('fridge', LARGE, 0, -depth * 0.41);
        walls();
        plan.want('stockpot', 'frying pan', 'stand mixer', 'cooker');
        const spots = [[-0.31, -0.2], [0.31, -0.2], [-0.31, 0.26], [0.31, 0.26], [0, 0.34], [0, -0.22]] as const;
        for (const [x, z] of spots.slice(0, plan.step.tiers + 1)) hob(plan, x * width, z * depth, 5, plan.between(3.4, 4.2));
        for (const side of [-1, 1]) plan.row(plan.upTo(['cooker', 'washing machine', 'kitchen chair']), [side * width * 0.45, -depth * 0.36], [side * width * 0.45, depth * 0.4], 5, { turn: side * -90 });
        plan.row(['kettle', 'toaster', 'teapot'], [-width * 0.14, 3], [width * 0.14, 3], 2.4);
      },
    },
    {
      name: 'pantry',
      about: 'Food stands in close rows like a store cupboard, with a few pans among it. Growing is quick, but hurrying down a row can lead straight into something hot.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('fridge', LARGE, plan.pick([-1, 1]) * width * 0.34, -depth * 0.41);
        walls();
        plan.want('dresser', 'washing machine', 'pumpkin', 'saucepan');
        plan.area('boards', { x: 0, z: 0, width: width * 0.86, depth: depth * 0.7 });
        plan.grid(hotKinds(plan), { x: 0, z: depth * 0.02, width: width * 0.66, depth: depth * 0.5 }, 9.5, 8, { gap: 1.1, keep: 0.85 });
        const food = plan.shuffle([...FOOD]);
        for (const side of [-1, 1]) {
          plan.grid(food.slice(0, 4), { x: side * width * 0.25, z: 0, width: width * 0.32, depth: depth * 0.6 }, 2.6, 4, { keep: 0.6 });
        }
        plan.row(plan.upTo(['dresser', 'washing machine', 'stand mixer']), [-width * 0.42, -depth * 0.43], [width * 0.42, -depth * 0.43], 5.2);
        plan.row(['pedal bin', 'kitchen chair', 'bucket'], [-width * 0.42, depth * 0.44], [width * 0.42, depth * 0.44], 4);
      },
    },
    {
      name: 'big breakfast',
      about: 'The tables stand in a wide circle round the start, and the pans in another inside it. Every way out leads between two pans, so timing matters from the first bite.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const radius = Math.min(width, depth) / 2;
        plan.showpiece('fridge', LARGE, plan.pick([-1, 1]) * width * 0.38, -depth * 0.4);
        walls();
        plan.area('mat', { x: 0, z: 0, width: radius * 1.05, depth: radius * 1.05 }, 45);
        plan.want('breakfast table', 'kitchen chair', 'frying pan', 'dining table');
        plan.ring(hotKinds(plan), 0, 0, radius * 0.5, 9, { face: 'in', gap: 1.1 });
        for (let index = 0; index < 6; index += 1) {
          const [x, z] = [[0.72, 0], [0.4, 0.66], [-0.4, 0.66], [-0.72, 0], [-0.4, -0.66], [0.4, -0.66]][index] as [number, number];
          table(plan, 'breakfast table', (x * width) / 2, (z * depth) / 2);
        }
        plan.ring([...CHINA], 0, 0, radius * 0.31, 11);
        plan.ring(plan.shuffle([...FOOD]).slice(0, 4), 0, 0, radius * 0.66, 18, { start: 9 });
        for (const x of [-1, 1]) for (const z of [-1, 1]) plan.heap(['microwave', 'toaster', 'kettle'], x * width * 0.42, z * depth * 0.42, 2.6, 3);
      },
    },
    {
      name: 'hot border',
      from: 11,
      about: 'Food covers the middle of the floor, and pans stand in a frame all round it. The first half is a calm feast, and then the hole has to leave through the heat.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('fridge', LARGE, 0, -depth * 0.42);
        walls();
        plan.want('stockpot', 'cooker', 'kitchen chair');
        const [halfX, halfZ] = [width * 0.31, depth * 0.29];
        plan.area('mat', { x: 0, z: 0, width: halfX * 1.8, depth: halfZ * 1.75 });
        const pans = hotKinds(plan);
        for (const side of [-1, 1]) {
          plan.row(pans, [-halfX, side * halfZ], [halfX, side * halfZ], Math.max(6, width * 0.12), { gap: 1.1 });
          plan.row(pans, [side * halfX, -halfZ + 5], [side * halfX, halfZ - 5], Math.max(6, depth * 0.13), { gap: 1.1 });
          plan.row(plan.upTo(['cooker', 'dresser', 'washing machine', 'kitchen chair']), [side * width * 0.44, -depth * 0.32], [side * width * 0.44, depth * 0.4], 5.6, { turn: side * -90 });
        }
        plan.grid(plan.shuffle([...FOOD]).slice(0, 5), { x: 0, z: 0, width: halfX * 1.5, depth: halfZ * 1.4 }, 3.4, 3, { keep: 0.6 });
        plan.row(['kitchen chair', 'pedal bin', 'stand mixer'], [-width * 0.38, depth * 0.44], [width * 0.38, depth * 0.44], 4.6);
      },
    },
    {
      name: 'chequerboard',
      from: 31,
      about: 'The floor is a chequerboard, with a pan on every other square and food on the rest. Any straight line meets a pan sooner or later, so the way through is always at a slant.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('fridge', LARGE, plan.pick([-1, 1]) * width * 0.38, -depth * 0.42);
        walls();
        plan.want('stockpot', 'breakfast table', 'microwave');
        const [columns, rows] = [6, 5];
        const [wide, deep] = [(width * 0.84) / columns, (depth * 0.74) / rows];
        const pans = hotKinds(plan);
        const food = plan.shuffle([...FOOD, ...CHINA]);
        for (let row = 0; row < rows; row += 1) {
          for (let column = 0; column < columns; column += 1) {
            const [x, z] = [(column - (columns - 1) / 2) * wide, (row - (rows - 1) / 2) * deep + depth * 0.03];
            if ((row + column) % 2 === 0) plan.put(pans[(row + column) % pans.length]!, x, z, { gap: 1.1 });
            else {
              plan.area('boards', { x, z, width: wide * 0.8, depth: deep * 0.8 });
              plan.heap(food[(row * columns + column) % food.length]!, x, z, 2.2, 4);
            }
          }
        }
        for (const side of [-1, 1]) plan.row(plan.upTo(['breakfast table', 'stand mixer', 'microwave']), [side * width * 0.46, -depth * 0.3], [side * width * 0.46, depth * 0.42], 6);
      },
    },
    {
      name: 'two kitchens',
      from: 51,
      about: 'Everything hot is in one half and the tables are in the other, with a row of dressers between them. The cool half is soon eaten up, and the rest of the time belongs to the hot one.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        plan.area('tiles', { x: side * width * 0.25, z: 0, width: width * 0.46, depth: depth * 0.92 });
        plan.showpiece('fridge', LARGE, -side * width * 0.3, -depth * 0.41);
        walls();
        plan.want('range cooker', 'cooker', 'stockpot', 'dining table');
        const cookers = plan.upTo(COOKERS);
        for (const [index, x] of [0.16, 0.29, 0.42].entries()) plan.row(index === 2 && cookers.length > 0 ? cookers : hotKinds(plan), [side * x * width, -depth * 0.32], [side * x * width, depth * 0.36], 7, { gap: 1, turn: index === 2 ? side * -90 : 0 });
        plan.grid([...FOOD], { x: side * width * 0.27, z: depth * 0.02, width: width * 0.3, depth: depth * 0.7 }, 4.4, 3.4, { keep: 0.5 });
        const tables = plan.upTo(['dining table', 'breakfast table']);
        for (const [index, [x, z]] of ([[0.2, -0.14], [0.38, 0.06], [0.2, 0.26]] as const).entries()) if (tables.length > 0) table(plan, tables[index % tables.length]!, -side * x * width, z * depth);
        plan.row(['dresser', 'washing machine', 'pedal bin'], [side * width * 0.02, -depth * 0.4], [side * width * 0.02, depth * 0.42], 5.4, { turn: 90 });
        plan.grid([...CHINA], { x: -side * width * 0.28, z: depth * 0.06, width: width * 0.36, depth: depth * 0.7 }, 4.8, 4.2, { keep: 0.5 });
      },
    },
    {
      name: 'spiral',
      from: 71,
      about: 'Pans wind outwards from the start in a spiral, and a trail of food runs beside them. Following the food leads all the way out, and every shortcut goes between two pans.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('boards', { x: 0, z: 0, width: width * 0.7, depth: depth * 0.68 });
        plan.area('mat', { x: 0, z: 0, width: 8.4, depth: 8.4 });
        for (const side of [-1, 1]) plan.area('mat', { x: side * width * 0.42, z: depth * 0.38, width: 8.4, depth: 8.4 });
        plan.showpiece('fridge', LARGE, plan.pick([-1, 1]) * width * 0.4, -depth * 0.42);
        walls();
        plan.want('stockpot', 'washing machine', 'stand mixer', 'kitchen chair');
        const pans = hotKinds(plan);
        const food = plan.shuffle([...FOOD]).slice(0, 5);
        const turned = plan.whole(0, 359);
        const way = plan.pick([-1, 1]);
        for (let index = 0; index < 34; index += 1) {
          const share = index / 33;
          const [sin, cos] = sinCos(turned + way * share * 760);
          const out = 0.13 + share * 0.29;
          if (index % 2 === 0) plan.put(pans[(index / 2) % pans.length]!, sin * width * out, cos * depth * out, { gap: 1.1 });
          plan.put(food[index % food.length]!, sin * width * (out + 0.055), cos * depth * (out + 0.055));
        }
        for (const x of [-1, 1]) for (const z of [-1, 1]) {
          plan.put(plan.large(['dresser', 'washing machine', 'breakfast table'], 3), x * width * 0.42, z * depth * 0.4);
          plan.heap(['mug', 'plates', 'kettle'], x * width * 0.38, z * depth * 0.32, 3, 4);
        }
      },
    },
  ],
  finish(plan) {
    const more = Math.min(1.5, plan.step.course / 40);
    const heat = (kinds: readonly string[], settings: { first: number; warning: number; hot: number; cool: number; stagger: number }) => {
      const here = kinds.filter((kind) => plan.count(kind) > 0);
      if (here.length > 0) plan.mechanics.push({ type: 'heat', kinds: here, ...settings, scale: 0.65, seconds: 3 });
    };
    heat(COOKERS, { first: 12, warning: 3, hot: Math.round(6 + more), cool: 13, stagger: 3 });
    heat(PANS, { first: 5, warning: 2, hot: Math.round((4 + more) * 2) / 2, cool: 9, stagger: 1.5 });
  },
  dress(plan) {
    plan.surface = 'checks';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['kitchen units', 'kitchen units', 'kitchen sink'], side, { beyond: 0.25 });
  },
};
