import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import {
  cameraDistance,
  cameraOffset,
  dragToGround,
  FIELD_OF_VIEW,
  groundAt,
  hidesHole,
  holeBetween,
  holeLift,
  holeToFollow,
  moveCamera,
  overviewOf,
  poseBetween,
  smoothingShare,
} from '../src/play/view.ts';
import { box } from './scene.ts';

const PORTRAIT = 390 / 844;
const LANDSCAPE = 844 / 390;

describe('the camera', () => {
  test('keeps its angle and pulls back as the hole grows', () => {
    const [, near, nearSouth] = cameraOffset(cameraDistance(1, 1));
    const [, far, farSouth] = cameraOffset(cameraDistance(4.5, 1));

    expect(far).toBeGreaterThan(near * 3);
    expect(far / farSouth).toBeCloseTo(near / nearSouth);
  });

  test('stands further back in portrait and lifts the hole clear of a thumb', () => {
    expect(cameraDistance(1, PORTRAIT)).toBeGreaterThan(cameraDistance(1, LANDSCAPE));
    expect(holeLift(PORTRAIT)).toBeGreaterThan(holeLift(LANDSCAPE));
  });

  test('moves the same way at any frame rate', () => {
    // The share of the way that is left after one second.
    const at30 = (1 - smoothingShare(1 / 30, 0.25)) ** 30;
    const at120 = (1 - smoothingShare(1 / 120, 0.25)) ** 120;

    expect(at120).toBeCloseTo(at30);
  });
});

test('a sideways drag moves the hole half as far again as the finger', () => {
  // At this distance, the field of view shows exactly 2 m of a screen that is 800 pixels tall.
  const distance = 1 / Math.tan((20 * Math.PI) / 180);

  expect(dragToGround({ x: 400, y: 0 }, distance, 800).x).toBeCloseTo(1.5);
});

test.each([PORTRAIT, LANDSCAPE, 1])('a point of the screen is where the camera draws that place, when it is %f as wide as it is high', (aspect) => {
  const screen = { width: 800 * aspect, height: 800 };
  const view = { x: 3, z: -5, distance: 14 };
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, aspect);
  camera.setViewOffset(screen.width, screen.height, 0, holeLift(aspect) * screen.height, screen.width, screen.height);
  camera.position.set(view.x, 0, view.z).add(new Vector3(...cameraOffset(view.distance)));
  camera.lookAt(view.x, 0, view.z);
  camera.updateMatrixWorld();
  for (const [x, z] of [[3, -5], [5, -8], [1, -2]] as const) {
    const drawn = new Vector3(x, 0, z).project(camera);
    const found = groundAt(view, { x: ((drawn.x + 1) / 2) * screen.width, y: ((1 - drawn.y) / 2) * screen.height }, screen)!;
    expect(found.x).toBeCloseTo(x);
    expect(found.z).toBeCloseTo(z);
  }
});

describe('drawing between two steps', () => {
  test('puts the hole part of the way', () => {
    expect(holeBetween({ x: 0, z: 2, radius: 1 }, { x: 1, z: 4, radius: 2 }, 0.25)).toEqual({ x: 0.25, z: 2.5, radius: 1.25 });
  });

  test('puts an object part of the way, and part of the way round', () => {
    const position = new Vector3();
    const rotation = new Quaternion();
    const turned = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 1);

    poseBetween(
      { position: [0, 1, 0], rotation: [0, 0, 0, 1] },
      { position: [2, 1, -4], rotation: [turned.x, turned.y, turned.z, turned.w] },
      0.5,
      position,
      rotation,
    );

    expect(position.toArray()).toEqual([1, 1, -2]);
    expect(rotation.angleTo(new Quaternion())).toBeCloseTo(0.5);
  });
});

describe('fading', () => {
  const hole = { x: 0, z: 0, radius: 1 };
  const camera = cameraOffset(13);

  test('a tall object between the camera and the hole hides it', () => {
    expect(hidesHole(box([1, 4, 1], 0, 2), camera, hole)).toBe(true);
  });

  test('so does one that reaches over the near rim', () => {
    expect(hidesHole(box([1.7, 3, 1.7], 0, 1.4), camera, hole)).toBe(true);
  });

  test.each([
    { name: 'a tall object behind the hole', object: box([1, 4, 1], 0, -2) },
    { name: 'a tall object to one side', object: box([1, 4, 1], 4, 2) },
    { name: 'a low object in front', object: box([1, 1, 1], 0, 1.6) },
    { name: 'a tall object at the far rim, about to fall in', object: box([1.7, 3, 1.7], 0, -1.4) },
    { name: 'an object tipping in', object: box([1, 4, 1], 0, 0.5) },
    { name: 'an object that has fallen in', object: box([1, 4, 1], 0, 2, 'swallowed') },
  ])('$name does not hide it', ({ object }) => {
    expect(hidesHole(object, camera, hole)).toBe(false);
  });
});

describe('showing a Landmark', () => {
  const TOWER = [6, 16, 6] as const;
  const HOLE = { x: 0, z: 0, radius: 1 };

  /** Where a point is on the screen, from -1 to 1 across and up. */
  function onScreen(point: readonly [number, number, number], aspect: number) {
    const { x, z, distance } = overviewOf(TOWER, { x: 5, z: -20 }, HOLE, aspect);
    const camera = new PerspectiveCamera(FIELD_OF_VIEW, aspect, 0.1, 1000);
    const [ox, oy, oz] = cameraOffset(distance);
    camera.position.set(x + ox, oy, z + oz);
    camera.lookAt(x, 0, z);
    camera.updateMatrixWorld();
    return new Vector3(...point).project(camera);
  }

  test.each([0.46, 1, 1.78])('the hole and all of the Landmark are on a screen with an aspect of %s', (aspect) => {
    const corners = [2, 8].flatMap((x) => [-23, -17].flatMap((z) => [0, 16].map((y) => [x, y, z] as const)));
    for (const point of [...corners, [0, 0, 0] as const]) {
      const { x, y } = onScreen(point, aspect);
      expect(Math.abs(x)).toBeLessThan(1);
      expect(Math.abs(y)).toBeLessThan(1);
    }
  });
});

describe('the way of the camera', () => {
  const NEAR = { x: 0, z: 0, distance: 13 };
  /** The most that the camera moves in a frame, in metres, and where it is after some seconds. */
  const follow = (wanted: typeof NEAR, still: boolean, seconds = 6) => {
    let [view, most] = [NEAR, 0];
    for (let frame = 0; frame < seconds * 60; frame += 1) {
      const next = moveCamera(view, wanted, 1 / 60, still);
      most = Math.max(most, Math.abs(next.distance - view.distance));
      view = next;
    }
    return { most, view };
  };

  test('starts where it should be', () => {
    expect(moveCamera({ x: 0, z: 0, distance: 0 }, NEAR, 1 / 60, false)).toEqual(NEAR);
  });

  test('ends at the same view with reduced motion, and gets there slowly', () => {
    const wanted = { x: 1, z: 1, distance: 17 };
    const [usual, still] = [follow(wanted, false), follow(wanted, true)];
    for (const { view } of [usual, still]) {
      expect(view.x).toBeCloseTo(1, 1);
      expect(view.distance).toBeCloseTo(17, 1);
    }
    expect(still.most).toBeLessThan(usual.most / 3);
  });

  test('goes straight to where the next Wave of Endless starts with reduced motion, and otherwise follows the hole', () => {
    const hole = { x: 6, z: 2, radius: 3 };
    const refilling = { aim: { x: 1, z: 1 }, endless: { wave: 2, refill: { added: 12, share: 0 } } };
    expect(holeToFollow(refilling, hole, true)).toEqual({ x: 1, z: 1, radius: 1 });
    expect(holeToFollow(refilling, hole, false)).toBe(hole);
    expect(holeToFollow({ ...refilling, endless: { wave: 2, refill: null } }, hole, true)).toBe(hole);
    expect(holeToFollow({ ...refilling, endless: null }, hole, true)).toBe(hole);
  });

  test('cuts to a view that is far away with reduced motion, and otherwise flies there', () => {
    for (const wanted of [{ x: 0, z: -20, distance: 13 }, { x: 0, z: 0, distance: 40 }, { x: 0, z: 0, distance: 6 }]) {
      expect(moveCamera(NEAR, wanted, 1 / 60, true)).toEqual(wanted);
      expect(moveCamera(NEAR, wanted, 1 / 60, false)).not.toEqual(wanted);
    }
  });
});
