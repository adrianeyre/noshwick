import { flood } from '../lines.ts';
import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

const LARGE = ['temple gate', 'sphinx', 'pharaoh statue', 'mudbrick house', 'obelisk', 'date palm', 'reed boat', 'papyrus plant'] as const;
/** What opens the chambers. Each lies in the Level once, so nothing else may use them. */
const KEYS = ['ankh', 'scarab', 'papyrus scroll', 'cat statue'] as const;

type Place = readonly [sideX: -1 | 0 | 1, sideZ: -1 | 1];

/** Puts a key somewhere in an area, far enough from its walls. */
function leaveKey(plan: Plan, key: string, { x, z, width, depth }: Area, isFar = false): void {
  plan.special.add(key);
  for (let attempt = 0; attempt < 120 && plan.count(key) === 0; attempt += 1) {
    const [atX, atZ] = [x + plan.between(-0.5, 0.5) * width, z + plan.between(-0.5, 0.5) * depth];
    if (isFar && (atX * atX + atZ * atZ < 60 || plan.yards.some((yard) => Math.abs(atX - yard.x) < yard.width / 2 + plan.gap / 2 && Math.abs(atZ - yard.z) < yard.depth / 2 + plan.gap / 2))) continue;
    plan.put(key, atX, atZ, { gap: 0.8, turn: plan.whole(-30, 30) });
  }
}

/**
 * Builds sealed chambers against the edges of the Level, on a floor of stone. The key of the first lies in the open, and
 * that of each other one in the chamber before it. The first is furthest from what the Level is about, which the last holds.
 */
function seal(plan: Plan, places: readonly Place[], shareX = 0.27, shareZ = 0.28): Area {
  const { width, depth } = plan.step;
  const { gap } = plan;
  const across = Math.max(gap + 2.4, width * shareX);
  const along = Math.max(gap + 1, depth * shareZ);
  const chambers = places.map(([sideX, sideZ]): Area => ({ x: (sideX * (width - across)) / 2, z: (sideZ * (depth - along)) / 2, width: across, depth: along }));
  for (const [index, area] of chambers.entries()) {
    const [sideX, sideZ] = places[index]!;
    const front = area.z - (sideZ * along) / 2;
    const post = (across - gap) / 2;
    plan.area('flagstones', area);
    for (const side of [-1, 1]) plan.wall(area.x + (side * (gap + post)) / 2, front, post, 0, 'stone');
    plan.wall(area.x, front, gap, 0, 'stone', KEYS[index]!);
    for (const side of [-1, 1]) if (side !== sideX) plan.wall(area.x + (side * across) / 2, area.z, along, 90, 'stone');
    plan.yards.push(area);
  }
  leaveKey(plan, KEYS[0], { x: 0, z: 0, width: width * 0.8, depth: depth * 0.8 }, true);
  for (const [index, { x, z }] of chambers.slice(0, -1).entries()) leaveKey(plan, KEYS[index + 1]!, { x, z, width: across - gap + 0.8, depth: along * 0.3 });
  return chambers.at(-1)!;
}

/** Puts what the Level is about in its last chamber, as a Target, so that every seal on the way to it has to be opened. */
function enshrine(plan: Plan, x: number, z: number): void {
  plan.showpiece('pyramid', LARGE, x, z);
  if (plan.centrepiece !== null) plan.want(plan.centrepiece);
}

/** As many of some places as a Course has chambers: fewer while the World is new, and again in the first two of each block. */
function some(plan: Plan, places: readonly Place[], most = places.length): readonly Place[] {
  const { course, tiers } = plan.step;
  const count = Math.min(most, tiers < 4 || course % 10 === 1 || course % 10 === 2 ? Math.min(2, most) : most);
  return places.slice(places.length - count);
}

export const ANCIENT_EGYPT: Recipe = {
  world: 'ancient egypt',
  landmark: 'pyramid',
  ease: 0,
  extras: { 6: ['sorting'], 9: ['weight'] },
  later: [[], ['weight'], ['sorting'], ['weight', 'sorting'], ['bomb']],
  look: 'stone',
  heavy: ['stone block', 'sack stack', 'bricks'],
  treasure: ['chariot', 'papyrus plant', 'fishing nets', 'stone block', 'sack stack', 'senet board', 'clay jar'],
  fillers: [
    'bread loaf', 'watermelon', 'duck', 'clay jar', 'fish crate', 'rope coil', 'date basket', 'bricks', 'planks', 'senet board', 'stone block', 'sack stack', 'papyrus plant', 'fishing nets', 'cow', 'donkey', 'chariot', 'stone sledge', 'reed boat', 'scaffold tower',
    'obelisk', 'date palm', 'mudbrick house', 'pharaoh statue', 'sphinx', 'temple gate',
  ],
  patterns: [
    {
      name: 'two storehouses',
      about: 'Two sealed storehouses stand in the northern corners, and the key of one is shut in the other. The hole finds the first key in the sand, and the rest follows from it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1] as const);
        const { x, z } = seal(plan, [[-side as -1 | 1, -1], [side, -1]]);
        plan.path('flagstones', 4, [[-width * 0.36, -depth * 0.12], [0, 0], [width * 0.36, -depth * 0.12]]);
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['chariot', 'pharaoh statue', 'donkey']));
        plan.row(plan.upTo(['obelisk', 'papyrus plant', 'clay jar']), [0, -depth * 0.42], [0, -depth * 0.14], 4.4);
        for (const end of [-1, 1]) plan.row(['date basket', 'clay jar', 'watermelon'], [end * width * 0.14, depth * 0.08], [end * width * 0.42, depth * 0.08], 2.7);
        plan.grid(plan.shuffle(plan.upTo(['mudbrick house', 'date palm', 'donkey', 'chariot', 'sack stack'])).slice(0, 3), { x: 0, z: depth * 0.3, width: width * 0.8, depth: depth * 0.26 }, 6.6, 5.6, { keep: 0.75 });
      },
    },
    {
      name: 'temple court',
      about: 'A single great court lies straight ahead, and its gate is the first thing that the player sees. The key is somewhere on the wide sand behind, among things that are worth having too.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const { x, z } = seal(plan, [[0, -1]], 0.42, 0.34);
        plan.path('flagstones', 5, [[0, depth * 0.5], [0, -depth * 0.16]]);
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['sphinx', 'obelisk', 'temple gate', 'papyrus plant']));
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['sphinx', 'obelisk', 'papyrus plant', 'clay jar']).slice(0, 2), [side * 5.4, depth * 0.02], [side * 5.4, depth * 0.42], 6);
          plan.row(plan.shuffle(plan.upTo(['date palm', 'mudbrick house', 'cow', 'donkey'])), [side * width * 0.38, -depth * 0.36], [side * width * 0.38, depth * 0.38], 5.6);
          plan.row(plan.shuffle(['bread loaf', 'date basket', 'fish crate', 'duck']), [side * width * 0.24, -depth * 0.02], [side * width * 0.24, depth * 0.42], 2.6);
        }
      },
    },
    {
      name: 'village street',
      about: 'Houses line a street from west to east, and a storehouse is sealed at each end of the village. The street is the quick way between them, and the yards behind the houses hold the food.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [side, up] = [plan.pick([-1, 1] as const), plan.pick([-1, 1] as const)];
        const { x, z } = seal(plan, [[-side as -1 | 1, -up as -1 | 1], [side, up]], 0.25, 0.27);
        plan.path('earth', 5, [[-width * 0.55, 0], [width * 0.55, 0]]);
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['mudbrick house', 'cow', 'donkey', 'senet board']));
        const homes = plan.upTo(['mudbrick house', 'papyrus plant', 'sack stack']);
        for (const edge of [-1, 1]) plan.row(homes.length > 2 ? [homes[0]!, homes[0]!, homes[2]!] : homes, [-width * 0.42, edge * depth * 0.13], [width * 0.42, edge * depth * 0.13], Math.max(5.2, width * 0.1));
        plan.row(plan.shuffle(['bread loaf', 'senet board', 'clay jar', 'date basket']), [-width * 0.44, 1.6], [width * 0.44, 1.6], 3);
        plan.grid(plan.upTo(['cow', 'donkey', 'duck']), { x: side * width * 0.2, z: -up * depth * 0.32, width: width * 0.44, depth: depth * 0.18 }, 4.4, 4, { keep: 0.7 });
        plan.grid(['fish crate', 'rope coil', 'watermelon'], { x: -side * width * 0.2, z: up * depth * 0.32, width: width * 0.4, depth: depth * 0.2 }, 3.6, 3.2, { keep: 0.6 });
      },
    },
    {
      name: 'bank of the Nile',
      about: 'The river runs along the north with its boats and papyrus, and the sealed chambers stand on the dry side. The hole grows on the bank, and turns its back to the water once it has the key.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1] as const);
        const { x, z } = seal(plan, [[-side as -1 | 1, 1], [side, 1]], 0.3, 0.28);
        flood(plan, { x: 0, z: -depth * 0.37, width, depth: depth * 0.24 });
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['reed boat', 'papyrus plant', 'fishing nets', 'cow']));
        plan.row(plan.upTo(['reed boat', 'duck', 'papyrus plant']), [-width * 0.38, -depth * 0.36], [width * 0.38, -depth * 0.36], 6, { turn: 90, free: true });
        plan.row(['duck', 'fish crate'], [-width * 0.42, -depth * 0.45], [width * 0.42, -depth * 0.45], 4.4, { free: true, keep: 0.8 });
        plan.row(plan.upTo(['papyrus plant', 'fishing nets', 'duck', 'rope coil']), [-width * 0.42, -depth * 0.2], [width * 0.42, -depth * 0.2], 3.6);
        plan.row(plan.upTo(['cow', 'donkey', 'date palm', 'clay jar']), [-width * 0.42, -depth * 0.06], [width * 0.42, -depth * 0.06], 5);
        plan.row(['date basket', 'fish crate', 'clay jar'], [0, depth * 0.12], [0, depth * 0.42], 2.6);
      },
    },
    {
      name: 'avenue of sphinxes',
      about: 'Two lines of statues lead from one sealed chamber to the other, with the start halfway between them. Whatever the hole does first, the long walk back along the avenue comes next.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lean = plan.pick([-1, 1] as const);
        const { x, z } = seal(plan, [[lean, 1], [-lean as -1 | 1, -1]], 0.28, 0.26);
        plan.path('flagstones', 5, [[-lean * width * 0.42, -depth * 0.1], [lean * width * 0.42, depth * 0.1]]);
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['sphinx', 'pharaoh statue', 'obelisk', 'stone block']));
        const statues = plan.upTo(['sphinx', 'obelisk', 'pharaoh statue', 'papyrus plant', 'stone block']).slice(0, 3);
        for (const edge of [-1, 1]) plan.row(statues, [-lean * width * 0.4, -depth * 0.1 + edge * 5], [lean * width * 0.4, depth * 0.1 + edge * 5], 7);
        plan.grid(plan.shuffle(['clay jar', 'planks', 'bricks', 'senet board']).slice(0, 3), { x: lean * width * 0.24, z: -depth * 0.32, width: width * 0.4, depth: depth * 0.2 }, 4, 3.4, { keep: 0.7 });
        plan.grid(plan.upTo(['date palm', 'donkey', 'date basket']), { x: -lean * width * 0.24, z: depth * 0.32, width: width * 0.4, depth: depth * 0.2 }, 5, 4.6, { keep: 0.7 });
      },
    },
    {
      name: 'three seals',
      from: 11,
      about: 'Two chambers hold one another\'s keys, and three where there is room, so they have to be opened in their order. The symbols above the gates say which is next, and each is on another side of the Level.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1] as const);
        const { x, z } = seal(plan, some(plan, [[side, 1], [-side as -1 | 1, 1], [0, -1]]), 0.27, 0.26);
        plan.path('flagstones', 4, [[-width * 0.34, depth * 0.16], [0, -depth * 0.14], [width * 0.34, depth * 0.16]], { corner: 6 });
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['pharaoh statue', 'chariot', 'scaffold tower']));
        for (const edge of [-1, 1]) {
          plan.row(plan.shuffle(plan.upTo(['date palm', 'mudbrick house', 'stone sledge', 'cow'])), [edge * width * 0.4, -depth * 0.38], [edge * width * 0.4, depth * 0.1], 5.4);
          plan.row(['clay jar', 'bread loaf', 'rope coil'], [edge * width * 0.24, -depth * 0.3], [edge * width * 0.24, depth * 0.12], 2.6);
        }
        plan.row(plan.upTo(['chariot', 'sack stack', 'fish crate']), [0, depth * 0.1], [0, depth * 0.42], 4);
      },
    },
    {
      name: 'palm oasis',
      from: 31,
      about: 'Palms and papyrus grow round a pool, and the chambers stand far out in opposite corners of the desert. The oasis has nearly all the food, so the hole grows there before it sets out.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const [side, up] = [plan.pick([-1, 1] as const), plan.pick([-1, 1] as const)];
        const { x, z } = seal(plan, [[side, -up as -1 | 1], [-side as -1 | 1, up]], 0.25, 0.27);
        const pool = { x: side * width * 0.2, z: up * depth * 0.2 };
        plan.area('grass', { ...pool, width: width * 0.4, depth: depth * 0.42 });
        flood(plan, { ...pool, width: width * 0.2, depth: depth * 0.16 });
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['date palm', 'papyrus plant', 'reed boat', 'duck']));
        plan.put('reed boat', pool.x, pool.z, { turn: 90, free: true });
        plan.row('duck', [pool.x - width * 0.08, pool.z + depth * 0.05], [pool.x + width * 0.08, pool.z + depth * 0.05], 2.4, { free: true });
        const radius = Math.max(width * 0.1, depth * 0.08) + 2;
        plan.ring(['papyrus plant', 'duck'], pool.x, pool.z, radius, 9, { start: plan.whole(0, 39) });
        plan.ring(plan.upTo(['date palm', 'date basket', 'cow']), pool.x, pool.z, radius * 1.5, 12, { start: plan.whole(0, 29) });
        plan.grid(plan.upTo(['stone block', 'obelisk', 'watermelon', 'sack stack']), { x: -side * width * 0.24, z: -up * depth * 0.28, width: width * 0.4, depth: depth * 0.26 }, 5.4, 4.8, { keep: 0.65 });
      },
    },
    {
      name: 'building yard',
      from: 51,
      about: 'A temple is being built, and its blocks, sledges and scaffolds stand about in rows. One chamber is sealed already in the middle of the south, so every way from side to side goes round it.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1] as const);
        const { x, z } = seal(plan, some(plan, [[side, -1], [0, 1]]), 0.3, 0.27);
        plan.area('gravel', { x: -side * width * 0.2, z: -depth * 0.26, width: width * 0.5, depth: depth * 0.38 });
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['scaffold tower', 'stone sledge', 'stone block', 'temple gate']));
        const yard = { x: -side * width * 0.2, z: -depth * 0.26, width: width * 0.44, depth: depth * 0.3 };
        plan.grid(plan.upTo(['stone block', 'scaffold tower', 'stone sledge']), yard, 5.4, 5, { keep: 0.8 });
        plan.grid(['bricks', 'planks', 'rope coil'], { ...yard, x: yard.x + 2.7 }, 5.4, 2.6, { keep: 0.5 });
        for (const edge of [-1, 1]) plan.row(plan.shuffle(plan.upTo(['temple gate', 'donkey', 'sack stack', 'obelisk'])), [edge * width * 0.24, depth * 0.36], [edge * width * 0.42, depth * 0.36], 5.6);
        plan.row(['clay jar', 'bread loaf', 'bricks'], [-width * 0.42, depth * 0.1], [width * 0.42, depth * 0.1], 2.9);
      },
    },
    {
      name: 'four corners',
      from: 71,
      about: 'The chambers stand in the corners, up to one in each, and every one holds the key of the next. The hole goes round the whole Level or straight across it, and only the last chamber has what it came for.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1] as const);
        const other = -side as -1 | 1;
        const { x, z } = seal(plan, some(plan, plan.pick<readonly Place[]>([[[side, 1], [other, 1], [side, -1], [other, -1]], [[other, 1], [side, -1], [side, 1], [other, -1]]]), plan.step.isFinale ? 3 : 4), 0.22, 0.25);
        plan.path('flagstones', 4, [[-width * 0.5, 0], [width * 0.5, 0]]);
        plan.path('flagstones', 4, [[0, -depth * 0.5], [0, depth * 0.5]]);
        enshrine(plan, x, z);
        walls();
        plan.want(...plan.shuffle(['temple gate', 'chariot', 'obelisk', 'cow']));
        for (const edge of [-1, 1]) {
          plan.row(plan.upTo(['obelisk', 'clay jar', 'sphinx', 'date basket']), [edge * width * 0.1, edge * 2.6], [edge * width * 0.44, edge * 2.6], 4);
          plan.row(plan.upTo(['date palm', 'watermelon', 'chariot', 'fish crate']), [edge * 2.8, -edge * depth * 0.1], [edge * 2.8, -edge * depth * 0.43], 3.8);
          plan.row(['senet board', 'duck', 'planks'], [-edge * width * 0.14, edge * depth * 0.2], [-edge * width * 0.14, edge * depth * 0.42], 3);
        }
      },
    },
  ],
  dress(plan) {
    plan.surface = 'sand';
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['temple wall'], side, { beyond: 0.9 });
  },
};
