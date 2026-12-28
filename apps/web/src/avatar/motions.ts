import { type ArmPose, blend, type Direction, ease, type Expression, type LegPose, type Pose } from './pose.ts';

/** How it stays when nothing happens: standing on the ground, or floating beside the hole. */
export type Stance = 'idle' | 'hover';
export type Gesture = 'happy' | 'surprised' | 'celebrate' | 'disappointed';
export type Motion = Stance | Gesture;
export const MOTIONS: readonly Motion[] = ['idle', 'hover', 'happy', 'surprised', 'celebrate', 'disappointed'];

/** Seconds that a gesture lasts, unless it is held. Each also repeats without a jump after this long. */
export const LENGTHS: Readonly<Record<Gesture, number>> = { happy: 1.6, surprised: 1.5, celebrate: 3.2, disappointed: 4 };
/** Seconds to change from one motion to another. */
const CHANGE = 0.28;
const RETURN = 0.5;
/** The moment of each gesture that shows it best without movement. */
const STILL = 0.3;

const wave = (time: number, period: number, start = 0) => Math.sin(((time / period) + start) * 2 * Math.PI);
/** Hops up and lands again, once in each period, and stays down for `rest` of it. */
function hop(time: number, period: number, rest = 0): number {
  const share = ((time / period) % 1) / (1 - rest);
  return share >= 1 ? 0 : 4 * share * (1 - share);
}

function face(expressions: Partial<Record<Expression, number>>): Pose['face'] {
  return { blink: 0, smile: 0, open: 0, frown: 0, raise: 0, worry: 0, wide: 0, ...expressions };
}

function arm(upper: Direction, fore: Direction, rest: Partial<ArmPose> = {}): ArmPose {
  return { upper, fore, roll: 0, bend: 0, curl: 0.25, shrug: 0, ...rest };
}

const PLANTED: LegPose = { foot: [0, 0, 0], point: 0, splay: 0.1 };

/** Breathes, moves its weight from foot to foot and looks around. Its feet never leave their places. */
function idle(time: number): Pose {
  const breath = wave(time, 3.4);
  const sway = wave(time, 9.2);
  const look = ease(wave(time, 7.3, 0.1) * 2) - ease(wave(time, 11.9, 0.55) * 2);
  const hang = (side: number) =>
    arm([0.5 + breath * 0.012, -0.86, 0.02 + side * sway * 0.03], [0.36, -0.86, 0.34 + breath * 0.02], { roll: 38, bend: 8, curl: 0.3, shrug: breath * 1.5 });
  return {
    hips: [sway * 0.045, -0.022 - Math.abs(sway) * 0.006, 0],
    body: [0, 0, -sway * 1.2],
    back: [1 + breath * 1.1, look * 3, sway * 3],
    head: [-1 - breath * 0.7, look * 13, -sway * 2 + look * 2],
    jump: 0,
    left: hang(1),
    right: hang(-1),
    leftLeg: PLANTED,
    rightLeg: PLANTED,
    gaze: [look * 9, 0],
    face: face({ smile: 0.42, raise: 0.12 }),
  };
}

/** Floats, with its legs hanging loosely behind it and its arms out for balance. */
function hover(time: number): Pose {
  const bob = wave(time, 2.6);
  const late = wave(time, 2.6, -0.16);
  const drift = wave(time, 5.2);
  const balance = (side: number) =>
    arm([0.82, -0.5 - late * 0.09, 0.12 + side * drift * 0.05], [0.68, -0.52 - late * 0.12, 0.42], { roll: 12, bend: -4 - late * 5, curl: 0.18, shrug: 2 - late * 2 });
  const dangle = (lift: number, back: number, side: number): LegPose => ({
    foot: [0.02, lift + late * 0.012, back + side * drift * 0.035 - late * 0.012],
    point: 26 + late * 5,
    splay: 0.12,
  });
  return {
    hips: [0, 0, 0],
    body: [5 + late * 1.5, drift * 3, drift * 1.6],
    back: [-1 + bob * 1.2, 0, -drift * 1.2],
    head: [-3 - late * 1.5, 0, -drift * 1.5],
    jump: 0.045 * bob,
    left: balance(1),
    right: balance(-1),
    leftLeg: dangle(0.1, -0.12, 1),
    rightLeg: dangle(0.17, -0.2, -1),
    gaze: [0, 0],
    face: face({ smile: 0.5, raise: 0.18 }),
  };
}

/** Bounces twice, with both fists up in front of it. */
function happy(time: number, stance: Pose): Pose {
  const up = hop(time, 0.8, 0.25);
  const sway = wave(time, 1.6);
  const pump = (side: number) =>
    arm([0.72, -0.42 + up * 0.22, 0.42], [0.2 + sway * side * 0.06, 0.8, 0.5], { roll: -20, curl: 0.95, shrug: 4 + up * 5 });
  return {
    ...stance,
    hips: [sway * 0.03, -0.075 * (1 - up), 0],
    back: [3 - up * 5, sway * 4, sway * 3],
    head: [-5 + up * 3, sway * 5, -sway * 7],
    jump: stance.jump + up * 0.13,
    left: pump(1),
    right: pump(-1),
    face: face({ smile: 1, open: 0.28, raise: 0.55 }),
  };
}

/** Starts back with open hands and wide eyes. */
function surprised(time: number, stance: Pose): Pose {
  const start = hop(time, 0.45) * (time % LENGTHS.surprised < 0.45 ? 1 : 0);
  const shake = Math.sin(time * 38) * Math.exp(-time * 3.2);
  const hand = arm([0.82, -0.3 + shake * 0.03, 0.3], [0.42, 0.62, 0.62], { roll: -12, bend: -18, curl: 0.03, shrug: 12 });
  return {
    ...stance,
    hips: [0, -0.02, -0.03],
    back: [-9, 0, 0],
    head: [-5, shake * 3, 0],
    jump: stance.jump + start * 0.1,
    left: hand,
    right: hand,
    gaze: [0, 0],
    face: face({ wide: 1, open: 0.85, raise: 1 }),
  };
}

/** Jumps for joy with its arms up. */
function celebrate(time: number, stance: Pose): Pose {
  const up = hop(time, 0.8, 0.3);
  const side = Math.floor(time / 0.8) % 2 === 0 ? 1 : -1;
  const sway = wave(time, 1.6);
  const cheer = (which: number) =>
    arm([0.84, 0.36 + up * 0.14, 0.18], [0.5 + wave(time, 0.8, 0.2) * 0.1 * which, 0.82, 0.18], { roll: -10, curl: 0.9 - up * 0.65, shrug: 13 + up * 3 });
  const kick = (which: number, leg: LegPose): LegPose => ({
    foot: [leg.foot[0] + up * 0.05, leg.foot[1] + up * (which === side ? 0.16 : 0.06), leg.foot[2] - up * (which === side ? 0.1 : 0.03)],
    point: leg.point + up * 28,
    splay: leg.splay + up * 0.25,
  });
  return {
    ...stance,
    hips: [0, -0.13 * (1 - up) ** 1.5, 0],
    body: [stance.body[0], sway * 9, up * side * 4],
    back: [4 - up * 10, 0, -up * side * 4],
    head: [-9 - up * 4, 0, sway * 6],
    jump: stance.jump + up * 0.32,
    left: cheer(1),
    right: cheer(-1),
    leftLeg: kick(1, stance.leftLeg),
    rightLeg: kick(-1, stance.rightLeg),
    face: face({ smile: 1, open: 0.6, raise: 0.7 }),
  };
}

/** Droops, sighs and shakes its head. */
function disappointed(time: number, stance: Pose): Pose {
  const sigh = wave(time, 4, -0.25);
  const shake = wave(time, 1) * ease(wave(time, 4, -0.1) * 2);
  const droop = arm([0.44, -0.9, 0.12], [0.3, -0.9, 0.3], { roll: 34, bend: 14, curl: 0.35, shrug: -6 + sigh * 3 });
  return {
    ...stance,
    hips: [0, -0.05, -0.02],
    back: [13 - sigh * 3, 0, 0],
    head: [17 - sigh * 3, shake * 11, 3],
    left: droop,
    right: droop,
    gaze: [shake * 4, -9],
    face: face({ frown: 1, worry: 0.95, blink: 0.28 }),
  };
}

/**
 * The same pose with something in the right hand. The forearm points ahead and moves less than an empty one, because what
 * it holds stands up from the fist, and would swing into the head if the forearm went up beside it. The hand turns more the
 * higher the arm is, which keeps it upright and a little away from the head.
 */
export function carry(pose: Pose): Pose {
  const { upper, fore, shrug } = pose.right;
  const [lift, rise] = [upper, fore].map((way) => way[1] / Math.hypot(...way)) as [number, number];
  return { ...pose, right: { upper, fore: [0.42, 0.1 + 0.26 * rise + 0.012 * shrug, 0.9], roll: -76 - 40 * lift + 45 * Math.max(0, -0.5 - lift), bend: 0, curl: 0.94, shrug } };
}

const STANCES = { idle, hover };
const GESTURES = { happy, surprised, celebrate, disappointed };

/** When the eyes close, at uneven times, for about a seventh of a second. */
function blinking(time: number): number {
  const turn = Math.floor(time / 3.1);
  const start = 0.6 + ((turn * 0.618) % 1) * 2;
  const share = (time - turn * 3.1 - start) / 0.17;
  return share > 0 && share < 1 ? Math.sin(share * Math.PI) ** 0.6 : 0;
}

export function isGesture(motion: Motion): motion is Gesture {
  return motion in GESTURES;
}

/** The pose at a moment of a motion. A gesture is made from a stance, which `since` counts the seconds of. */
export function poseAt(motion: Motion, time: number, stance: Stance = 'idle', since = time): Pose {
  if (!isGesture(motion)) return STANCES[motion](time);
  return GESTURES[motion](time % LENGTHS[motion], STANCES[stance](since));
}

/** Moves an Avatar from one motion to the next without a jump. */
export class Performer {
  readonly #stance: Stance;
  #time = 0;
  #gesture: { readonly name: Gesture; readonly length: number; time: number } | null = null;
  /** What it was doing before, which fades away. */
  #before: Pose;
  #pose: Pose;
  #fade = { time: 0, length: CHANGE };
  readonly #still: boolean;

  /** `still` holds one pose of each motion, for players who prefer less movement. */
  constructor(stance: Stance, still = false) {
    this.#stance = stance;
    this.#still = still;
    this.#pose = poseAt(stance, 0);
    this.#before = this.#pose;
  }

  get gesture(): Gesture | null {
    return this.#gesture?.name ?? null;
  }

  /** Starts a gesture, instead of any other. One that is held repeats until the next, or until `stop`. */
  perform(name: Gesture, held = false, length = LENGTHS[name]): void {
    this.#change({ name, time: 0, length: held ? Infinity : length }, CHANGE);
  }

  stop(): void {
    if (this.#gesture) this.#change(null, RETURN);
  }

  #change(gesture: { name: Gesture; length: number; time: number } | null, length: number): void {
    this.#gesture = gesture;
    this.#before = this.#pose;
    this.#fade = { time: 0, length };
  }

  /** Plays on, and returns the pose to show. */
  advance(seconds: number): Pose {
    this.#time += seconds;
    this.#fade.time += seconds;
    const gesture = this.#gesture;
    if (gesture) {
      gesture.time += seconds;
      if (gesture.time >= gesture.length) this.#change(null, RETURN);
    }
    const [now, since] = this.#still ? [STILL, 0] : [this.#gesture?.time ?? 0, this.#time];
    const next = this.#gesture ? poseAt(this.#gesture.name, now, this.#stance, since) : poseAt(this.#stance, since);
    this.#pose = blend(this.#before, next, ease(this.#fade.time / this.#fade.length));
    return withBlinks(this.#pose, this.#time);
  }
}

export function withBlinks(pose: Pose, time: number): Pose {
  const blink = Math.max(pose.face.blink, blinking(time) * (1 - pose.face.wide));
  return { ...pose, face: { ...pose.face, blink } };
}
