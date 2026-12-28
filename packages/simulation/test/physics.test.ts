import { expect, test } from 'vitest';
import { loadPhysics } from '../src/physics.ts';

test('opening a second Level while the engine is still starting does not start it again', async () => {
  const [first, second] = [loadPhysics(), loadPhysics()];

  expect(second).toBe(first);
  // Works after both, which it would not if the second had replaced the memory of the first.
  const physics = await first;
  const world = new physics.World({ x: 0, y: 0, z: 0 });
  const body = world.createRigidBody(physics.RigidBodyDesc.dynamic());
  await second;
  body.setTranslation({ x: 1, y: 2, z: 3 }, true);
  expect(body.translation()).toEqual({ x: 1, y: 2, z: 3 });
  world.free();
});
