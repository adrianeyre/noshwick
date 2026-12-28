import { sinCos } from '@noshwick/simulation';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['summer house', 'greenhouse', 'cherry tree', 'garden pond', 'garden swing', 'ride on mower', 'rose arch', 'raised bed'] as const;
const FLOWERS = ['tulips', 'lavender', 'plant pot', 'flower tub'] as const;
/** Light things, which the water carries furthest. */
const LIGHT = ['snail', 'hedgehog', 'wellies', 'toadstool', 'garden gnome', 'football'] as const;

/** A hose that swings, or a round sprinkler that turns, with light things in its water. */
function spray(plan: Plan, kind: 'hose sprinkler' | 'sprinkler', x: number, z: number, turn = 0): void {
  if (!plan.put(kind, x, z, { turn, gap: 0.8 })) return;
  const [sin, cos] = sinCos(turn);
  const away = kind === 'hose sprinkler' ? 4.6 : 0;
  const light = plan.pick(LIGHT);
  if (away > 0) plan.heap(light, x + sin * away, z + cos * away, 2.6, 3);
  else plan.ring([light, plan.pick(FLOWERS)], x, z, 3.6, 5, { start: plan.whole(0, 70) });
}

/** A bed of flowers in rows, on soil. */
function bed(plan: Plan, area: Area, kinds: readonly string[], every = 1.9): void {
  plan.area('soil', area);
  // A larger bed has its flowers further apart, and not many more of them.
  const apart = Math.max(every, Math.sqrt((area.width * area.depth) / 44));
  plan.grid(kinds, { ...area, width: area.width - 1.4, depth: area.depth - 1.4 }, apart, apart, { keep: 0.8 });
}

export const GARDEN: Recipe = {
  world: 'garden',
  landmark: 'shed',
  ease: 0.02,
  extras: { 4: ['wall'], 6: ['wall', 'gate'], 9: ['wall'] },
  later: [[], ['wall'], ['wall', 'gate'], ['sorting'], ['weight']],
  look: 'fence',
  keys: ['bucket', 'wellies', 'watering can'],
  heavy: ['bird bath', 'compost bin', 'cold frame'],
  treasure: ['hedge', 'sun lounger', 'cold frame', 'barbecue', 'topiary', 'pumpkin'],
  fillers: [
    'garden gnome', 'tulips', 'plant pot', 'watering can', 'toadstool', 'football', 'lavender', 'tool basket', 'wellies', 'seed tray', 'hedgehog', 'snail', 'bird bath', 'flower tub', 'beehive', 'cabbage', 'pumpkin', 'bucket',
    'bench', 'wheelbarrow', 'lawn mower', 'compost bin', 'topiary', 'barbecue', 'cold frame', 'raised bed', 'sun lounger', 'hedge', 'rose arch', 'garden pond', 'garden swing', 'ride on mower', 'summer house', 'greenhouse', 'cherry tree',
  ],
  patterns: [
    {
      name: 'formal garden',
      about: 'Four square beds lie either side of gravel paths that cross, with a sprinkler in each. The water drives the light things out of the beds and onto the paths.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.path('gravel', 2.8, [[-width * 0.55, 0], [width * 0.55, 0]]);
        plan.path('gravel', 2.8, [[0, -depth * 0.55], [0, depth * 0.55]]);
        plan.showpiece('shed', LARGE, 0, -depth * 0.41);
        walls();
        plan.want('topiary', 'rose arch', 'greenhouse');
        for (const x of [-1, 1]) for (const z of [-1, 1]) {
          const [atX, atZ] = [x * width * 0.25, z * depth * 0.24];
          spray(plan, 'sprinkler', atX, atZ);
          bed(plan, { x: atX, z: atZ, width: width * 0.3, depth: depth * 0.28 }, plan.shuffle(FLOWERS).slice(0, 2), 2.4);
          for (const dx of [-1, 1]) for (const dz of [-1, 1]) plan.put(plan.step.tiers > 3 ? 'topiary' : 'garden gnome', atX + dx * width * 0.18, atZ + dz * depth * 0.17);
        }
        for (const side of [-1, 1]) {
          plan.put(plan.large(['rose arch', 'bench']), side * width * 0.3, 0, { turn: 90 });
          spray(plan, 'hose sprinkler', side * width * 0.08, side * depth * 0.42, side > 0 ? 180 : 0);
        }
      },
    },
    {
      name: 'wide lawn',
      about: 'Nothing but grass and light things on it, with hoses along both sides that sweep it from edge to edge. What the player wants is never where it was a moment ago.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.area('grass', { x: 0, z: 0, width: width * 0.7, depth: depth * 0.72 });
        plan.showpiece('shed', LARGE, plan.pick([-1, 1]) * width * 0.38, -depth * 0.4);
        walls();
        const [first, second] = plan.shuffle(LIGHT);
        plan.want('lawn mower', 'ride on mower', first!, 'sun lounger', second!);
        for (const z of [-0.28, 0, 0.28].slice(0, plan.step.tiers < 4 ? 2 : 3)) {
          spray(plan, 'hose sprinkler', -width * 0.38, z * depth + 1.5, 90);
          spray(plan, 'hose sprinkler', width * 0.38, z * depth - 1.5, -90);
        }
        plan.grid([first!, second!], { x: 0, z: 0, width: width * 0.5, depth: depth * 0.6 }, 5, 4.2, { keep: 0.55 });
        plan.row(['lawn mower', 'sun lounger', 'football'], [-width * 0.3, -depth * 0.36], [width * 0.3, -depth * 0.36], 5);
        plan.row(['sun lounger', 'barbecue', 'bench'], [-width * 0.36, depth * 0.41], [width * 0.36, depth * 0.41], 5);
      },
    },
    {
      name: 'round garden',
      about: 'Hedges, flowers and seats stand in rings round the start, broken by the water that turns between them. The hole eats its way outwards, one ring at a time.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const radius = Math.min(width, depth) / 2;
        const around = radius * 0.58;
        plan.path('gravel', 2.6, [[-around, -around], [around, -around], [around, around], [-around, around]], { closed: true, corner: around - 0.5 });
        plan.showpiece('shed', LARGE, 0, -depth * 0.42);
        walls();
        plan.want('hedge', 'garden swing', 'bench', 'garden pond');
        for (const [x, z] of [[-0.62, 0.3], [0.62, -0.3], [-0.3, -0.66], [0.3, 0.66]] as const) spray(plan, 'sprinkler', x * radius, z * radius);
        plan.ring('hedge', 0, 0, radius * 0.4, 7, { face: 'out' });
        plan.ring([...FLOWERS], 0, 0, radius * 0.26, 10);
        plan.ring(['bird bath', 'lavender', 'tulips'], 0, 0, radius * 0.55, 18, { start: 8 });
        plan.ring(plan.upTo(['garden swing', 'bench', 'compost bin', 'wheelbarrow']), 0, 0, radius * 0.8, 10, { face: 'in', start: 15 });
        for (const side of [-1, 1]) spray(plan, 'hose sprinkler', side * width * 0.43, 0, side * -90);
      },
    },
    {
      name: 'kitchen garden',
      about: 'Vegetables grow in long rows, and a hose at the end of each row washes along it. Coming in from the far end, the player meets the crop on its way.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.showpiece('shed', LARGE, plan.pick([-1, 1]) * width * 0.35, -depth * 0.41);
        walls();
        plan.want('raised bed', 'greenhouse', 'pumpkin', 'cold frame');
        const crops = plan.shuffle(['cabbage', 'pumpkin', 'seed tray', 'lavender']);
        const rows = plan.step.tiers < 4 ? 3 : 4;
        for (let row = 0; row < rows; row += 1) {
          const z = ((row + 0.5) / rows - 0.5) * depth * 0.74 + (rows % 2 === 1 ? depth * 0.03 : 0);
          const side = row % 2 === 0 ? -1 : 1;
          plan.area('soil', { x: 0, z, width: width * 0.68, depth: 3.4 });
          spray(plan, 'hose sprinkler', side * width * 0.4, z, side * -90);
          for (const offset of [-0.8, 0.8]) plan.row(crops[row]!, [-width * 0.31, z + offset], [width * 0.31, z + offset], 2.3, { keep: 0.6 });
          plan.put(plan.large(['raised bed', 'cold frame']), -side * width * 0.41, z, { turn: 90 });
        }
        for (const side of [-1, 1]) spray(plan, 'sprinkler', side * width * 0.16, depth * 0.43);
        plan.row(['wheelbarrow', 'compost bin', 'tool basket', 'watering can'], [-width * 0.36, -depth * 0.44], [width * 0.36, -depth * 0.44], 4.4);
      },
    },
    {
      name: 'winding path',
      about: 'A path winds past ponds, arches and sheltered corners, and water crosses it at every bend. Following the path is slow and calm, and cutting across it is quick and wet.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const bends = [[-0.46, 0.3], [-0.2, 0.26], [-0.1, -0.14], [0.2, -0.2], [0.22, 0.22], [0.46, 0.18]] as const;
        plan.path('gravel', 3, bends.map(([x, z]) => [x * width, z * depth] as const), { corner: 6 });
        plan.showpiece('shed', LARGE, plan.pick([-1, 1]) * width * 0.2, -depth * 0.42);
        walls();
        plan.want('garden pond', 'rose arch', 'cherry tree', 'bird bath');
        const large = plan.upTo(['garden pond', 'rose arch', 'garden swing', 'sun lounger', 'topiary']);
        for (const [index, [x, z]] of ([[-0.33, 0.02], [0.03, 0.3], [0.34, 0], [-0.36, -0.3], [0.38, -0.3]] as const).entries()) {
          plan.put(large[index % large.length]!, x * width, z * depth, { gap: 0.6 });
          plan.ring(plan.shuffle(FLOWERS).slice(0, 2), x * width, z * depth, 4, 8, { start: 20 * index });
        }
        for (const [index, [x, z]] of bends.slice(1, 5).entries()) spray(plan, index % 2 === 0 ? 'hose sprinkler' : 'sprinkler', x * width, z * depth + (z < 0 ? -4 : 4), z < 0 ? 0 : 180);
        plan.row(['hedge'], [-width * 0.4, depth * 0.44], [width * 0.4, depth * 0.44], 5.5, { keep: 0.7 });
      },
    },
    {
      name: 'hedge maze',
      from: 11,
      about: 'Hedges stand in squares, one inside another, with the gaps on different sides. Water turns in the lanes between them and washes light things from corner to corner.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        for (const share of [0.26, 0.4]) {
          const [halfX, halfZ] = [width * share, depth * share];
          plan.path('gravel', 2.4, [[-halfX, -halfZ], [halfX, -halfZ], [halfX, halfZ], [-halfX, halfZ]], { closed: true, corner: 1.5 });
        }
        plan.area('paving', { x: 0, z: 0, width: width * 0.24, depth: depth * 0.24 });
        plan.showpiece('shed', LARGE, plan.pick([-1, 1]) * width * 0.2, -depth * 0.43);
        walls();
        plan.want('hedge', 'topiary', 'bird bath');
        const large = plan.step.tiers > 3 ? 'hedge' : 'lavender';
        for (const [index, share] of [0.19, 0.33].entries()) {
          const [halfX, halfZ] = [width * share, depth * share];
          const open = index === 0 ? 1 : -1;
          for (const side of [-1, 1]) {
            plan.row(large, [-halfX + 2, side * halfZ], [halfX - 2, side * halfZ], Math.max(4.4, width * 0.13), { keep: side === open ? 0.4 : 1 });
            plan.row(large, [side * halfX, -halfZ + 3], [side * halfX, halfZ - 3], Math.max(4.4, depth * 0.14), { turn: 90, keep: side === open ? 1 : 0.4 });
          }
        }
        for (const [x, z] of [[-0.26, -0.26], [0.26, 0.26], [0.26, -0.26], [-0.26, 0.26]] as const) spray(plan, 'sprinkler', x * width, z * depth);
        plan.ring(['tulips', 'garden gnome', 'snail'], 0, 0, Math.min(width, depth) * 0.13, 10);
        for (const side of [-1, 1]) plan.row(['topiary', 'bench', 'plant pot'], [side * width * 0.44, -depth * 0.36], [side * width * 0.44, depth * 0.42], 4);
        plan.row(['flower tub', 'lavender'], [-width * 0.4, depth * 0.44], [width * 0.4, depth * 0.44], 3.2);
      },
    },
    {
      name: 'water avenue',
      from: 31,
      about: 'Sprinklers stand in two lines from north to south, and their jets meet over the path between them. Going down the avenue is quick, but everything light is on its way out to the sides.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        plan.path('gravel', 4, [[0, -depth * 0.4], [0, depth * 0.55]]);
        plan.showpiece('shed', LARGE, 0, -depth * 0.42);
        walls();
        plan.want('cold frame', 'garden swing', 'topiary', 'barbecue');
        for (const side of [-1, 1]) {
          for (const z of [-0.2, 0.08, 0.34]) spray(plan, 'sprinkler', side * width * 0.15, z * depth);
          bed(plan, { x: side * width * 0.31, z: depth * 0.05, width: width * 0.12, depth: depth * 0.72 }, plan.shuffle(FLOWERS).slice(0, 2), 2.4);
          plan.row(plan.upTo(['garden swing', 'barbecue', 'cold frame', 'sun lounger']), [side * width * 0.43, -depth * 0.34], [side * width * 0.43, depth * 0.4], 6.2, { turn: side * -90 });
        }
        plan.row(['tool basket', 'wellies', 'football'], [0, 3], [0, depth * 0.44], 2.6);
        spray(plan, 'hose sprinkler', plan.pick([-1, 1]) * width * 0.3, -depth * 0.42, 0);
      },
    },
    {
      name: 'orchard lawn',
      from: 51,
      about: 'Fruit trees stand in rows on the grass, with beehives in their shade. Hoses in the corners reach in between the trunks, and only the open lanes are really dry.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const orchard = { x: 0, z: depth * 0.04, width: width * 0.6, depth: depth * 0.52 };
        plan.area('meadow', { ...orchard, width: orchard.width + 6, depth: orchard.depth + 6 });
        plan.showpiece('shed', LARGE, plan.pick([-1, 1]) * width * 0.14, -depth * 0.42);
        walls();
        plan.want('cherry tree', 'ride on mower', 'compost bin', 'bench');
        plan.grid(plan.step.tiers > 4 ? ['cherry tree', 'topiary'] : ['topiary', 'compost bin'], orchard, Math.max(8, width * 0.15), Math.max(7, depth * 0.17));
        plan.grid(['beehive', 'hedgehog', 'toadstool'], { ...orchard, x: Math.max(4, width * 0.075) }, Math.max(4, width * 0.075), Math.max(3.5, depth * 0.085), { keep: 0.4 });
        for (const x of [-1, 1]) for (const z of [-1, 1]) spray(plan, 'hose sprinkler', x * width * 0.42, z * depth * 0.34, x > 0 ? -90 : 90);
        for (const side of [-1, 1]) plan.put(plan.large(['ride on mower', 'lawn mower']), side * width * 0.42, 0, { turn: 90 });
        plan.row(['wheelbarrow', 'bench', 'watering can', 'tool basket'], [-width * 0.38, depth * 0.44], [width * 0.38, depth * 0.44], 4);
      },
    },
    {
      name: 'stepping stones',
      from: 71,
      about: 'Ponds lie in a slanting line across the garden, with a dry side and a wet one. The dry side is short of food, so sooner or later the hole goes round the ponds and into the spray.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lean = plan.pick([-1, 1]);
        plan.path('gravel', 2.6, [[-width * 0.5, lean * depth * 0.42], [0, -lean * 4], [width * 0.5, -lean * depth * 0.42]]);
        plan.showpiece('shed', LARGE, -lean * width * 0.36, -depth * 0.41);
        walls();
        plan.want('garden pond', 'rose arch', 'sun lounger');
        const ponds = plan.upTo(['garden pond', 'raised bed', 'cold frame']);
        for (const [index, share] of [-0.36, -0.19, 0.19, 0.36].entries()) {
          plan.put(ponds[index % ponds.length]!, share * width, -lean * share * depth * 0.95, { gap: 0.6 });
          plan.ring(['toadstool', 'snail', 'lavender'], share * width, -lean * share * depth * 0.95, 3.8, 7);
        }
        for (const [index, [x, z]] of ([[0.02, 0.32], [0.24, 0.14], [0.38, 0.36], [0.36, -0.08]] as const).entries()) spray(plan, index % 2 === 0 ? 'sprinkler' : 'hose sprinkler', lean * x * width, z * depth, index === 1 ? 180 : lean * -90);
        plan.grid(['sun lounger', 'plant pot', 'barbecue', 'flower tub'], { x: -lean * width * 0.24, z: -depth * 0.2, width: width * 0.34, depth: depth * 0.26 }, 5, 4.4, { keep: 0.65 });
        plan.row(['hedge'], [-width * 0.4, depth * 0.45], [width * 0.4, depth * 0.45], 6, { keep: 0.7 });
      },
    },
  ],
  finish(plan) {
    const more = Math.min(1, plan.step.course / 60);
    const sweeps = plan.step.course > 3;
    if (plan.count('hose sprinkler') > 0) {
      plan.mechanics.push({
        type: 'sprinkler', kinds: ['hose sprinkler'], reach: Math.round(9 + more * 2), spread: 17, ...(sweeps ? { sweep: 90, turning: 30 } : {}),
        on: 4.5, off: 3.5, stagger: 1.5, speed: 2.3, heaviest: Math.round(9 + more * 3),
      });
    }
    if (plan.count('sprinkler') > 0) plan.mechanics.push({ type: 'sprinkler', kinds: ['sprinkler'], reach: Math.round(6.5 + more), spread: 14, jets: 3, sweep: 360, turning: 36, speed: 2.1, heaviest: Math.round(7 + more * 2) });
  },
  dress(plan) {
    const { width, depth } = plan.step;
    plan.surface = 'lawn';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['hedge'], side, { beyond: 0.55 });
    plan.backdrop(['lavender', 'lavender', 'tulips'], 'south', { beyond: 0.8, apart: 4 });
    for (const x of [-0.4, -0.05, 0.36]) plan.stand('cherry tree', (x + plan.between(-0.06, 0.06)) * width, -depth / 2 - 5.6);
    for (const x of [-0.22, 0.16]) plan.stand('apple tree', (x + plan.between(-0.05, 0.05)) * width, -depth / 2 - 6);
    for (const side of [-1, 1]) plan.stand('cherry tree', side * (width / 2 + 5), side * depth * 0.14);
  },
};
