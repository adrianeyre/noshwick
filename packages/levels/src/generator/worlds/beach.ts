import { flood } from '../lines.ts';
import type { Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['ice cream van', 'sailing boat', 'beach hut', 'pedalo', 'sand dragon', 'beach umbrella', 'lifeguard chair', 'motorboat', 'sandcastle'] as const;
const BOATS = ['sailing boat', 'pedalo', 'motorboat', 'rowing boat', 'kayak'] as const;
/** What the waves take along. */
const FLOTSAM = ['beach ball', 'life ring', 'seashell', 'starfish', 'mooring buoy', 'crab', 'bucket and spade'] as const;

/**
 * Lets the waves in from the north. `shore` and `reach` are shares of the depth of the Level: how much of it is sea, and
 * how far each wave comes. Light things lie where the waves will find them.
 */
function surf(plan: Plan, shore: number, reach: number): { readonly edge: number; readonly top: number } {
  const { width, depth, course } = plan.step;
  const [sea, far] = [Math.max(6.5, Math.round(depth * shore * 2) / 2), Math.round(depth * reach * 2) / 2];
  // Each wave has to be back before the next is announced.
  const least = (far - sea) * (1 / 5 + 1 / 3) + 3.2;
  flood(plan, { x: 0, z: -depth / 2 + sea / 2, width, depth: sea });
  plan.mechanics.push({
    type: 'waves', shore: sea, reach: far, first: plan.whole(6, 8), every: Math.max(12, Math.ceil(least + 1.5)),
    speed: Math.round((2.4 + Math.min(1, course / 60)) * 10) / 10, heaviest: Math.round(22 + Math.min(66, course * 1.1)),
  });
  const [edge, top] = [-depth / 2 + sea, -depth / 2 + far];
  const flotsam = plan.shuffle(FLOTSAM);
  plan.want(flotsam[0]!);
  // Boats ride at anchor, and what floats lies between them.
  plan.row(plan.shuffle(plan.upTo(BOATS)), [-width * 0.4, -depth / 2 + sea * 0.5], [width * 0.4, -depth / 2 + sea * 0.5], Math.max(9, width * 0.17), { turn: plan.pick([80, 100, -90]), free: true, keep: 0.75 });
  plan.row(plan.shuffle(['mooring buoy', 'life ring', 'beach ball', 'kayak']).slice(0, 3), [-width * 0.44, edge - 1.4], [width * 0.44, edge - 1.4], 4.2, { turn: 90, free: true, keep: 0.7 });
  plan.row(flotsam.slice(0, 3), [-width * 0.43, edge + 1.2], [width * 0.43, edge + 1.2], 3.1, { keep: 0.8 });
  return { edge, top };
}

/** Deckchairs round a sunshade, with what a family brings. */
function family(plan: Plan, x: number, z: number): void {
  const shade = plan.large(['beach umbrella', 'windbreak']);
  if (!plan.put(shade, x, z, { gap: 0.4 })) return;
  plan.ring(plan.shuffle(['deckchair', 'picnic basket', 'trainers', 'ice cream tub', 'rucksack']).slice(0, 3), x, z, plan.between(2.9, 3.5), 6, { face: 'in', start: plan.whole(0, 59) });
}

export const BEACH: Recipe = {
  world: 'beach',
  landmark: 'headland lighthouse',
  ease: 0,
  extras: { 4: ['sorting'], 7: ['bomb'], 9: ['weight'] },
  later: [[], ['sorting'], ['bomb'], ['weight'], ['sorting', 'weight'], ['wall']],
  look: 'fence',
  heavy: ['anchor', 'mooring buoy', 'picnic basket'],
  treasure: ['pedalo', 'motorboat', 'sandcastle', 'hot dog cart', 'surfboards', 'deckchair'],
  fillers: [
    'ice cream tub', 'life ring', 'seashell', 'trainers', 'starfish', 'gull', 'litter bin', 'crab', 'rucksack', 'bucket and spade', 'beach ball', 'picnic basket', 'mooring buoy', 'kayak', 'bicycle', 'scooter', 'bench', 'windbreak', 'deckchair', 'anchor', 'surfboards',
    'rowing boat', 'phone box', 'sandcastle', 'hot dog cart', 'motorboat', 'lifeguard chair', 'beach umbrella', 'sand dragon', 'pedalo', 'beach hut', 'sailing boat', 'ice cream van',
  ],
  patterns: [
    {
      name: 'sunbathers',
      about: 'Families sit under their sunshades in rows, and the waves reach the first row only. What they wash away from it comes back a little further along, so the hole works its way down the water.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        surf(plan, 0.18, plan.between(0.42, 0.5));
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.36, -depth * 0.2);
        walls();
        plan.want(...plan.shuffle(['beach umbrella', 'deckchair', 'windbreak']));
        const columns = Math.max(3, Math.floor(width / 11));
        for (const [row, z] of [-0.12, 0.13, 0.36].entries()) for (let column = 0; column < columns; column += 1) family(plan, ((column + 0.5 + (row % 2) * 0.25) / columns - 0.55) * width * 0.9, z * depth);
        plan.row(plan.upTo(['lifeguard chair', 'litter bin', 'gull']), [-width * 0.4, -depth * 0.24], [width * 0.4, -depth * 0.24], 5);
      },
    },
    {
      name: 'sandcastle contest',
      about: 'Castles stand in the middle of the beach, just out of reach of the water, and buckets lie all round them. The food is down by the waves, and each one that comes in moves it nearer to the castles.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        surf(plan, 0.17, plan.between(0.36, 0.42));
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.32, depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['sandcastle', 'sand dragon', 'bucket and spade']));
        const castles = plan.upTo(['sand dragon', 'sandcastle']);
        const contest = { x: 0, z: depth * 0.12, width: width * 0.66, depth: depth * 0.32 };
        plan.grid(castles.length > 0 ? castles : ['bucket and spade'], contest, Math.max(6.6, width * 0.13), Math.max(6, depth * 0.15), { keep: 0.9 });
        plan.grid(['bucket and spade', 'seashell', 'beach ball'], { ...contest, x: Math.max(3.3, width * 0.065) }, Math.max(3.4, width * 0.07), 3, { keep: 0.45 });
        for (const side of [-1, 1]) plan.row(plan.upTo(['hot dog cart', 'deckchair', 'bench']), [side * width * 0.44, -depth * 0.1], [side * width * 0.44, depth * 0.4], 4);
        plan.row(['windbreak', 'trainers', 'ice cream tub'], [-width * 0.38, depth * 0.41], [width * 0.38, depth * 0.41], 4);
      },
    },
    {
      name: 'boats on the shore',
      about: 'Boats of every size are drawn up along the water. The waves lift the light ones and leave the heavy ones, so the hole takes the kayaks as they move and comes back for the rest.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const { edge, top } = surf(plan, 0.2, plan.between(0.5, 0.56));
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.16, depth * 0.36);
        walls();
        const boats = plan.upTo(BOATS);
        plan.want(...plan.shuffle(boats), 'anchor');
        plan.row(plan.shuffle(boats), [-width * 0.42, edge + 5], [width * 0.42, edge + 5], Math.max(5.6, width * 0.1), { turn: plan.whole(-20, 20) });
        plan.row(plan.shuffle(boats), [-width * 0.36, top + 2.4], [width * 0.36, top + 2.4], Math.max(6.4, width * 0.13), { turn: 90 });
        plan.row(['mooring buoy', 'life ring', 'anchor'], [-width * 0.42, top - 1], [width * 0.42, top - 1], 3.4);
        plan.grid(plan.shuffle(plan.upTo(['surfboards', 'deckchair', 'lifeguard chair', 'picnic basket'])).slice(0, 3), { x: 0, z: depth * 0.32, width: width * 0.8, depth: depth * 0.18 }, 5, 4, { keep: 0.65 });
      },
    },
    {
      name: 'promenade',
      about: 'A paved promenade runs along the south with vans, huts and benches on it, far from the water. The waves are for growing and the promenade is for finishing, and the sand between them is nearly bare.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        surf(plan, 0.19, plan.between(0.44, 0.52));
        const walk = depth * 0.33;
        plan.area('paving', { x: 0, z: depth * 0.36, width, depth: depth * 0.28 });
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.38, depth * 0.1);
        walls();
        plan.want(...plan.shuffle(['ice cream van', 'beach hut', 'hot dog cart', 'phone box']));
        plan.row(plan.shuffle(plan.upTo(['ice cream van', 'beach hut', 'phone box', 'hot dog cart', 'bench'])), [-width * 0.42, depth * 0.42], [width * 0.42, depth * 0.42], 5.4);
        plan.row(plan.shuffle(['bicycle', 'scooter', 'litter bin', 'bench']), [-width * 0.42, walk], [width * 0.42, walk], 3.6);
        plan.row(['gull', 'ice cream tub', 'trainers'], [-width * 0.42, depth * 0.24], [width * 0.42, depth * 0.24], 2.7);
        for (const x of [-0.3, -0.1, 0.1, 0.3]) family(plan, x * width, depth * plan.between(0, 0.1));
      },
    },
    {
      name: 'picnic rings',
      about: 'Large picnics are laid out in rings, each round something worth having. The waves break into the nearest ring and carry it off piece by piece, so the hole starts there or loses it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        surf(plan, 0.18, plan.between(0.46, 0.54));
        plan.showpiece('headland lighthouse', LARGE, 0, depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['picnic basket', 'beach umbrella', 'hot dog cart', 'sandcastle']));
        const lean = plan.pick([-1, 1]);
        const middles = plan.shuffle(plan.upTo(['beach umbrella', 'sandcastle', 'hot dog cart', 'sand dragon', 'lifeguard chair']));
        for (const [index, [x, z]] of ([[-0.3, -0.1], [0.04, -0.17], [0.32, 0.02], [-0.33, 0.26], [0.3, 0.32]] as const).entries()) {
          plan.put(middles[index % middles.length]!, lean * x * width, z * depth, { gap: 0.5 });
          const things = plan.shuffle(['picnic basket', 'ice cream tub', 'rucksack', 'trainers', 'beach ball', 'deckchair']);
          plan.ring(things.slice(0, 2), lean * x * width, z * depth, 3.6, 8, { face: 'in' });
          plan.ring(things.slice(2, 4), lean * x * width, z * depth, Math.max(5.4, width * 0.1), 9, { face: 'in', start: 20 });
        }
      },
    },
    {
      name: 'surf school',
      from: 11,
      about: 'Boards stand in rows where the waves run furthest up the beach. Every wave shuffles the whole school, and in the quiet between two of them the hole has a clear view of what moved where.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const { edge, top } = surf(plan, 0.17, plan.between(0.56, 0.62));
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.28, depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['surfboards', 'kayak', 'lifeguard chair', 'life ring']));
        const rows = 3;
        for (let row = 0; row < rows; row += 1) {
          const z = edge + 4 + ((top - edge - 5) * row) / (rows - 1);
          plan.row(row % 2 === 0 ? ['surfboards', 'trainers', 'surfboards'] : ['kayak', 'life ring', 'beach ball'], [-width * 0.38, z], [width * 0.38, z], 4.6, { keep: 0.9 });
        }
        for (const side of [-1, 1]) {
          plan.put(plan.large(['lifeguard chair', 'deckchair']), side * width * 0.44, 0);
          plan.row(plan.upTo(['beach hut', 'bench', 'windbreak']), [side * width * 0.1, depth * 0.4], [side * width * 0.42, depth * 0.4], 5.4);
        }
        plan.row(plan.shuffle(['rucksack', 'litter bin', 'picnic basket', 'scooter']), [-width * 0.42, depth * 0.27], [width * 0.42, depth * 0.27], 3);
      },
    },
    {
      name: 'boardwalks',
      from: 31,
      about: 'Two boardwalks run from the promenade down to the sea and divide the sand in three. Each part has things of its own, and all of it drifts sideways into the next when a wave runs back.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const { edge } = surf(plan, 0.2, plan.between(0.48, 0.54));
        const lines = [-0.17, 0.17].map((x) => x * width);
        for (const x of lines) plan.path('planks', 3.2, [[x, depth * 0.55], [x, edge + 1.5]]);
        plan.path('planks', 3.2, [[-width * 0.5, depth * 0.38], [width * 0.5, depth * 0.38]]);
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.35, -depth * 0.12);
        walls();
        plan.want(...plan.shuffle(['deckchair', 'bench', 'pedalo', 'beach hut']));
        for (const x of lines) plan.row(['bench', 'litter bin', 'gull', 'bicycle'], [x, edge + 3], [x, depth * 0.44], 3.6);
        const parts = plan.shuffle([['deckchair', 'beach umbrella'], ['sandcastle', 'bucket and spade'], ['pedalo', 'rowing boat']]);
        for (const [index, x] of [-0.34, 0, 0.34].entries()) plan.grid(plan.upTo(parts[index]!), { x: x * width, z: depth * 0.1, width: width * 0.2, depth: depth * 0.36 }, 5.2, 5, { keep: 0.85 });
        plan.row(plan.upTo(['beach hut', 'phone box', 'hot dog cart']), [-width * 0.42, depth * 0.45], [width * 0.42, depth * 0.45], 7);
      },
    },
    {
      name: 'rows of huts',
      from: 51,
      about: 'Beach huts stand in streets above the tide, with bicycles and boards between them. The hole grows by the water and then goes up into the streets, where nothing moves any more.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        surf(plan, 0.17, plan.between(0.36, 0.42));
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.4, -depth * 0.12);
        walls();
        plan.want(...plan.shuffle(['beach hut', 'surfboards', 'windbreak', 'bicycle']));
        const hut = plan.large(['beach hut', 'lifeguard chair', 'windbreak']);
        const shift = plan.pick([0, 0.05]);
        for (const [row, z] of [0.03, 0.22, 0.41].entries()) {
          plan.row([hut, 'surfboards', hut, 'windbreak'], [(-0.4 + shift * row) * width, z * depth], [(0.36 + shift * row) * width, z * depth], Math.max(5, width * 0.09));
          plan.row(plan.shuffle(['bicycle', 'rucksack', 'trainers', 'scooter', 'ice cream tub']).slice(0, 3), [-width * 0.42, (z - 0.09) * depth], [width * 0.42, (z - 0.09) * depth], 3);
        }
      },
    },
    {
      name: 'high tide',
      from: 71,
      about: 'The sea is deep and its waves run most of the way up the beach. Hardly anything stays where it was, and the large boats that the water can\'t lift are the only landmarks to steer by.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const { edge } = surf(plan, 0.23, plan.between(0.68, 0.74));
        plan.showpiece('headland lighthouse', LARGE, plan.pick([-1, 1]) * width * 0.2, depth * 0.4);
        walls();
        plan.want(...plan.shuffle(['sailing boat', 'pedalo', 'motorboat', 'mooring buoy']));
        const large = plan.upTo(['sailing boat', 'pedalo', 'motorboat']);
        for (const [index, x] of [-0.4, -0.2, 0.2, 0.4].entries()) {
          plan.put(large[index % large.length]!, x * width, plan.between(-0.12, 0.14) * depth, { turn: plan.whole(-50, 50), gap: 0.6 });
          plan.heap(plan.shuffle(FLOTSAM).slice(0, 2), x * width, 0, Math.min(width, depth) * 0.13, 7);
        }
        plan.row(['mooring buoy', 'life ring'], [-width * 0.4, edge - 2], [width * 0.4, edge - 3], 4.4, { free: true });
        for (const side of [-1, 1]) family(plan, side * width * 0.36, depth * 0.36);
        plan.row(plan.upTo(['deckchair', 'crab', 'rowing boat', 'windbreak']), [-width * 0.42, depth * 0.27], [width * 0.42, depth * 0.27], 4.4);
      },
    },
  ],
  dress(plan) {
    plan.surface = 'sand';
    plan.backdrop(['pier'], 'north', { beyond: 2.1 });
  },
};
