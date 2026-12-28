import type { Area, Plan } from '../plan.ts';
import type { Recipe } from '../recipe.ts';

/** What the ghosts like to move, those that a player learns first at the front. */
const HAUNTED = ['kitchen chair', 'rocking chair', 'armchair', 'bench', 'chest of drawers', 'grandfather clock', 'scarecrow'] as const;
const INDOORS = ['dresser', 'four poster bed', 'dining table', 'bookcase', 'pipe organ', 'floor mirror', 'armchair', 'chest of drawers', 'grandfather clock'] as const;
const OUTDOORS = ['belfry', 'carriage', 'iron gate', 'crooked tree', 'hedge', 'scarecrow', 'bench'] as const;
const SMALL = ['spellbook', 'candelabra', 'table lamp', 'books', 'teapot', 'black cat', 'owl', 'spider', 'bat'] as const;

/** What a house has no room for, and what the garden does without. */
const GARDEN_ONLY = ['belfry', 'carriage', 'iron gate', 'crooked tree', 'hedge', 'scarecrow', 'toadstool', 'pumpkin', 'bench'] as const;
const HOUSE_ONLY = ['dresser', 'four poster bed', 'bookcase', 'pipe organ', 'floor mirror', 'chest of drawers', 'bedside table', 'rolled rug', 'suit of armour', 'portrait'] as const;

/** Lays the floor. In a Finale the ghosts have carried the house's things out in front of the mansion, so it has some of everything on the lawn. */
function floor(plan: Plan, isHouse: boolean): void {
  plan.surface = isHouse && !plan.step.isFinale ? 'floorboards' : 'lawn';
  if (!plan.step.isFinale) for (const kind of isHouse ? GARDEN_ONLY : HOUSE_ONLY) plan.special.add(kind);
}

/** A room on a rug: one large piece, seats round it and small things between them. */
function room(plan: Plan, { x, z, width, depth }: Area, large: string, seat: string): void {
  plan.area('rug', { x, z, width, depth });
  plan.put(large, x, z, { gap: 0.6 });
  // The ghosts need room to move the seats.
  plan.ring(seat, x, z, Math.max(4.2, Math.min(width, depth) * 0.36), 5, { face: 'in', start: plan.whole(0, 71), gap: 0.7 });
  const small = plan.shuffle(SMALL).slice(0, 2);
  for (const side of [-1, 1]) plan.row(small, [x - width * 0.42, z + side * depth * 0.42], [x + width * 0.42, z + side * depth * 0.42], 3);
}

export const HAUNTED_HOUSE: Recipe = {
  world: 'haunted house',
  landmark: 'haunted mansion',
  ease: 0,
  extras: { 4: ['sorting'], 7: ['bomb'], 9: ['weight'] },
  later: [[], ['sorting'], ['bomb'], ['weight'], ['sorting', 'weight'], ['wall']],
  look: 'stone',
  heavy: ['cauldron', 'grandfather clock'],
  treasure: ['armchair', 'grandfather clock', 'kitchen chair', 'cauldron', 'candelabra'],
  topples: ['pipe organ'],
  fillers: [
    'spellbook', 'candelabra', 'bat', 'owl', 'table lamp', 'black cat', 'books', 'pumpkin lantern', 'toadstool', 'pumpkin', 'spider', 'teapot', 'scarecrow', 'suit of armour', 'portrait', 'cauldron', 'bench', 'rolled rug', 'bedside table', 'rocking chair', 'kitchen chair', 'grandfather clock',
    'hedge', 'chest of drawers', 'armchair', 'floor mirror', 'pipe organ', 'crooked tree', 'iron gate', 'bookcase', 'dining table', 'carriage', 'four poster bed', 'dresser', 'belfry',
  ],
  patterns: [
    {
      name: 'the great hall',
      about: 'A long carpet runs down the hall with tables on both sides, and the ghosts can\'t leave the chairs alone. The tables stay where they are, so the hole learns the hall by them.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        floor(plan, true);
        const isAcross = plan.chance(0.5);
        plan.area('rug', isAcross ? { x: 0, z: 0, width: width * 0.86, depth: 7 } : { x: 0, z: 0, width: 8, depth: depth * 0.86 });
        plan.showpiece('haunted mansion', INDOORS, isAcross ? plan.pick([-1, 1]) * width * 0.36 : 0, isAcross ? 0 : -depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['dining table', 'kitchen chair', 'suit of armour']));
        const table = plan.large(['dining table', 'chest of drawers', 'bedside table']);
        for (const side of [-1, 1]) {
          const [away, chairs] = [isAcross ? depth * 0.2 : width * 0.22, isAcross ? depth * 0.3 : width * 0.32];
          if (isAcross) {
            plan.row(table, [-width * 0.36, side * away], [width * 0.36, side * away], 8);
            plan.row('kitchen chair', [-width * 0.38, side * chairs], [width * 0.38, side * chairs], 5);
            plan.row(['suit of armour', 'candelabra', 'portrait'], [-width * 0.42, side * depth * 0.42], [width * 0.42, side * depth * 0.42], 3.6);
          } else {
            plan.row(table, [side * away, -depth * 0.32], [side * away, depth * 0.36], 6.4);
            plan.row('kitchen chair', [side * chairs, -depth * 0.36], [side * chairs, depth * 0.38], 5, { turn: -side * 90 });
            plan.row(['suit of armour', 'candelabra', 'portrait'], [side * width * 0.43, -depth * 0.4], [side * width * 0.43, depth * 0.42], 3.6, { turn: -side * 90 });
          }
        }
      },
    },
    {
      name: 'the library',
      about: 'Bookcases stand in rows with aisles between them, and the armchairs wander from aisle to aisle. The hole looks along each one before it goes in, because what it saw may have moved on.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        floor(plan, true);
        const lean = plan.pick([-1, 1]);
        plan.showpiece('haunted mansion', INDOORS, lean * width * 0.34, -depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['bookcase', 'armchair', 'books', 'floor mirror']));
        const shelf = plan.large(['bookcase', 'chest of drawers', 'bedside table']);
        for (const [index, z] of [-0.24, 0.1, 0.32].entries()) {
          plan.area('rug', { x: 0, z: (z - 0.08) * depth, width: width * 0.84, depth: 3.4 });
          plan.row(shelf, [-width * 0.38 + (index % 2) * 3, z * depth], [width * 0.36 + (index % 2) * 3, z * depth], Math.max(6.2, width * 0.12), { keep: 0.9 });
          plan.row(plan.shuffle(['books', 'spellbook', 'table lamp', 'owl', 'candelabra']).slice(0, 3), [-width * 0.42, (z + 0.055) * depth], [width * 0.42, (z + 0.055) * depth], 2.8);
          plan.row(plan.upTo(['armchair', 'rocking chair']), [-width * 0.36, (z - 0.1) * depth], [width * 0.36, (z - 0.1) * depth], 8, { gap: 0.7 });
        }
        for (const side of [-1, 1]) plan.put(plan.large(['floor mirror', 'grandfather clock']), side * width * 0.45, depth * 0.44);
      },
    },
    {
      name: 'four rooms',
      about: 'Four rugs make four rooms, each with a large piece and seats round it. The ghosts are busy in one room at a time, so the hole goes where they aren\'t.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        floor(plan, true);
        plan.showpiece('haunted mansion', INDOORS, plan.pick([-1, 1]) * width * 0.04, -depth * 0.38);
        walls();
        plan.want(...plan.shuffle(['four poster bed', 'dresser', 'pipe organ', 'rocking chair']));
        const pieces = plan.shuffle(plan.upTo(['four poster bed', 'dresser', 'pipe organ', 'bookcase', 'floor mirror', 'chest of drawers', 'armchair']));
        const seats = plan.shuffle(plan.upTo(['rocking chair', 'kitchen chair', 'armchair']));
        for (const [index, [x, z]] of ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).entries()) room(plan, { x: x * width * 0.28, z: z * depth * 0.26, width: width * 0.32, depth: depth * 0.34 }, pieces[index % pieces.length]!, seats[index % seats.length]!);
        for (const side of [-1, 1]) plan.row(['portrait', 'suit of armour'], [side * width * 0.1, 0], [side * width * 0.44, 0], 3.8);
        plan.row(['cauldron', 'grandfather clock'], [0, depth * 0.14], [0, depth * 0.42], 4.4);
      },
    },
    {
      name: 'garden by night',
      about: 'Paths wind between hedges and crooked trees, and the ghosts have taken a liking to the benches. The hedges stay put and hide what is behind them, which is seldom the same twice.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lean = plan.pick([-1, 1]);
        floor(plan, false);
        plan.path('path', 4, [[-width * 0.5, lean * depth * 0.24], [-width * 0.18, lean * depth * 0.1], [width * 0.18, -lean * depth * 0.1], [width * 0.5, -lean * depth * 0.24]], { corner: 7 });
        plan.showpiece('haunted mansion', OUTDOORS, lean * width * 0.24, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['crooked tree', 'bench', 'iron gate', 'hedge']));
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['bench', 'pumpkin lantern', 'bench', 'scarecrow']), [-width * 0.4, side * 4 + lean * depth * 0.2], [width * 0.4, side * 4 - lean * depth * 0.2], 5, { gap: 0.6 });
          plan.row(plan.upTo(['hedge', 'crooked tree', 'hedge', 'toadstool']), [-width * 0.4, side * depth * 0.33], [width * 0.4, side * depth * 0.33], 5.4);
          plan.row(plan.shuffle(['owl', 'bat', 'pumpkin', 'black cat']), [-width * 0.42, side * depth * 0.44], [width * 0.42, side * depth * 0.44], 3);
        }
      },
    },
    {
      name: 'the music room',
      about: 'The chairs are set out in circles for a concert, with the organs outside them. As the ghosts rearrange the seats the circles come apart, and gaps open that let the hole through.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        floor(plan, true);
        const radius = Math.min(width, depth) / 2;
        plan.area('rug', { x: 0, z: 0, width: radius * 1.3, depth: radius * 1.1 });
        plan.showpiece('haunted mansion', INDOORS, plan.pick([-1, 1]) * width * 0.33, -depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['pipe organ', 'armchair', 'grandfather clock']));
        plan.ring('kitchen chair', 0, 0, radius * 0.42, 7, { face: 'in', start: plan.whole(0, 50), gap: 0.6 });
        plan.ring(plan.upTo(['armchair', 'rocking chair']), 0, 0, radius * 0.66, 9, { face: 'in', start: plan.whole(0, 39), gap: 0.6 });
        plan.ring(plan.shuffle(SMALL).slice(0, 2), 0, 0, radius * 0.54, 12);
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['pipe organ', 'grandfather clock', 'chest of drawers']), [side * width * 0.43, -depth * 0.32], [side * width * 0.43, depth * 0.38], 5.6);
          plan.row(['candelabra', 'portrait', 'table lamp'], [-width * 0.36, side * depth * 0.44], [width * 0.36, side * depth * 0.44], 3.4);
        }
      },
    },
    {
      name: 'pumpkin patch',
      from: 11,
      about: 'Pumpkins grow in long rows, and the ghosts move the scarecrows that should guard them. There is plenty to eat from the start, and the large things stand round the edge of the patch.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const side = plan.pick([-1, 1]);
        floor(plan, false);
        plan.showpiece('haunted mansion', OUTDOORS, side * width * 0.36, -depth * 0.35);
        walls();
        plan.want(...plan.shuffle(['scarecrow', 'pumpkin lantern', 'carriage', 'cauldron']));
        const patch = { x: -side * width * 0.12, z: depth * 0.06, width: width * 0.6, depth: depth * 0.6 };
        for (const [row, share] of [-0.4, -0.2, 0, 0.2, 0.4].entries()) {
          const z = patch.z + share * patch.depth;
          plan.area('soil', { x: patch.x, z, width: patch.width, depth: Math.max(2.4, patch.depth * 0.09) });
          plan.row(row % 2 === 0 ? ['pumpkin', 'pumpkin', 'pumpkin lantern'] : ['pumpkin lantern', 'toadstool'], [patch.x - patch.width / 2, z], [patch.x + patch.width / 2, z], 3.4, { keep: 0.75 });
          plan.row('scarecrow', [patch.x - patch.width * 0.4, z + patch.depth * 0.1], [patch.x + patch.width * 0.4, z + patch.depth * 0.1], patch.width * 0.4, { gap: 0.6, keep: 0.8 });
        }
        plan.row(plan.shuffle(plan.upTo(['carriage', 'crooked tree', 'bench', 'cauldron'])), [side * width * 0.4, -depth * 0.12], [side * width * 0.4, depth * 0.42], 5.6);
        plan.row(plan.upTo(['hedge', 'iron gate', 'bench']), [-width * 0.42, -depth * 0.4], [width * 0.16, -depth * 0.4], 5.6);
      },
    },
    {
      name: 'the attic',
      from: 31,
      about: 'Everything that nobody wanted was carried up here and left in heaps. There are no rows and no rooms, and the ghosts pull the heaps apart, so the best way through is a new one each time.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        floor(plan, true);
        plan.showpiece('haunted mansion', INDOORS, plan.pick([-1, 1]) * width * 0.18, plan.pick([-1, 1]) * depth * 0.36);
        walls();
        plan.want(...plan.shuffle(['chest of drawers', 'rolled rug', 'floor mirror', 'bedside table']));
        const pieces = plan.upTo(['chest of drawers', 'floor mirror', 'dresser', 'four poster bed', 'armchair', 'bookcase']);
        for (const [x, z] of plan.shuffle([[-0.34, -0.28], [0.02, -0.26], [0.35, -0.24], [-0.3, 0.06], [0.32, 0.08], [-0.34, 0.36], [0, 0.32], [0.34, 0.38]] as const).slice(0, 7)) {
          const [atX, atZ] = [(x + plan.between(-0.04, 0.04)) * width, (z + plan.between(-0.04, 0.04)) * depth];
          plan.put(plan.pick(pieces), atX, atZ, { turn: plan.whole(-40, 40) });
          plan.heap(plan.shuffle(['rolled rug', 'kitchen chair', 'bedside table', 'rocking chair', 'portrait']).slice(0, 2), atX, atZ, 5.6, 3, { gap: 0.6 });
          plan.heap(plan.shuffle(SMALL).slice(0, 2), atX, atZ, 6.2, 4);
        }
      },
    },
    {
      name: 'the long gallery',
      from: 51,
      about: 'A corridor goes round the whole floor, hung with portraits and lined with clocks. The middle is nearly empty, and the ghosts keep crossing it with something from one side to the other.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        floor(plan, true);
        const [x, z] = [width * plan.between(0.33, 0.37), depth * plan.between(0.31, 0.35)];
        plan.path('rug', 3.6, [[x, z], [x, -z], [-x, -z], [-x, z]], { closed: true, corner: 4 });
        plan.showpiece('haunted mansion', INDOORS, 0, -depth * 0.2);
        walls();
        plan.want(...plan.shuffle(['grandfather clock', 'portrait', 'suit of armour', 'floor mirror']));
        for (const side of [-1, 1]) {
          plan.row(['portrait', 'grandfather clock', 'suit of armour'], [-x, side * (z + 3.4)], [x, side * (z + 3.4)], 4);
          plan.row(['suit of armour', 'floor mirror', 'portrait'].filter((kind) => plan.tierOf(kind) <= plan.step.tiers), [side * (x + 3.4), -z], [side * (x + 3.4), z], 4.4, { turn: side * -90 });
          plan.row(plan.upTo(['armchair', 'rocking chair', 'chest of drawers']), [-x * 0.8, side * (z - 3.6)], [x * 0.8, side * (z - 3.6)], 6.4, { gap: 0.7 });
          plan.row(plan.shuffle(SMALL).slice(0, 3), [-x, side * z], [x, side * z], 2.9);
        }
        for (const side of [-1, 1]) plan.row(plan.shuffle(SMALL).slice(0, 2), [side * x, -z * 0.8], [side * x, z * 0.8], 3);
      },
    },
    {
      name: 'the carriage drive',
      from: 71,
      about: 'A drive leads up between iron gates and trees, with carriages waiting on it. The ghosts have carried chairs out onto the grass on both sides, so the hole leaves the drive to grow and comes back to finish.',
      build(plan, walls) {
        const { width, depth } = plan.step;
        const lean = plan.pick([-0.16, 0, 0.16]) * width;
        floor(plan, false);
        plan.path('path', 6, [[-lean, depth * 0.55], [0, depth * 0.1], [lean, -depth * 0.3]], { corner: 8 });
        plan.showpiece('haunted mansion', OUTDOORS, lean, -depth * 0.37);
        walls();
        plan.want(...plan.shuffle(['carriage', 'iron gate', 'crooked tree', 'rocking chair']));
        for (const side of [-1, 1]) {
          plan.row(plan.upTo(['crooked tree', 'pumpkin lantern', 'iron gate', 'toadstool']), [side * 6.4 + lean, -depth * 0.26], [side * 6.4 - lean, depth * 0.42], 4.6);
          plan.grid(plan.upTo(['rocking chair', 'armchair', 'kitchen chair']), { x: side * width * 0.33, z: depth * 0.08, width: width * 0.2, depth: depth * 0.5 }, 5, 5.2, { keep: 0.75, gap: 0.7 });
          plan.row(plan.shuffle(['table lamp', 'teapot', 'spider', 'bat', 'owl']).slice(0, 3), [side * width * 0.45, -depth * 0.4], [side * width * 0.45, depth * 0.42], 3);
        }
        plan.row(plan.upTo(['carriage', 'bench', 'cauldron']), [-lean * 0.4, depth * 0.18], [-lean, depth * 0.42], 5.6);
      },
    },
  ],
  finish(plan) {
    const { course } = plan.step;
    const kinds = HAUNTED.filter((kind) => plan.count(kind) > 0).slice(0, course < 11 ? 3 : 5);
    plan.mechanics.push({ type: 'haunt', ghosts: course < 5 ? 2 : course < 11 ? 3 : course < 51 ? 4 : 5, kinds, distance: Math.min(8, 5 + Math.floor(course / 20)) });
  },
  dress(plan) {
    for (const side of ['north', 'east', 'west'] as const) plan.backdrop(['mansion fence'], side, { beyond: 0.8, apart: -0.1 });
  },
};
