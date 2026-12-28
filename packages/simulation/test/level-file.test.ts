import { describe, expect, test } from 'vitest';
import { describeLevelFile, LevelError, loadLevel, parseLevel, Simulation } from '../src/index.ts';
import { drag, physics, swallowed, wait } from './play.ts';

/** A small Level that uses every part of the format. Each call gives a fresh copy to change. */
function fullLevel() {
  return {
    version: 1 as unknown,
    world: 'farmyard' as unknown,
    seed: 3 as unknown,
    timeLimit: 90 as unknown,
    tierMass: [2] as unknown[],
    objects: {
      crate: { shape: 'box', size: [1, 1, 1], material: 'wood' },
      ball: { shape: 'sphere', size: [1, 1, 1], material: 'soft' },
      post: { shape: 'cylinder', size: [0.4, 2, 0.4], material: 'metal' },
    } as Record<string, { shape: string; size: number[]; material: string }>,
    targets: ['crate'] as unknown[],
    layout: {
      width: 30 as unknown,
      depth: 30 as unknown,
      placements: [
        { kind: 'crate', x: 0, z: -5 },
        { kind: 'ball', x: 4, z: -5, turn: 'random' },
        { kind: 'post', x: -4, z: -5, raised: 0.5, onItsSide: true, turn: 45 },
      ] as Record<string, unknown>[],
      ground: {
        surface: 'paving',
        areas: [{ surface: 'grass', x: 5, z: 5, width: 4, depth: 6, turn: 10 }],
        paths: [{ surface: 'road', points: [[-8, 0], [8, 0]], width: 5, closed: false, corner: 2 }],
      } as Record<string, unknown>,
      scenery: [{ kind: 'barn', x: 0, z: -150, turn: 30 }] as Record<string, unknown>[],
    },
    obstacles: [
      { type: 'wall', x: 5, z: 5, length: 4, turn: 90 },
      { type: 'bomb', x: 8, z: 0, scale: 0.6, seconds: 4 },
      { type: 'gate', x: -5, z: 5, length: 4, key: 'post' },
      { type: 'heavy', kind: 'ball', speed: 0.5, seconds: 3 },
    ] as Record<string, unknown>[],
    powerUps: [{ type: 'magnet', x: 9, z: 9 }] as Record<string, unknown>[],
    mechanics: [
      { type: 'conveyor', path: [[-3, 8], [3, 8]], width: 2, speed: 1 },
      { type: 'wind', direction: 90, strength: 3, gust: 2, calm: 3 },
    ] as Record<string, unknown>[],
    specialRules: [{ type: 'sorting' }, { type: 'weight', limit: 3 }] as Record<string, unknown>[],
  };
}

type Draft = ReturnType<typeof fullLevel>;

function problemsOf(action: () => unknown): readonly string[] {
  try {
    action();
  } catch (error) {
    if (error instanceof LevelError) return error.message.split('\n');
    throw error;
  }
  return [];
}

function withLayout(changes: object) {
  const level = fullLevel();
  return parseLevel({ ...level, layout: { ...level.layout, ...changes } }).layout;
}

describe('ground and scenery', () => {
  test('a Level that sets neither is a plain meadow', () => {
    const { ground, scenery } = withLayout({ ground: undefined, scenery: undefined });

    expect(ground).toEqual({ surface: 'meadow', areas: [], paths: [] });
    expect(scenery).toEqual([]);
  });

  test('scenery inside the edge of the Level is rejected, because it could not be swallowed', () => {
    const problems = problemsOf(() => withLayout({ scenery: [{ kind: 'barn', x: 0, z: -14 }] }));

    expect(problems).toEqual([expect.stringMatching(/^layout\.scenery\[0\]: the "barn" is inside the Level/)]);
  });

  test('a path needs two points, and only known surfaces are allowed', () => {
    expect(problemsOf(() => withLayout({ ground: { paths: [{ surface: 'road', points: [[0, 0]], width: 4 }] } }))).toEqual([
      expect.stringContaining('must have at least 2 points'),
    ]);
    expect(problemsOf(() => withLayout({ ground: { surface: 'lava' } }))).toHaveLength(1);
  });
});

describe('valid files', () => {
  test('a file that uses every part of the format is accepted', () => {
    const level = parseLevel(fullLevel());

    expect(level).toMatchObject(fullLevel());
  });

  test('the parts that a simple Level does not need can be left out', () => {
    const { version, world, seed, timeLimit, tierMass, objects, targets, layout } = fullLevel();
    const simple = { version, world, seed, timeLimit, tierMass, objects, targets, layout };

    expect(parseLevel(simple)).toMatchObject({ obstacles: [], powerUps: [], mechanics: [], specialRules: [] });
    expect(parseLevel(simple).layout.placements[0]).toEqual({ kind: 'crate', x: 0, z: -5, raised: 0, onItsSide: false, turn: 0 });
  });

  test('reading a file that was read and saved gives the same Level', () => {
    const level = parseLevel(fullLevel());

    expect(parseLevel(JSON.parse(JSON.stringify(level)))).toEqual(level);
  });
});

const item = (list: Record<string, unknown>[], index: number) => list[index]!;

describe('invalid files name the field and the problem', () => {
  test.each<[rule: string, change: (level: Draft) => void, problem: RegExp]>([
    ['a later version', (level) => (level.version = 2), /^version: is 2, but this game can only read version 1$/],
    ['no version', (level) => delete (level as Partial<Draft>).version, /^version: /],
    ['a missing field', (level) => delete (level as Partial<Draft>).timeLimit, /^timeLimit: .*expected number/],
    ['an unknown field', (level) => Object.assign(level, { colour: 'red' }), /^the file: .*"colour"/],
    ['a World that is not a name', (level) => (level.world = 'Farm_Yard'), /^world: must be lower-case words/],
    ['a seed that is not whole', (level) => (level.seed = 1.5), /^seed: .*int/],
    ['a negative seed', (level) => (level.seed = -1), /^seed: .*>=0/],
    ['a time limit under a second', (level) => (level.timeLimit = 0), /^timeLimit: .*>=1/],
    ['a time limit over ten minutes', (level) => (level.timeLimit = 601), /^timeLimit: .*<=600/],
    ['a Tier that needs no mass', (level) => (level.tierMass = [2, 0]), /^tierMass\[1\]: .*>0/],
    ['seven Tiers', (level) => (level.tierMass = [1, 1, 1, 1, 1, 1]), /^tierMass: must have at most 5 values/],
    ['an unknown shape', (level) => (level.objects['crate']!.shape = 'cone'), /^objects\.crate\.shape: .*"box"/],
    ['an unknown material', (level) => (level.objects['crate']!.material = 'cheese'), /^objects\.crate\.material: .*"wood"/],
    ['a size with two sides', (level) => (level.objects['crate']!.size = [1, 1]), /^objects\.crate\.size: /],
    ['a side of no length', (level) => (level.objects['crate']!.size = [1, 0, 1]), /^objects\.crate\.size\[1\]: .*>0/],
    ['a sphere of uneven width', (level) => (level.objects['ball']!.size = [1, 1, 2]), /^objects\.ball\.size: a sphere must be as deep/],
    ['a sphere of uneven height', (level) => (level.objects['ball']!.size = [1, 2, 1]), /^objects\.ball\.size: a sphere must be as tall/],
    ['an oval cylinder', (level) => (level.objects['post']!.size = [1, 2, 3]), /^objects\.post\.size: a cylinder must be as deep/],
    ['no Targets', (level) => (level.targets = []), /^targets: must name at least one/],
    ['a Target that is not an object', (level) => (level.targets = ['cow']), /^targets\[0\]: "cow" is not one of/],
    ['a Target named like a built-in property', (level) => (level.targets = ['constructor']), /^targets\[0\]: "constructor" is not one of/],
    ['a Target that is not placed', (level) => level.layout.placements.shift(), /^targets\[0\]: no "crate" is placed/],
    ['a Target listed twice', (level) => (level.targets = ['crate', 'crate']), /^targets\[1\]: "crate" is listed twice/],
    ['a Level narrower than its widest hole', (level) => Object.assign(level, { tierMass: [1, 1, 1, 1, 1], layout: { width: 8.9, depth: 30, placements: [{ kind: 'crate', x: 0, z: 0 }] }, obstacles: [], powerUps: [], mechanics: [] }), /^layout\.width: must be more than 9\.0 m/],
    ['a Level that is too deep', (level) => (level.layout.depth = 201), /^layout\.depth: .*<=200/],
    ['a placed kind that is not an object', (level) => level.layout.placements.push({ kind: 'cow', x: 0, z: 0 }), /^layout\.placements\[3\]\.kind: "cow" is not one of/],
    ['an object below the ground', (level) => (item(level.layout.placements, 2)['raised'] = -1), /^layout\.placements\[2\]\.raised: .*>=0/],
    ['an object out of reach along x', (level) => (item(level.layout.placements, 0)['x'] = 14.5), /^layout\.placements\[0\]\.x: must be from -14\.10 to 14\.10/],
    ['an object out of reach along z', (level) => (item(level.layout.placements, 0)['z'] = -14.5), /^layout\.placements\[0\]\.z: must be from/],
    ['a turn that is not an angle', (level) => (item(level.layout.placements, 1)['turn'] = 'left'), /^layout\.placements\[1\]\.turn: must be from -360/],
    ['an unknown obstacle', (level) => (item(level.obstacles, 0)['type'] = 'lava'), /^obstacles\[0\]\.type: /],
    ['an obstacle outside the Level', (level) => (item(level.obstacles, 0)['x'] = 16), /^obstacles\[0\]\.x: is outside the Level/],
    ['a bomb that would widen the hole', (level) => (item(level.obstacles, 1)['scale'] = 1.5), /^obstacles\[1\]\.scale: .*<1/],
    ['a gate whose key does not exist', (level) => (item(level.obstacles, 2)['key'] = 'key'), /^obstacles\[2\]\.key: "key" is not one of/],
    ['a heavy item that does not exist', (level) => (item(level.obstacles, 3)['kind'] = 'anvil'), /^obstacles\[3\]\.kind: "anvil" is not one of/],
    ['an unknown Power-up', (level) => (item(level.powerUps, 0)['type'] = 'rocket'), /^powerUps\[0\]\.type: /],
    ['a Power-up outside the Level', (level) => (item(level.powerUps, 0)['z'] = -16), /^powerUps\[0\]\.z: is outside the Level/],
    ['an unknown Mechanic', (level) => (item(level.mechanics, 0)['type'] = 'earthquake'), /^mechanics\[0\]\.type: /],
    ['a wrong setting for a Mechanic', (level) => (item(level.mechanics, 0)['speed'] = -1), /^mechanics\[0\]\.speed: .*>0/],
    ['a setting from another Mechanic', (level) => (item(level.mechanics, 0)['gust'] = 1), /^mechanics\[0\]: .*"gust"/],
    ['an unknown Special Rule', (level) => (item(level.specialRules, 0)['type'] = 'reverse'), /^specialRules\[0\]\.type: /],
    ['a Weight rule with no limit', (level) => delete item(level.specialRules, 1)['limit'], /^specialRules\[1\]\.limit: /],
    ['a Special Rule listed twice', (level) => level.specialRules.push({ type: 'sorting' }), /^specialRules\[2\]: "sorting" is listed twice/],
  ])('%s', (_, change, problem) => {
    const level = fullLevel();
    change(level);

    const problems = problemsOf(() => parseLevel(level));

    expect(problems).toEqual([expect.stringMatching(problem)]);
  });

  test('something that is not a Level at all', () => {
    expect(problemsOf(() => parseLevel(null))).toEqual([expect.stringMatching(/^the file: /)]);
  });

  test('every problem is listed at once', () => {
    const level = { ...fullLevel(), seed: -1, timeLimit: 0 };

    expect(problemsOf(() => parseLevel(level))).toHaveLength(2);
  });

  test('an object turned at random must have room whichever way the seed turns it', () => {
    const level = fullLevel();
    level.objects['crate']!.size = [4, 1, 1];
    Object.assign(level.layout.placements[0]!, { x: 0, z: -13.8 });
    expect(problemsOf(() => parseLevel(level))).toEqual([]);

    level.layout.placements[0]!['turn'] = 'random';
    expect(problemsOf(() => parseLevel(level))).toEqual([expect.stringMatching(/^layout\.placements\[0\]\.z: must be from/)]);
  });
});

/** The same Level with nothing to swallow or get past but its objects. */
function playableLevel() {
  return { ...fullLevel(), obstacles: [], powerUps: [], specialRules: [] };
}

describe('loading', () => {
  test('the simulation starts with the objects, Targets, time limit and both Mechanics of the file', () => {
    const level = loadLevel(parseLevel(playableLevel()));
    const { state } = new Simulation(physics, level, 3);

    expect(state.objects.map(({ spec }) => spec.kind)).toEqual(['crate', 'ball', 'post']);
    expect(state.objects[0]!.position).toEqual([0, 0.5, -5]);
    expect(state.objects[0]!.spec.size).toEqual([1, 1, 1]);
    expect(state.targets).toEqual([{ kind: 'crate', total: 1, remaining: 1 }]);
    expect(state.timeLeft).toBe(90);
    expect(state.tiers).toBe(2);
    expect(level.mechanics?.map(({ type }) => type)).toEqual(['conveyor', 'wind']);
  });

  test('a Level that uses two Mechanics together can be cleared', () => {
    const file = playableLevel();
    Object.assign(file.layout.placements[0]!, { x: -3, z: 8 });
    const simulation = new Simulation(physics, loadLevel(parseLevel(file)), 3);

    // The belt carries the crate along x, while the wind rolls the ball along z.
    drag(simulation, 0, 8, 2);
    wait(simulation, 3);

    expect(simulation.state.objects[1]!.position[2]).toBeGreaterThan(-4.5);
    expect(swallowed(simulation)).toBeGreaterThanOrEqual(1);
    expect(simulation.state.result).toBe('cleared');
  });

  test('changing only the file changes the Level', () => {
    const file = playableLevel();
    file.timeLimit = 45;
    file.targets = ['ball'];
    file.layout.placements.push({ kind: 'ball', x: 0, z: 5 });
    file.mechanics.pop();

    const level = loadLevel(parseLevel(file));
    const { state } = new Simulation(physics, level, 3);

    expect(state).toMatchObject({ timeLeft: 45, targets: [{ kind: 'ball', total: 2, remaining: 2 }] });
    expect(level.mechanics).toHaveLength(1);
  });

  test('the simulation gets every obstacle, Power-up and Special Rule of the file', () => {
    const { state } = new Simulation(physics, loadLevel(parseLevel(fullLevel())), 3);

    expect(state.objects.slice(3).map(({ spec }) => [spec.kind, spec.x, spec.z])).toEqual([['bomb', 8, 0], ['magnet', 9, 9]]);
    expect(state.solids).toHaveLength(2);
    expect(state.gates).toEqual([{ index: 2, key: 'post', isOpen: false }]);
    expect(state.load.limit).toBe(3);
    expect(state.next).toBe('crate');
  });
});

describe('the description for the editor', () => {
  interface Described {
    readonly description?: string;
    readonly properties?: Readonly<Record<string, Described>>;
    readonly items?: Described;
    readonly oneOf?: readonly Described[];
  }
  const level = describeLevelFile() as Described;

  test('has every Mechanic that a Level file can use, with its settings and what they mean', () => {
    const mechanics = level.properties!['mechanics']!.items!.oneOf!;
    const byType = new Map(mechanics.map(({ properties }) => [(properties!['type'] as { const: string }).const, properties!]));

    expect([...byType.keys()]).toEqual(['bell', 'conveyor', 'crane', 'current', 'flee', 'haunt', 'heat', 'hide', 'ice', 'sprinkler', 'tide', 'topple', 'traffic', 'waves', 'wind']);
    expect(byType.get('wind')!['strength']!.description).toMatch(/overcomes friction/);
  });

  test('only requires what has no default', () => {
    expect(level).toMatchObject({ required: ['version', 'world', 'seed', 'timeLimit', 'tierMass', 'objects', 'targets', 'layout'] });
  });
});
