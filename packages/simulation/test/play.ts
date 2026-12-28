import { loadPhysics, Simulation, TICKS_PER_SECOND, type ConveyorSettings, type LevelSpec, type ObjectSpec, type Spot } from '../src/index.ts';

export const physics = await loadPhysics();

export const CUBE: ObjectSpec = { kind: 'crate', shape: 'box', size: [1.1, 1.1, 1.1], x: 0, z: -5 };
/** Mass of the cube above. */
export const CUBE_MASS = 1.1 * 1.1 * 1.1;
/** A Target far from everything, for Levels that shouldn't be cleared. */
const FAR_TARGET: ObjectSpec = { kind: 'far target', shape: 'box', size: [0.5, 0.5, 0.5], x: 18, z: 18 };

/** A Level of the given objects that carries on until time runs out. */
export function openLevel(objects: readonly ObjectSpec[], level: Partial<LevelSpec> = {}): LevelSpec {
  return {
    width: 40,
    depth: 40,
    timeLimit: 90,
    objects: [...objects, FAR_TARGET],
    targets: [FAR_TARGET.kind],
    tierMass: [],
    ...level,
  };
}

export function start(level: LevelSpec, seed = 1, options?: { readonly relaxed?: boolean }): Simulation {
  return new Simulation(physics, level, seed, options);
}

/** Drags the hole evenly by a distance over some seconds. */
export function drag(simulation: Simulation, x: number, z: number, seconds: number, each = () => {}): void {
  const ticks = Math.round(seconds * TICKS_PER_SECOND);
  for (let index = 0; index < ticks; index += 1) {
    simulation.step({ x: x / ticks, z: z / ticks });
    each();
  }
}

export function wait(simulation: Simulation, seconds: number, each = () => {}): void {
  drag(simulation, 0, 0, seconds, each);
}

/** Objects swallowed so far. */
export function swallowed({ state }: Simulation): number {
  return state.objects.filter(({ phase }) => phase === 'swallowed').length;
}

/** A belt through some points, from the first to the last. */
export function belt(path: readonly Spot[], settings: Partial<Omit<ConveyorSettings, 'type' | 'path'>> = {}): ConveyorSettings {
  return { type: 'conveyor', path: path.map(([x, z]) => [x, z]), closed: false, corner: 3, width: 3, speed: 1, ...settings };
}
