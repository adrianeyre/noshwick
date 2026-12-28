/** Right, up and forwards, as the Avatar is seen from behind: +x is its left, +y is up and +z is ahead of it. */
export type Direction = readonly [x: number, y: number, z: number];

/** The expressions that the part scripts make. */
export const EXPRESSIONS = ['blink', 'smile', 'open', 'frown', 'raise', 'worry', 'wide'] as const;
export type Expression = (typeof EXPRESSIONS)[number];

export interface ArmPose {
  /** Which way the upper arm and the forearm point. x is outwards for both arms. Any length. */
  readonly upper: Direction;
  readonly fore: Direction;
  /** Degrees that the hand turns about the forearm, and bends at the wrist towards its palm. */
  readonly roll: number;
  readonly bend: number;
  /** From 0 for a flat hand to 1 for a fist. */
  readonly curl: number;
  /** Degrees that the shoulder rises. */
  readonly shrug: number;
}

export interface LegPose {
  /** How far the foot is from where it stands, as a share of the leg's length. x is outwards for both legs. */
  readonly foot: Direction;
  /** Degrees that the toes point down. */
  readonly point: number;
  /** How far the knee turns outwards, from 0. */
  readonly splay: number;
}

/** Everything that the skeleton and the face can do. Angles are in degrees, and all of it can be blended. */
export interface Pose {
  /** How far the hips are from where they stand, as a share of the leg's length. The feet stay where they are. */
  readonly hips: Direction;
  /** Turns the whole body about the hips: forwards, to its left, and over to its right. */
  readonly body: Direction;
  /** The same for the back only, and for the head. */
  readonly back: Direction;
  readonly head: Direction;
  /** Moves the whole Avatar up, as a share of the leg's length. */
  readonly jump: number;
  readonly left: ArmPose;
  readonly right: ArmPose;
  readonly leftLeg: LegPose;
  readonly rightLeg: LegPose;
  /** Where the eyes look: to its left, and up. */
  readonly gaze: readonly [number, number];
  readonly face: Readonly<Record<Expression, number>>;
}

type Blendable = number | readonly number[] | { readonly [key: string]: Blendable };

function mix(a: Blendable, b: Blendable, share: number): Blendable {
  if (typeof a === 'number') return a + ((b as number) - a) * share;
  if (Array.isArray(a)) return a.map((value: number, index) => value + ((b as readonly number[])[index]! - value) * share);
  const [from, to] = [a, b] as [Record<string, Blendable>, Record<string, Blendable>];
  return Object.fromEntries(Object.entries(from).map(([key, value]) => [key, mix(value, to[key]!, share)]));
}

/** Part of the way from one pose to another. */
export function blend(from: Pose, to: Pose, share: number): Pose {
  if (share <= 0) return from;
  if (share >= 1) return to;
  return mix(from as unknown as Blendable, to as unknown as Blendable, share) as unknown as Pose;
}

/** Starts and ends gently, from 0 to 1. */
export function ease(share: number): number {
  const t = Math.min(1, Math.max(0, share));
  return t * t * (3 - 2 * t);
}
