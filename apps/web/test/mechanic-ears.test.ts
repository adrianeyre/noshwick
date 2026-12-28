import { Bot, loadLevel, loadPhysics, Runner, Simulation } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { MechanicEars, type Noise } from '../src/play/mechanic-ears.ts';
import { readLevels } from './world-levels.ts';

const physics = await loadPhysics();
const levelOf = (world: string, name: string) => readLevels().find((level) => level.world === world && level.name === name)!.file;

/** Everything heard while the Bot plays for some seconds, or while the hole stays where it is. */
function hear(world: string, name: string, seconds: number, plays = true): Noise[] {
  const spec = loadLevel(levelOf(world, name));
  const simulation = new Simulation(physics, spec, 1);
  const runner = plays ? new Runner(simulation, new Bot(spec, 1)) : new Runner(simulation);
  const ears = new MechanicEars(levelOf(world, name));
  const heard: Noise[] = [];
  let last = simulation.state;
  for (let frame = 0; frame < seconds * 60 && simulation.state.result === 'playing'; frame += 1) {
    runner.advance(1 / 60, { x: 0, z: 0 });
    if (simulation.state !== last) heard.push(...ears.listen(simulation.state));
    last = simulation.state;
  }
  simulation.free();
  return heard;
}

describe('a Signature Mechanic that only moves things is heard', () => {
  test.each([['city', '5', 'honk'], ['farmyard', '2', 'startle'], ['supermarket', '2', 'topple']] as const)('in %s Level %s: %s', (world, name, noise) => {
    const heard = hear(world, name, 60);
    expect(new Set(heard)).toEqual(new Set([noise]));
    // Often enough to notice, and not all the time.
    expect(heard.length).toBeGreaterThanOrEqual(1);
    expect(heard.length).toBeLessThan(25);
  }, 60_000);

  test('and nothing of it in a World without one, or in a supermarket that nobody touches', () => {
    expect(hear('garden', '1', 10)).toEqual([]);
    expect(hear('supermarket', '2', 10, false)).toEqual([]);
  }, 60_000);
});
