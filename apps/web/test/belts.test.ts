import { type LevelDraft, type LevelFile, loadPhysics, Simulation } from '@noshwick/simulation';
import { Uniform, Vector2, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { readBelts } from '../src/drafts/draft.ts';
import { Belts, type Conveyor, secondsBetween } from '../src/play/belts.ts';

const shape = { hole: new Uniform(new Vector3()), edge: new Uniform(new Vector2(20, 20)) };
const belt = (path: Conveyor['path'], changes: Partial<Conveyor> = {}): Conveyor => ({ type: 'conveyor', path, closed: false, corner: 3, width: 2.4, speed: 1.5, ...changes });
const LOOP = belt([[-9, -9], [9, -9], [9, 3], [-9, 3]], { closed: true });
const FEEDER = belt([[0, 12], [0, 3]]);

/** What a belt's shader is given. */
function uniformsOf(belts: Belts, index: number): Record<string, Uniform<number>> {
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' };
  belts.meshes[index]!.material.onBeforeCompile(shader as never, undefined as never);
  return shader.uniforms;
}

/** The first and third belts of a Level, after their switch has been used some number of times. */
const state = (isReversed: boolean, switched: number) => [0, 2].map((mechanic) => ({ mechanic, isReversed, switched }));

describe('belts', () => {
  test('are drawn only for conveyors, as wide as they are', () => {
    const mechanics: LevelFile['mechanics'] = [{ type: 'wind', direction: 0, strength: 1, gust: 1, calm: 0 }, belt([[-5, 0], [5, 0]])];
    const { meshes } = new Belts(mechanics, shape);

    expect(meshes).toHaveLength(1);
    meshes[0]!.geometry.computeBoundingBox();
    const { min, max } = meshes[0]!.geometry.boundingBox!;
    expect([max.x - min.x, max.z - min.z]).toEqual([10, expect.closeTo(2.4, 5)]);
    // Flat in the floor, so that the hole can pass beneath.
    expect(max.y).toBe(0);
  });

  test.each([[[LOOP, FEEDER]], [[FEEDER, LOOP]]])('one that another ends on is drawn over its end', (mechanics) => {
    const { meshes } = new Belts(mechanics, shape);

    expect(meshes[mechanics.indexOf(LOOP)]!.renderOrder).toBeGreaterThan(meshes[mechanics.indexOf(FEEDER)]!.renderOrder);
  });

  test('that a switch turns round point the other way, and so does the plate that they share, which lights up', () => {
    const plate = { switch: { x: 0, z: 6 } };
    const mechanics = [belt([[-5, 0], [5, 0]], plate), LOOP, belt([[-5, 10], [5, 10]], plate)];
    const belts = new Belts(mechanics, shape);
    // Three belts, and one plate for the two that share it.
    expect(belts.meshes).toHaveLength(4);
    const ways = () => [0, 1, 2].map((index) => uniformsOf(belts, index)['way']!.value);
    const { turned, lit } = uniformsOf(belts, 3) as Record<'turned' | 'lit', Uniform<number>>;

    belts.moveTo(1, state(false, 0));
    expect([ways(), turned.value, lit.value]).toEqual([[1, 1, 1], 1, 0]);
    belts.moveTo(2, state(true, 1));
    expect([ways(), turned.value, lit.value]).toEqual([[-1, 1, -1], -1, 1]);
    belts.moveTo(3, state(true, 1));
    expect([ways(), turned.value, lit.value]).toEqual([[-1, 1, -1], -1, 0]);
  });

  test('move as fast as what stands on them', async () => {
    const path: Conveyor['path'] = [[-9, -8], [9, -8]];
    const belts = new Belts([belt(path)], shape);
    const { travel } = uniformsOf(belts, 0) as { travel: Uniform<number> };
    const simulation = new Simulation(
      await loadPhysics(),
      { width: 40, depth: 40, timeLimit: 60, tierMass: [], targets: ['crate'], objects: [{ kind: 'crate', shape: 'box', size: [1, 1, 1], x: -7, z: -8 }], mechanics: [belt(path)] },
      1,
    );
    const steps = (count: number) => {
      for (let step = 0; step < count; step += 1) simulation.step();
      belts.moveTo(secondsBetween(simulation.state.tick, 1));
      return { x: simulation.state.objects[0]!.position[0], travel: travel.value };
    };
    const [before, after] = [steps(60), steps(20)];

    // A chevron is about a metre long, so in a third of a second it can't have gone by more than once.
    const chevrons = (after.travel - before.travel + 1) % 1;
    expect(chevrons * (belts.meshes[0]!.geometry.userData['dash'] / 3)).toBeCloseTo(after.x - before.x, 1);
  });
});

test('the editor draws each belt that is finished, with the settings that were left out', () => {
  const mechanics = [
    { type: 'conveyor', path: [[0, 0], [4, 0]], speed: 1 },
    { type: 'conveyor', path: [[0, 0]], speed: 1 },
    { type: 'conveyor', path: [[0, 0], [null, 0]], speed: 1 },
    { type: 'hide', under: ['bed'] },
  ] as unknown as LevelDraft['mechanics'];

  expect(readBelts({ mechanics } as LevelDraft)).toEqual([{ type: 'conveyor', path: [[0, 0], [4, 0]], speed: 1, closed: false, corner: 3, width: 2.4 }]);
});
