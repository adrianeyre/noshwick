import type { Bomb } from './obstacles.ts';
import type { PowerUp } from './power-ups.ts';
import { rotate, sinCos, type Quat, type Vec3 } from './vector.ts';

/** Something that has an effect when it is swallowed instead of adding mass. */
export type Pickup = Bomb | PowerUp;

export type Shape = 'box' | 'sphere' | 'cylinder';

export interface ObjectSpec {
  /** What it is, such as "cow". Targets are chosen and counted by kind. */
  readonly kind: string;
  readonly shape: Shape;
  /** Full width, height and depth in metres, before turning. A cylinder stands upright. */
  readonly size: Vec3;
  /** Where its centre starts along the ground, in metres from the middle of the Level. */
  readonly x: number;
  readonly z: number;
  /** Metres between the ground and its lowest point. 0 unless given. */
  readonly raised?: number;
  /** Lays it on its side, with its height along the x axis before turning. */
  readonly onItsSide?: boolean;
  /** Degrees turned about the vertical, or "random" to let the seed choose. 0 unless given. */
  readonly turn?: number | 'random';
  /** Set on bombs and Power-ups, which have no mass and are never Targets. */
  readonly pickup?: Pickup;
}

/** What a bomb or a Power-up is as an object. It stands on a flat base, so that it doesn't roll away. */
export function toPickupObject(pickup: Pickup): ObjectSpec {
  const { type, x, z, size } = pickup;
  return { kind: type, shape: 'cylinder', size: [size, size, size], x, z, pickup };
}

export interface Placement {
  readonly position: Vec3;
  readonly rotation: Quat;
  /** Half its extent along each of the Level's axes. */
  readonly halfExtents: Vec3;
}

/** Volume in cubic metres. Everything has the same density, so this is also its mass. Bombs and Power-ups give none. */
export function massOf({ shape, size: [width, height, depth], pickup }: ObjectSpec): number {
  if (pickup) return 0;
  if (shape === 'sphere') return (Math.PI / 6) * width * width * width;
  if (shape === 'cylinder') return (Math.PI / 4) * width * width * height;
  return width * height * depth;
}

/** Radius of the sphere around the object, however it is turned. */
export function boundingRadius({ shape, size: [width, height, depth] }: ObjectSpec): number {
  if (shape === 'sphere') return width / 2;
  if (shape === 'cylinder') return Math.sqrt(width * width + height * height) / 2;
  return Math.sqrt(width * width + height * height + depth * depth) / 2;
}

/** Half of how far the object reaches along one of the Level's axes, however it is turned. */
export function halfExtent({ shape, size: [width, height, depth] }: ObjectSpec, rotation: Quat, axis: 0 | 1 | 2): number {
  if (shape === 'sphere') return width / 2;
  const up = Math.abs(rotate([0, 1, 0], rotation)[axis]);
  if (shape === 'cylinder') return (up * height + Math.sqrt(Math.max(0, 1 - up * up)) * width) / 2;
  const across = Math.abs(rotate([1, 0, 0], rotation)[axis]);
  const along = Math.abs(rotate([0, 0, 1], rotation)[axis]);
  return (across * width + up * height + along * depth) / 2;
}

/** Works out where an object starts. Only a random turn uses the seed. */
export function placeObject(spec: ObjectSpec, random: () => number): Placement {
  const turn = spec.turn === 'random' ? random() * 360 : (spec.turn ?? 0);
  const [sin, cos] = sinCos(turn / 2);
  const half = Math.SQRT1_2;
  const rotation: Quat = spec.onItsSide ? [sin * half, sin * half, cos * half, cos * half] : [0, sin, 0, cos];

  const halfExtents: Vec3 = [halfExtent(spec, rotation, 0), halfExtent(spec, rotation, 1), halfExtent(spec, rotation, 2)];

  return { position: [spec.x, (spec.raised ?? 0) + halfExtents[1], spec.z], rotation, halfExtents };
}

/** Points near both ends of the object's longest side, in its own axes. */
export function longestSideEnds({ size: [width, height, depth] }: ObjectSpec): readonly [Vec3, Vec3] {
  const end: Vec3 =
    height >= width && height >= depth
      ? [0, height * 0.45, 0]
      : width >= depth
        ? [width * 0.45, 0, 0]
        : [0, 0, depth * 0.45];
  return [end, [-end[0], -end[1], -end[2]]];
}
