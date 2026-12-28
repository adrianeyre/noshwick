import { describe, expect, test } from 'vitest';
import { loadLevel, parseLevel, proveLevel, type CraneState, type LevelSpec, type MechanicSettings, type ObjectSpec, type Simulation } from '../src/index.ts';
import { halfExtent } from '../src/objects.ts';
import { drag, openLevel, physics, start, swallowed, wait } from './play.ts';

type Crane = Extract<MechanicSettings, { type: 'crane' }>;

const DROP = { x: 0, z: -8 };
/** Its tower stands to the north, and it comes in from there. */
const CRANE: Crane = {
  type: 'crane', x: 0, z: -34, path: [[0, -24], [0, -8]], corner: 4, loads: ['load'], drops: [DROP], first: 1, speed: 8, warning: 2, pause: 1, height: 6, release: 3,
};
const LOAD: ObjectSpec = { kind: 'load', shape: 'box', size: [1, 0.8, 0.8], ...DROP };
const LARGE: ObjectSpec = { ...LOAD, size: [3, 1, 2.4] };

const play = (loads: readonly ObjectSpec[], crane: Partial<Crane> = {}, others: readonly ObjectSpec[] = [], level: Partial<LevelSpec> = {}) =>
  start(openLevel([...loads, ...others], { mechanics: [{ ...CRANE, ...crane }], ...level }));

const craneOf = ({ state }: Simulation): CraneState => state.cranes[0]!;
const objectOf = ({ state }: Simulation, index = 0) => state.objects[index]!;
const lowest = ({ position, rotation, spec }: Simulation['state']['objects'][number]) => position[1] - halfExtent(spec, rotation, 1);
/** Plays until something is so, or fails after some seconds. */
function until(simulation: Simulation, isSo: () => boolean, seconds = 20): void {
  for (let tick = 0; tick < seconds * 60; tick += 1) {
    if (isSo()) return;
    simulation.step({ x: 0, z: 0 });
  }
  throw new Error('it never happened');
}
/** The crane only starts once the player does. */
const begin = (simulation: Simulation) => drag(simulation, 0, 0.1, 0.1);
/** Takes the hole to beneath the drop. */
const goToDrop = (simulation: Simulation) => drag(simulation, 0, -8 - simulation.state.hole.z, 1.5);

describe('a crane', () => {
  test('waits for the first drag', () => {
    const simulation = play([LOAD, LOAD]);
    wait(simulation, 5);

    expect(craneOf(simulation)).toMatchObject({ phase: 'waiting', load: 0, remaining: 2 });
    // The first load lies ready, and the second is nowhere to be seen.
    expect(objectOf(simulation)).toMatchObject({ isHidden: false, isCarried: true, position: [0, 0.4, -24] });
    expect(objectOf(simulation, 1)).toMatchObject({ isHidden: true, isCarried: true });
  });

  test('swings a load along its path to the drop, high above the ground', () => {
    const simulation = play([LOAD]);
    begin(simulation);
    until(simulation, () => craneOf(simulation).phase === 'swinging');
    const seen: number[] = [];
    until(simulation, () => {
      if (craneOf(simulation).phase === 'warning') return true;
      const { position, isHidden, isCarried } = objectOf(simulation);
      expect(isHidden).toBe(false);
      expect(isCarried).toBe(true);
      expect(Math.abs(position[0])).toBeLessThan(0.01);
      expect(lowest(objectOf(simulation))).toBeGreaterThan(5.7);
      seen.push(position[2]);
      return false;
    });

    expect(seen[0]).toBeCloseTo(-24, 0);
    expect(seen.at(-1)).toBeGreaterThan(-9.5);
    expect(seen.length).toBeGreaterThan(60);
  });

  test('never moves its load or its hook by a jump', () => {
    const simulation = play([LOAD, LOAD]);
    begin(simulation);
    until(simulation, () => {
      const { hook, previous, phase } = craneOf(simulation);
      expect(Math.hypot(...hook.map((value, axis) => value - previous.hook[axis]!))).toBeLessThan(0.45);
      const { position, previous: before, isCarried, isHidden } = objectOf(simulation, 1);
      if (isCarried && !isHidden) expect(Math.hypot(...position.map((value, axis) => value - before.position[axis]!))).toBeLessThan(0.45);
      return phase === 'done';
    }, 40);
  });

  test('marks where a load will land well before it falls, and counts down', () => {
    const simulation = play([LOAD]);
    begin(simulation);
    until(simulation, () => craneOf(simulation).phase === 'swinging');
    expect(craneOf(simulation).mark).toMatchObject(DROP);
    expect(craneOf(simulation).mark!.reach).toBeCloseTo(Math.hypot(0.5, 0.4), 5);

    until(simulation, () => craneOf(simulation).phase === 'warning');
    expect(craneOf(simulation).left).toBeCloseTo(2, 1);
    let shown = 0;
    until(simulation, () => {
      if (!objectOf(simulation).isCarried) return true;
      expect(craneOf(simulation).mark).toMatchObject(DROP);
      shown += 1;
      return false;
    });
    expect(shown).toBeGreaterThanOrEqual(2 * 60 - 1);
    // It stays until the load is down.
    expect(craneOf(simulation).mark).toMatchObject(DROP);
    wait(simulation, 1.5);
    expect(craneOf(simulation).mark).toBeNull();
  });

  test('drops its load on the mark, where it can be swallowed and counts as a Target', () => {
    const simulation = play([LOAD], {}, [], { targets: ['load'] });
    expect(simulation.state.targets).toMatchObject([{ kind: 'load', remaining: 1 }]);
    begin(simulation);
    until(simulation, () => craneOf(simulation).phase === 'done');
    wait(simulation, 1);

    const { position, isCarried, isHidden } = objectOf(simulation);
    expect({ isCarried, isHidden }).toEqual({ isCarried: false, isHidden: false });
    expect(Math.hypot(position[0] - DROP.x, position[2] - DROP.z)).toBeLessThan(0.3);
    expect(lowest(objectOf(simulation))).toBeLessThan(0.05);
    expect(craneOf(simulation).landings).toBe(1);

    goToDrop(simulation);
    wait(simulation, 1);
    expect(simulation.state.result).toBe('cleared');
  });

  test('drops a load straight into a hole that waits beneath it', () => {
    const simulation = play([LOAD]);
    begin(simulation);
    goToDrop(simulation);
    until(simulation, () => !objectOf(simulation).isCarried);
    wait(simulation, 1.5);

    expect(swallowed(simulation)).toBe(1);
    expect(craneOf(simulation).landings).toBe(0);
  });

  test.each([[0, 0], [0.6, 0], [-0.8, 0.5], [0, 1.6]])('leaves a load that is too large beside the rim, with the hole %d and %d m from the mark', (x, z) => {
    const simulation = play([LARGE]);
    begin(simulation);
    drag(simulation, x, -8 + z - simulation.state.hole.z, 1.5);
    until(simulation, () => !objectOf(simulation).isCarried);
    wait(simulation, 3);

    const { phase, position } = objectOf(simulation);
    const { hole } = simulation.state;
    expect(phase).toBe('standing');
    expect(lowest(objectOf(simulation))).toBeGreaterThan(-0.05);
    expect(lowest(objectOf(simulation))).toBeLessThan(0.05);
    expect(Math.hypot(position[0] - hole.x, position[2] - hole.z)).toBeGreaterThan(hole.radius + 1);
    // Beside it, and not across the Level.
    expect(Math.hypot(position[0] - hole.x, position[2] - hole.z)).toBeLessThan(6);
    expect(craneOf(simulation).landings).toBe(1);
  });

  test('brings its loads one after the other, and each lies on the ground even if the last one is still there', () => {
    const simulation = play([LARGE, LOAD, LOAD]);
    begin(simulation);
    until(simulation, () => craneOf(simulation).phase === 'done', 40);
    wait(simulation, 4);

    expect(craneOf(simulation)).toMatchObject({ remaining: 0, landings: 3, load: null });
    for (const index of [0, 1, 2]) expect(lowest(objectOf(simulation, index)), `load ${index}`).toBeLessThan(0.15);
  });

  test('takes each load to its own drop', () => {
    const drops = [{ x: 0, z: -14 }, DROP];
    const simulation = play([LOAD, { ...LOAD, ...drops[0] }], { drops });
    begin(simulation);
    until(simulation, () => craneOf(simulation).phase === 'done', 40);
    wait(simulation, 1);

    expect(objectOf(simulation, 0).position[2]).toBeCloseTo(-8, 0);
    expect(objectOf(simulation, 1).position[2]).toBeCloseTo(-14, 0);
  });

  test('leaves alone everything of its kinds that is not at a drop', () => {
    const simulation = play([LOAD], {}, [{ ...LOAD, x: 5 }]);
    begin(simulation);
    wait(simulation, 1);
    expect(objectOf(simulation, 1)).toMatchObject({ isHidden: false, isCarried: false });
  });

  test('carries a load through everything without touching it', () => {
    const tall: ObjectSpec = { kind: 'tall', shape: 'box', size: [1, 5.5, 1], x: 0, z: -14 };
    const simulation = play([LOAD], {}, [tall]);
    begin(simulation);
    until(simulation, () => !objectOf(simulation).isCarried);
    const { position } = objectOf(simulation, 1);
    expect(Math.hypot(position[0], position[1] - 2.75, position[2] + 14)).toBeLessThan(0.01);
  });

  test('is the same every time', () => {
    const [first, second] = [0, 1].map(() => {
      const simulation = play([LARGE, LOAD]);
      begin(simulation);
      goToDrop(simulation);
      wait(simulation, 20);
      return JSON.stringify(simulation.state);
    });
    expect(first).toBe(second);
  });
});

/** A small building site, where the only Targets come by crane, one at a time. */
function levelFile(change: (level: any) => void = () => {}): any {
  const level = {
    version: 1,
    world: 'test',
    seed: 1,
    timeLimit: 60,
    tierMass: [3],
    objects: {
      brick: { shape: 'box', size: [0.8, 0.6, 0.6], material: 'stone' },
      pipe: { shape: 'box', size: [1.6, 0.8, 1.2], material: 'metal' },
    },
    targets: ['pipe'],
    layout: {
      width: 24,
      depth: 24,
      placements: [
        ...[-6, -3, 3, 6].flatMap((x) => [2, 5, 8].map((z) => ({ kind: 'brick', x, z }))),
        { kind: 'pipe', x: 5, z: -5 }, { kind: 'pipe', x: -5, z: -5 }, { kind: 'pipe', x: 5, z: -5 },
      ],
    },
    mechanics: [{ type: 'crane', x: -18, z: -18, path: [[-14, -10], [-9, -5], [5, -5]], loads: ['pipe'], drops: [{ x: 5, z: -5 }, { x: -5, z: -5 }], first: 2, speed: 8 }],
  };
  change(level);
  return level;
}

describe('a Level with a crane', () => {
  test('is cleared by the Bot, which waits at the marks', () => {
    const { passed, runs } = proveLevel(physics, loadLevel(parseLevel(levelFile())), 11);

    expect(runs.map(({ result }) => result)).toEqual(Array.from({ length: 5 }, () => 'cleared'));
    expect(passed).toBe(true);
  });

  test('has settings that may be left out', () => {
    expect(parseLevel(levelFile()).mechanics).toMatchObject([{ corner: 4, warning: 2.5, pause: 1, height: 6, release: 3 }]);
  });

  test.each<[string, RegExp, (level: any) => void]>([
    ['a tower inside the Level', /mechanics\[0\]: its tower must stand beyond the edge/, ({ mechanics }) => Object.assign(mechanics[0], { x: -9, z: -9 })],
    ['a path that starts inside the Level', /path\[0\]: must be beyond the edge/, ({ mechanics }) => (mechanics[0].path[0] = [-10, -8])],
    ['a path beyond the reach of its jib', /path\[2\]: must be from 2.5 to 32 m/, ({ mechanics }) => Object.assign(mechanics[0], { x: -45 })],
    ['a drop off the path', /drops\[0\]: is not on the path/, ({ mechanics, layout }) => {
      mechanics[0].drops[0].z = -3;
      for (const placed of layout.placements) if (placed.x === 5) placed.z = -3;
    }],
    ['a drop without a load', /drops\[1\]: has no load/, ({ layout }) => layout.placements.splice(13, 1)],
    ['two drops in one place', /drops\[2\]: is less than 1 m/, ({ mechanics }) => mechanics[0].drops.push({ x: 4.5, z: -5 })],
    ['a kind that is not in the Level', /loads\[1\]: "plank" is not one of this Level's objects/, ({ mechanics }) => mechanics[0].loads.push('plank')],
    ['a kind that it never carries', /loads\[1\]: no "brick" is placed at one of the drops/, ({ mechanics }) => mechanics[0].loads.push('brick')],
    ['a kind that heats up', /loads\[0\]: "pipe" already belongs to another Mechanic/, ({ mechanics }) => mechanics.push({ type: 'heat', kinds: ['pipe'], first: 3, hot: 3, cool: 3, warning: 2 })],
    ['something where a load lands', /placements\[0\]: the "brick" is where a crane drops the "pipe"/, ({ layout }) => Object.assign(layout.placements[0], { x: 5, z: -5.8 })],
    ['something taller than the way of the loads', /placements\[15\]: the "mast" is taller than 6 m/, ({ objects, layout }) => {
      objects.mast = { shape: 'box', size: [1, 7, 1], material: 'metal' };
      layout.placements.push({ kind: 'mast', x: 0, z: -5 });
    }],
    ['a load that starts to fall above its way', /release: must be at most 6/, ({ mechanics }) => (mechanics[0].release = 7)],
    ['loads that would hang above the jib', /height: lifts the top of a load to 12 m/, ({ mechanics, objects }) => {
      objects.pipe.size[1] = 3;
      Object.assign(mechanics[0], { height: 9 });
    }],
    ['loads that would fall inside each other', /release: must be at least 3.5/, ({ objects }) => (objects.pipe.size[1] = 3.5)],
    ['loads that come too late', /mechanics\[0\]: drops its last load after/, ({ mechanics }) => (mechanics[0].first = 50)],
  ])('%s is refused', (_, problem, change) => {
    expect(() => parseLevel(levelFile(change))).toThrow(problem);
  });
});
