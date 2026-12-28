import type { GameSounds } from '../src/play/game.ts';
import type { Material, ObjectState, Vec3 } from '@noshwick/simulation';

/** An upright box standing on the ground, as the simulation describes it. */
export function box(size: Vec3, x: number, z: number, phase: ObjectState['phase'] = 'standing'): ObjectState {
  const position = [x, size[1] / 2, z] as const;
  const rotation = [0, 0, 0, 1] as const;
  return { spec: { kind: 'box', shape: 'box', size, x, z }, position, rotation, previous: { position, rotation }, phase, returns: false, isHidden: false, isCarried: false };
}

const nothing = () => {};
export const SILENT: GameSounds = {
  swallow: nothing, reachTier: nothing, ringBell: nothing, heatUp: nothing, sizzle: nothing, burn: nothing, spray: nothing, turnTide: nothing, breakWave: nothing, switchBelt: nothing, haunt: nothing, slide: nothing, clear: nothing, fail: nothing, bomb: nothing, block: nothing, collectPowerUp: nothing, openGate: nothing, mistake: nothing, reveal: nothing, warnOfLoad: nothing, land: nothing, honk: nothing, startle: nothing, topple: nothing,
};

/** The contents of a small Level file with a cube for every place given, all of them Targets. */
export function cubes(places: readonly (readonly [x: number, z: number])[], timeLimit = 30, material: Material = 'wood') {
  return {
    version: 1,
    world: 'testing ground',
    seed: 1,
    timeLimit,
    tierMass: [1.2],
    objects: { cube: { shape: 'box', size: [1.1, 1.1, 1.1], material } },
    targets: ['cube'],
    layout: { width: 40, depth: 40, placements: places.map(([x, z]) => ({ kind: 'cube', x, z })) },
  };
}
