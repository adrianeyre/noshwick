import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fits, loadPhysics, massOf, proveLevel, tierRadius } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { readModelShapes } from '../src/files.ts';
import { checkPlayerLevel, fromDraft, PLAYER_PROBLEMS, toDraft, type PlayerProblem } from '../src/player/check.ts';
import { collectKinds, extendOrder, formatCatalogue } from '../src/player/collect.ts';
import { countThings, createPlayerLevel, MOST_THINGS, readPlayerLevel, upgradeLevel, type PlayerLevel } from '../src/player/format.ts';
import { CATALOGUE, findKind, LINK_ORDER, PLAYER_WORLDS } from '../src/player/kinds.ts';
import { STARTERS } from '../src/player/starters.ts';
import { chooseTitle, FIRST_WORDS, readTitle, SECOND_WORDS } from '../src/player/titles.ts';

const LEVEL: PlayerLevel = {
  ...createPlayerLevel('city', [5, 21]),
  targets: ['traffic cone'],
  objects: [
    { kind: 'traffic cone', x: 4, z: 0, turn: 0 },
    { kind: 'traffic cone', x: 6, z: 0, turn: 45 },
    { kind: 'bench', x: -5, z: 3.5, turn: 270 },
  ],
  walls: [{ x: 0, z: -8, length: 4, turn: 90 }],
  bombs: [{ x: 8, z: 8 }],
  powerUps: [{ type: 'magnet', x: -8, z: 8 }],
};

const object = (kind: string, x: number, z: number) => ({ kind, x, z, turn: 0 });
const wall = (x: number, z: number, length: number, turn = 0) => ({ x, z, length, turn });
const bombs = (count: number) => Array.from({ length: count }, () => ({ x: 0, z: 0 }));
const problemsOf = (json: unknown) => (readPlayerLevel(json).problems ?? []).map(({ path }) => path.join('.'));

describe('what a Player Level can hold', () => {
  test('a Level that a player could have made is read as it is', () => {
    expect(readPlayerLevel(JSON.parse(JSON.stringify(LEVEL)))).toEqual({ level: LEVEL });
    expect(problemsOf(createPlayerLevel('beach', [0, 0]))).toEqual([]);
  });

  test.each<[string, unknown, string]>([
    ['nothing at all', null, ''],
    ['a list', [], ''],
    ['no version', { ...LEVEL, version: undefined }, 'version'],
    ['a later version', { ...LEVEL, version: 2 }, 'version'],
    ['a version between two', { ...LEVEL, version: 0.5 }, 'version'],
    ['a World that is not built', { ...LEVEL, world: 'moon base' }, 'world'],
    ['a World that nobody has heard of', { ...LEVEL, world: 'toString' }, 'world'],
    ['a floor of another size', { ...LEVEL, size: 'enormous' }, 'size'],
    ['too little time', { ...LEVEL, timeLimit: 29 }, 'timeLimit'],
    ['too much time', { ...LEVEL, timeLimit: 181 }, 'timeLimit'],
    ['a time that is no number', { ...LEVEL, timeLimit: Number.NaN }, 'timeLimit'],
    ['a title in words', { ...LEVEL, title: 'Anything at all' }, 'title'],
    ['a title beyond the lists', { ...LEVEL, title: [0, SECOND_WORDS.length] }, 'title'],
    ['a title with three words', { ...LEVEL, title: [0, 0, 0] }, 'title'],
    ['a private name', { ...LEVEL, name: 'For Sam' }, 'name'],
    ['a Special Rule', { ...LEVEL, specialRules: [] }, 'specialRules'],
    ['no list of walls', { ...LEVEL, walls: undefined }, 'walls'],
    ['five Targets', { ...LEVEL, targets: ['bench', 'bus', 'car', 'van', 'taxi'] }, 'targets'],
    ['a Target that is not in the game', { ...LEVEL, targets: ['dragon'] }, 'targets.0'],
    ['an object that is not in the game', { ...LEVEL, objects: [{ kind: 'dragon', x: 0, z: 0, turn: 0 }] }, 'objects.0.kind'],
    ['an object named after part of JavaScript', { ...LEVEL, objects: [{ kind: 'constructor', x: 0, z: 0, turn: 0 }] }, 'objects.0.kind'],
    ['an object with a shape of its own', { ...LEVEL, objects: [{ kind: 'bench', x: 0, z: 0, turn: 0, shape: 'sphere' }] }, 'objects.0.shape'],
    ['an object with a size of its own', { ...LEVEL, objects: [{ kind: 'bench', x: 0, z: 0, turn: 0, size: [9, 9, 9] }] }, 'objects.0.size'],
    ['an object with a name of its own', { ...LEVEL, objects: [{ kind: 'bench', x: 0, z: 0, turn: 0, name: 'x' }] }, 'objects.0.name'],
    ['an object between two lines of the grid', { ...LEVEL, objects: [{ kind: 'bench', x: 0.3, z: 0, turn: 0 }] }, 'objects.0.x'],
    ['an object beyond every floor', { ...LEVEL, objects: [{ kind: 'bench', x: 0, z: 1e9, turn: 0 }] }, 'objects.0.z'],
    ['an object turned a little', { ...LEVEL, objects: [{ kind: 'bench', x: 0, z: 0, turn: 10 }] }, 'objects.0.turn'],
    ['a wall that is too long', { ...LEVEL, walls: [{ x: 0, z: 5, length: 21, turn: 0 }] }, 'walls.0.length'],
    ['a wall with no length', { ...LEVEL, walls: [{ x: 0, z: 5, turn: 0 }] }, 'walls.0.length'],
    ['a bomb that says what it does', { ...LEVEL, bombs: [{ x: 0, z: 5, scale: 0.01 }] }, 'bombs.0.scale'],
    ['a Power-up that is not in the game', { ...LEVEL, powerUps: [{ type: 'rocket', x: 0, z: 5 }] }, 'powerUps.0.type'],
    ['a thing that is nothing', { ...LEVEL, bombs: [null] }, 'bombs.0'],
  ])('%s is refused', (_, json, path) => expect(problemsOf(json)).toContain(path));

  test('there is a limit to all the things together', () => {
    const others = countThings(LEVEL) - 1;
    expect(problemsOf({ ...LEVEL, bombs: bombs(MOST_THINGS - others) })).toEqual([]);
    expect(problemsOf({ ...LEVEL, bombs: bombs(MOST_THINGS - others + 1) })).toEqual(['']);
  });

  test('a later version brings an older Level up to date, one step at a time', () => {
    const steps = [
      ({ minutes, ...rest }: Readonly<Record<string, unknown>>) => ({ ...rest, seconds: Number(minutes) * 60 }),
      ({ seconds, ...rest }: Readonly<Record<string, unknown>>) => ({ ...rest, timeLimit: seconds }),
    ];
    expect(upgradeLevel({ version: 1, minutes: 2 }, steps)).toEqual({ version: 3, timeLimit: 120 });
    expect(upgradeLevel({ version: 2, seconds: 90 }, steps)).toEqual({ version: 3, timeLimit: 90 });
    expect(upgradeLevel({ version: 3, timeLimit: 90 }, steps)).toEqual({ version: 3, timeLimit: 90 });
    expect(upgradeLevel({ version: 4 }, steps)).toBeUndefined();
  });

  test('a kind whose model has another name now is still found', () => {
    const catalogue = { kinds: { bench: CATALOGUE.kinds['bench']! }, replaced: { 'park seat': 'bench', lost: 'gone' } };
    expect(findKind('park seat', catalogue)).toBe('bench');
    expect(findKind('bench', catalogue)).toBe('bench');
    expect(findKind('lost', catalogue)).toBeUndefined();
  });
});

describe('the kinds that players can use', () => {
  // If this fails, a model has been removed or renamed. Name another in `replaced` of player-kinds.json, for the Levels that have it already.
  test('each has a model with the same shape and size, or another in its place', () => {
    const models = readModelShapes();
    for (const [kind, { shape, size }] of Object.entries(CATALOGUE.kinds)) expect([kind, models.get(kind)]).toEqual([kind, expect.objectContaining({ shape, size })]);
    for (const [before, now] of Object.entries(CATALOGUE.replaced)) {
      expect(Object.keys(CATALOGUE.kinds)).toContain(now);
      expect(Object.keys(CATALOGUE.kinds)).not.toContain(before);
    }
  });

  test('a model that has gone without a replacement stops the list from being made', () => {
    const bench = CATALOGUE.kinds['bench']!;
    expect(() => collectKinds({ ...CATALOGUE, kinds: { ...CATALOGUE.kinds, 'park seat': bench } })).toThrow('"park seat" has no model any more');
    expect(Object.keys(collectKinds({ ...CATALOGUE, kinds: { ...CATALOGUE.kinds, 'park seat': bench }, replaced: { 'park seat': 'bench' } }).kinds)).not.toContain('park seat');
  });

  test('the list is up to date: run `pnpm --filter @noshwick/levels kinds:collect`', () => {
    expect(readFileSync(new URL('../player-kinds.json', import.meta.url), 'utf8')).toBe(formatCatalogue(collectKinds(CATALOGUE)));
  });

  test('every World offers things for the hole to start with', () => {
    expect(PLAYER_WORLDS).toHaveLength(18);
    for (const { kinds } of Object.values(CATALOGUE.worlds)) {
      const small = kinds.filter((kind) => fits({ kind, x: 0, z: 0, ...CATALOGUE.kinds[kind]! }, tierRadius(1)));
      expect(small.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('titles', () => {
  /** What no children's game should say, by itself or where two words meet. */
  const UNSUITABLE = [
    'adult', 'arse', 'ass ', 'beer', 'blood', 'bomb', 'boob', 'booze', 'bum', 'butt', 'cock', 'crack', 'crap', 'cum', 'damn', 'dead', 'death', 'dick', 'die', 'drug', 'drunk', 'dump', 'fag', 'fart',
    'fat', 'gun', 'hell ', 'high', 'hooker', 'hot', 'kill', 'knob', 'mad', 'naked', 'nude', 'nut', 'piss', 'poo', 'porn', 'prick', 'pub ', 'race', 'rape', 'sex', 'shag', 'shit', 'shot', 'slut', 'strip', 'stupid', 'tit ', 'tits', 'turd', 'ugly', 'wank', 'war ', 'weed', 'whore', 'willy',
  ];

  test('no two words make anything unsuitable together', () => {
    for (const first of FIRST_WORDS) {
      for (const second of SECOND_WORDS) {
        const title = `${first} ${second} `.toLowerCase();
        for (const word of UNSUITABLE) {
          expect(title.includes(word) && title).toBe(false);
          // Read quickly, the end of one word and the start of the next can make another.
          const joined = title.replaceAll(/[ -]/g, '');
          const crosses = word.length > 3 && !word.endsWith(' ') && joined.includes(word);
          expect(crosses && joined).toBe(false);
        }
      }
    }
  });

  // Levels keep a word's place, so what is here can only be added to.
  test('every word keeps its place', () => {
    expect(FIRST_WORDS.slice(0, 50).join()).toBe('Big,Bouncy,Brave,Breezy,Bright,Busy,Cheerful,Clever,Cosy,Curious,Dizzy,Early,Fancy,Friendly,Giant,Giggly,Golden,Grand,Happy,Hidden,Jolly,Little,Lucky,Magic,Merry,Mighty,Mini,Musical,Mysterious,Perfect,Playful,Puzzling,Quick,Quiet,Secret,Shiny,Silly,Sleepy,Sparkling,Speedy,Splendid,Sunny,Super,Tidy,Tiny,Topsy-turvy,Wacky,Whizzy,Windy,Wobbly');
    expect(SECOND_WORDS.slice(0, 50).join()).toBe('Adventure,Afternoon,Challenge,Clear-out,Collection,Corner,Dash,Day out,Discovery,Expedition,Feast,Festival,Gathering,Holiday,Island,Journey,Jumble,Lunch,Market,Maze,Mission,Morning,Muddle,Museum,Parade,Party,Picnic,Playground,Puzzle,Quest,Rush,Scramble,Show,Snack,Square,Street,Supper,Surprise,Tour,Town,Trail,Treasure,Voyage,Tumble,Village,Wander,Weekend,Whirl,World,Yard');
  });

  test('two numbers pick the words', () => {
    expect(readTitle([5, 21])).toBe('Busy Morning');
    expect(chooseTitle(() => 0)).toEqual([0, 0]);
    expect(chooseTitle(() => 0.999)).toEqual([FIRST_WORDS.length - 1, SECOND_WORDS.length - 1]);
  });
});

describe('playing a Player Level', () => {
  test('it passes every check of an ordinary Level', () => {
    const { problems, level } = checkPlayerLevel(LEVEL);
    expect(problems).toEqual([]);
    expect(level).toMatchObject({ width: 32, timeLimit: 90, targets: ['traffic cone'] });
  });

  test('the Level maker can take it apart and put it together again', () => {
    expect(fromDraft(toDraft(LEVEL), LEVEL.title)).toEqual(LEVEL);
  });

  test('shape, size, material and how to grow come from the game', () => {
    const { objects, tierMass } = toDraft(LEVEL);
    expect(objects['bench']).toEqual({ shape: 'box', size: [2.4, 1.1, 1], material: 'wood' });
    const cones = 2 * massOf({ kind: 'traffic cone', x: 0, z: 0, ...CATALOGUE.kinds['traffic cone']! });
    expect(tierMass[0]).toBeGreaterThan(0);
    expect(tierMass.reduce((total, mass) => total + mass, 0)).toBeLessThanOrEqual(cones + massOf({ kind: 'bench', x: 0, z: 0, ...CATALOGUE.kinds['bench']! }));
  });

  const room = [wall(-10, 0, 8, 90), wall(-7, 4, 6), wall(-7, -4, 6), wall(-4, 2.5, 3, 90), wall(-4, -2.5, 3, 90)];

  test.each<[string, Partial<PlayerLevel>, readonly PlayerProblem[]]>([
    ['an empty floor', { objects: [], targets: [] }, [{ code: 'noObjects' }]],
    ['no Targets', { targets: [] }, [{ code: 'noTargets' }]],
    ['nothing small enough to begin with', { targets: [], objects: [object('bus', 8, 0)], bombs: [], walls: [] }, [{ code: 'noTargets' }, { code: 'nothingSmall' }]],
    ['an object in a corner', { objects: [object('traffic cone', 16, 16)] }, [{ code: 'edge', item: { list: 'placements', index: 0 } }]],
    ['a bomb over the edge', { bombs: [{ x: 20, z: 0 }] }, [{ code: 'edge', item: { list: 'obstacles', index: 1 } }]],
    ['a Power-up at the edge', { powerUps: [{ type: 'radar', x: 0, z: 16 }] }, [{ code: 'edge', item: { list: 'powerUps', index: 0 } }]],
    ['an object in a wall', { walls: [wall(3.5, 0, 2)] }, [{ code: 'inWall', item: { list: 'placements', index: 0 } }]],
    ['a bomb in a wall', { walls: [wall(8, 8, 4)] }, [{ code: 'inWall', item: { list: 'obstacles', index: 1 } }]],
    ['a wall where the hole starts', { walls: [wall(0, 0.5, 4)] }, [{ code: 'wallAtStart', item: { list: 'obstacles', index: 0 } }]],
    ['two objects in one place', { objects: [...LEVEL.objects, object('bus', -5, 4)] }, [{ code: 'overlap', item: { list: 'placements', index: 3 } }]],
    ['a Target behind walls', { objects: [object('traffic cone', 4, 0), object('bollard', 13, 0)], targets: ['bollard'], walls: [wall(11, 0, 20, 90), wall(11, 12, 10, 90), wall(11, -12, 10, 90)], bombs: [] }, [{ code: 'targetBlocked', kind: 'bollard', item: { list: 'placements', index: 1 } }]],
    ['a room that is easier to get into than out of', { walls: room, bombs: [], objects: [object('traffic cone', -7, 0), object('traffic cone', 5, 0), object('traffic cone', 7, 0), object('bench', 0, 8)], targets: ['bench'] }, [{ code: 'trapped', spot: { x: expect.any(Number), z: expect.any(Number) } }]],
    ['everything to grow with behind walls', { objects: [object('traffic cone', 13, 0), object('bus', -8, 0)], targets: ['bus'], walls: [wall(11, 0, 20, 90), wall(11, 12, 10, 90), wall(11, -12, 10, 90)], bombs: [] }, [{ code: 'blocked', item: { list: 'obstacles', index: 0 } }, { code: 'targetBlocked', kind: 'bus', item: { list: 'placements', index: 1 } }]],
  ])('%s is explained', (_, changes, problems) => {
    const found = checkPlayerLevel({ ...LEVEL, ...changes }).problems;
    expect(found).toEqual(problems);
    for (const { code } of found) expect(PLAYER_PROBLEMS).toContain(code);
  });

  test('things that only touch are not in each other', () => {
    const objects = [object('cargo crate', 0, 5), object('cargo crate', 1.5, 5), object('traffic cone', 4, 0), object('traffic cone', 5, 0)];
    expect(checkPlayerLevel({ ...LEVEL, objects }).problems).toEqual([]);
  });

  test('there is enough to grow with, whatever has been placed', () => {
    for (const world of PLAYER_WORLDS) {
      const { kinds } = CATALOGUE.worlds[world]!;
      const objects = kinds.map((kind, index) => object(kind, (index % 6) * 6.5 - 16, Math.floor(index / 6) * 6 - 16));
      const { problems } = checkPlayerLevel({ ...createPlayerLevel(world, [0, 0]), size: 'large', objects, targets: [kinds[0]!] });
      expect(problems.filter(({ code }) => code !== 'overlap' && code !== 'edge')).toEqual([]);
    }
  });
});

describe('starters', async () => {
  const physics = await loadPhysics();

  test('every World has one', () => expect(Object.keys(STARTERS)).toEqual(PLAYER_WORLDS));

  test.each(Object.entries(STARTERS))('%s is a Player Level that the Bot can beat, with plenty of room left', (world, starter) => {
    expect(readPlayerLevel(starter)).toEqual({ level: starter });
    expect(starter.world).toBe(world);
    for (const { kind } of starter.objects) expect(CATALOGUE.worlds[world]!.kinds).toContain(kind);
    expect(countThings(starter)).toBeLessThanOrEqual(MOST_THINGS / 3);

    const { problems, level } = checkPlayerLevel(starter);
    expect(problems).toEqual([]);
    expect(proveLevel(physics, level!, 1).passed).toBe(true);
  });
});

describe('the order of names in links', () => {
  // As it was when links began. If this fails, a name was moved or removed, and links that people have sent would change.
  const FIRST = { worlds: 18, kinds: 418, hash: '270a73f0ea9bb2a0' };

  test('never changes for what has been there from the start', () => {
    const first = [LINK_ORDER.worlds.slice(0, FIRST.worlds), LINK_ORDER.kinds.slice(0, FIRST.kinds)];
    expect(createHash('sha256').update(JSON.stringify(first)).digest('hex').slice(0, 16)).toBe(FIRST.hash);
  });

  test('has everything that players can use, once, and fits in the bits of a link', () => {
    // If this fails, run `pnpm kinds:collect`.
    expect(extendOrder(LINK_ORDER, CATALOGUE)).toEqual(LINK_ORDER);
    expect(new Set(LINK_ORDER.kinds).size).toBe(LINK_ORDER.kinds.length);
    expect(LINK_ORDER.kinds.length).toBeLessThanOrEqual(1024);
    expect(LINK_ORDER.worlds.length).toBeLessThanOrEqual(64);
    for (const kind of LINK_ORDER.kinds) expect(findKind(kind), kind).toBeDefined();
  });

  test('takes new names at the end', () => {
    const shape = CATALOGUE.kinds['bench']!;
    expect(extendOrder({ worlds: ['b'], kinds: ['z', 'gone'] }, { worlds: { a: CATALOGUE.worlds['city']!, b: CATALOGUE.worlds['city']! }, kinds: { a: shape, z: shape } })).toEqual({ worlds: ['b', 'a'], kinds: ['z', 'gone', 'a'] });
  });
});
