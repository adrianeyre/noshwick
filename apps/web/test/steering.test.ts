import { describe, expect, test } from 'vitest';
import { isSteeringKey, readStick, Steering } from '../src/play/steering.ts';

const SPEED = 8;

/** How far some input drags the hole in half a second. */
function steer(prepare: (steering: Steering) => void) {
  const steering = new Steering();
  prepare(steering);
  return steering.take(0.5, SPEED);
}

describe('speed', () => {
  test.each([
    ['an arrow key', (steering: Steering) => steering.press('ArrowRight')],
    ['WASD', (steering: Steering) => steering.press('KeyD')],
    ['a gamepad stick', (steering: Steering) => (steering.stick = readStick(1, 0))],
    [
      'all of them at once',
      (steering: Steering) => {
        steering.press('ArrowRight');
        steering.press('KeyD');
        steering.stick = readStick(1, 0);
      },
    ],
  ])('%s steers at top speed', (_, prepare) => {
    expect(steer(prepare)).toEqual({ x: 4, z: 0 });
  });

  test('two keys steer diagonally, and no faster', () => {
    const { x, z } = steer((steering) => ['KeyW', 'KeyA'].forEach((key) => steering.press(key)));

    expect(x).toBeCloseTo(z);
    expect(x).toBeLessThan(0);
    expect(Math.hypot(x, z)).toBeCloseTo(4);
  });

  test('opposite keys cancel out', () => {
    expect(steer((steering) => ['ArrowUp', 'KeyS'].forEach((key) => steering.press(key)))).toEqual({ x: 0, z: 0 });
  });
});

describe('a gamepad stick', () => {
  test('does nothing near its middle', () => {
    expect(readStick(0.1, -0.1)).toEqual({ x: 0, z: 0 });
  });

  test('steers slower when it is tilted less', () => {
    const half = readStick(0, 0.5).z;

    expect(half).toBeGreaterThan(0.3);
    expect(half).toBeLessThan(0.7);
  });

  test('reaches top speed in every direction, even when it stops short of the edge', () => {
    expect(readStick(0, -0.92).z).toBe(-1);
    const { x, z } = readStick(0.67, 0.67);
    expect(Math.hypot(x, z)).toBeCloseTo(1);
  });
});

test('drags add up until the next frame, and apply once', () => {
  const steering = new Steering();
  steering.drag(1, 2);
  steering.drag(0.5, -1);

  expect(steering.take(0.1, SPEED)).toEqual({ x: 1.5, z: 1 });
  expect(steering.take(0.1, SPEED)).toEqual({ x: 0, z: 0 });
});

test('input can change between one frame and the next', () => {
  const steering = new Steering();
  steering.press('ArrowRight');
  steering.release('ArrowRight');
  steering.drag(0, 1);
  expect(steering.take(0.5, SPEED)).toEqual({ x: 0, z: 1 });

  steering.stick = readStick(-1, 0);
  expect(steering.take(0.5, SPEED)).toEqual({ x: -4, z: 0 });
});

test('letting go stops everything', () => {
  const steering = new Steering();
  steering.press('KeyW');
  steering.drag(3, 3);
  steering.stick = readStick(1, 1);

  steering.letGo();

  expect(steering.take(0.5, SPEED)).toEqual({ x: 0, z: 0 });
});

const takeAt = (sensitivity: number, prepare: (steering: Steering) => void) => steer((steering) => {
  steering.sensitivity = sensitivity;
  prepare(steering);
});

describe('sensitivity', () => {
  test('changes how far a drag goes', () => {
    expect([0.5, 1, 2].map((sensitivity) => takeAt(sensitivity, (steering) => steering.drag(3, -1)))).toEqual([{ x: 1.5, z: -0.5 }, { x: 3, z: -1 }, { x: 6, z: -2 }]);
  });

  test('slows keys down, but never takes them above top speed', () => {
    expect([0.5, 1, 2].map((sensitivity) => takeAt(sensitivity, (steering) => steering.press('KeyD')).x)).toEqual([2, 4, 4]);
  });

  test('stays when everything is let go', () => {
    const steering = new Steering();
    steering.sensitivity = 2;
    steering.letGo();
    steering.drag(1, 0);
    expect(steering.take(0.1, SPEED).x).toBe(2);
  });
});

describe('a tapped place', () => {
  test('is reached at the speed of a key, and not passed', () => {
    const steering = new Steering();
    steering.headFor(3, -4);
    const first = steering.take(0.5, SPEED);
    expect(first.x).toBeCloseTo(2.4);
    expect(first.z).toBeCloseTo(-3.2);
    const second = steering.take(0.5, SPEED);
    expect(second.x).toBeCloseTo(0.6);
    expect(second.z).toBeCloseTo(-0.8);
    expect(steering.take(0.5, SPEED)).toEqual({ x: 0, z: 0 });
  });

  test('is forgotten as soon as the player steers in another way', () => {
    const steering = new Steering();
    steering.headFor(10, 0);
    steering.press('ArrowUp');
    expect(steering.take(0.5, SPEED)).toEqual({ x: 0, z: -4 });
    steering.release('ArrowUp');
    expect(steering.take(0.5, SPEED)).toEqual({ x: 0, z: 0 });
  });
});

test('only the arrow keys steer when letters are turned off', () => {
  expect(['KeyW', 'ArrowUp', 'KeyQ'].map((code) => isSteeringKey(code))).toEqual([true, true, false]);
  expect(['KeyW', 'ArrowUp', 'KeyQ'].map((code) => isSteeringKey(code, false))).toEqual([false, true, false]);
});
