import { Matrix4, Quaternion, Vector3 } from 'three';
import type { FittedBone, PartMesh } from './fit.ts';
import type { ArmPose, Direction, LegPose, Pose } from './pose.ts';

/** Loose cloth moves in steps of this many seconds, however fast frames come. */
const STEP = 1 / 60;
/** More than this in one frame, as after a pause, is left out. */
const MOST_STEPS = 5;
/** The share of a full turn about its own length that the upper arm makes to face the elbow. The shoulder's skin can't twist further. */
const ARM_ROLL = 0.55;
/** Metres that cloth keeps from a leg, beyond the leg's own size. */
const CLEARANCE = 0.012;

const AHEAD = new Vector3(0, 0, 1);
const UP = new Vector3(0, 1, 0);
const SIDES = ['l', 'r'] as const;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** A capsule that loose cloth stays outside of. */
interface Limb {
  readonly from: number;
  readonly to: number;
  readonly radius: number;
  readonly of: 'legs' | 'body';
}

interface Joint {
  readonly name: string;
  readonly parent: number;
  /** From the parent's place to this one, at rest. */
  readonly offset: Vector3;
  readonly rest: Vector3;
  /** Now, in the Avatar's own space. */
  readonly place: Vector3;
  readonly turn: Quaternion;
  /** Relative to the parent, for three.js. */
  readonly local: Quaternion;
}

interface Swinging {
  readonly joint: number;
  /** From the joint to the end of this bone, at rest. */
  readonly axis: Vector3;
  readonly length: number;
  readonly pull: number;
  readonly drag: number;
  readonly gravity: number;
  /** How near the end of the bone may come to each limb. It is never kept further away than it is at rest. */
  readonly limits: readonly { readonly limb: Limb; readonly radius: number }[];
  readonly end: Vector3;
  readonly before: Vector3;
}

const a = new Vector3();
const b = new Vector3();
const c = new Vector3();
const inverse = new Quaternion();
const extra = new Quaternion();
const basis = new Matrix4();

function alignment(along: Vector3, towards: Vector3): Quaternion {
  const x = along.clone().normalize();
  const z = towards.clone().addScaledVector(x, -towards.dot(x)).normalize();
  const y = new Vector3().crossVectors(z, x);
  return new Quaternion().setFromRotationMatrix(basis.makeBasis(x, y, z));
}

/** Turns one pair of directions into another: the first exactly, and the second as nearly as possible. */
function aim(restAlong: Vector3, restTowards: Vector3, along: Vector3, towards: Vector3): Quaternion {
  return alignment(along, towards).multiply(alignment(restAlong, restTowards).invert());
}

/** The point of a line that is nearest to another point, as a share of its length. */
function nearestShare(point: Vector3, from: Vector3, to: Vector3): number {
  b.subVectors(to, from);
  return Math.min(1, Math.max(0, a.subVectors(point, from).dot(b) / b.lengthSq()));
}

/** Poses the bones, and lets those of loose cloth swing. It knows nothing about how the Avatar is drawn. */
export class AvatarSkeleton {
  readonly joints: readonly Joint[];
  readonly #numbers: ReadonlyMap<string, number>;
  readonly #swinging: readonly Swinging[];
  readonly #curls: readonly { readonly joint: number; readonly axis: Vector3; readonly share: number }[];
  readonly #legLength: number;
  #left = 0;
  #settled = false;

  /** `skin` is what the size of the legs and body is measured from, already in its shape. */
  constructor(bones: readonly FittedBone[], skin: { readonly position: Float32Array } & Pick<PartMesh, 'joints' | 'weights'>) {
    this.#numbers = new Map(bones.map(({ name }, index) => [name, index]));
    this.joints = bones.map(({ name, parent, at }) => {
      const above = parent === null ? -1 : this.#number(parent);
      const rest = new Vector3(...at);
      const offset = above < 0 ? rest.clone() : rest.clone().sub(new Vector3(...bones[above]!.at));
      return { name, parent: above, offset, rest, place: rest.clone(), turn: new Quaternion(), local: new Quaternion() };
    });
    this.#legLength = this.#rest('thigh-l').distanceTo(this.#rest('shin-l')) + this.#rest('shin-l').distanceTo(this.#rest('foot-l'));
    this.#curls = this.#findCurls();
    const limbs = this.#measureLimbs(skin);
    this.#swinging = bones.flatMap((bone, joint) => {
      if (!bone.spring) return [];
      const child = bones.find(({ parent }) => parent === bone.name);
      const end = new Vector3(...(child?.at ?? bone.tip ?? bone.at));
      const axis = end.clone().sub(new Vector3(...bone.at));
      const { hits, stiffness, drag, gravity, radius } = bone.spring;
      const limits = limbs
        .filter(({ of }) => of === hits || (hits === 'body' && of === 'legs'))
        .map((limb) => {
          const [from, to] = [this.joints[limb.from]!.rest, this.joints[limb.to]!.rest];
          const away = end.distanceTo(c.lerpVectors(from, to, nearestShare(end, from, to)));
          return { limb, radius: Math.min(limb.radius + radius + CLEARANCE, away * 0.97) };
        });
      return [{ joint, axis, length: axis.length(), pull: 1 - Math.exp(-stiffness * 14 * STEP), drag, gravity, limits, end, before: end.clone() }];
    });
  }

  #number(name: string): number {
    const number = this.#numbers.get(name);
    if (number === undefined) throw new Error(`The skeleton has no bone called "${name}"`);
    return number;
  }

  #rest(name: string): Vector3 {
    return this.joints[this.#number(name)]!.rest;
  }

  /** Where a bone is now, in the Avatar's own space. */
  placeOf(name: string): Vector3 {
    return this.joints[this.#number(name)]!.place;
  }

  turnOf(name: string): Quaternion {
    return this.joints[this.#number(name)]!.turn;
  }

  /** How thick the legs and body are around their bones, measured from the points that follow each of them. */
  #measureLimbs({ position, joints, weights }: { readonly position: Float32Array } & Pick<PartMesh, 'joints' | 'weights'>): Limb[] {
    const limb = (from: string, to: string, of: Limb['of']): Limb => {
      const [start, end] = [this.#rest(from), this.#rest(to)];
      const number = this.#number(from);
      const distances: number[] = [];
      for (let point = 0; point < position.length / 3; point += 1) {
        const mine = [0, 1, 2, 3].some((slot) => joints[point * 4 + slot] === number && weights[point * 4 + slot]! > 0.6);
        if (!mine) continue;
        const place = new Vector3().fromArray(position, point * 3);
        const share = nearestShare(place, start, end);
        // Beyond either end is another limb.
        if (share > 0.1 && share < 0.95) distances.push(place.distanceTo(c.lerpVectors(start, end, share)));
      }
      distances.sort((first, second) => first - second);
      return { from: number, to: this.#number(to), radius: distances[Math.floor(distances.length * 0.85)] ?? 0.05, of };
    };
    return [
      ...SIDES.flatMap((side) => [limb(`thigh-${side}`, `shin-${side}`, 'legs'), limb(`shin-${side}`, `foot-${side}`, 'legs'), limb(`foot-${side}`, `toes-${side}`, 'legs')]),
      limb('spine', 'ribs', 'body'),
    ];
  }

  /** The way that each finger bends towards its palm. */
  #findCurls() {
    return SIDES.flatMap((side) =>
      [1, 2, 3, 4, 5].flatMap((finger) => {
        const along = this.#rest(`tip${finger}-${side}`).clone().sub(this.#rest(`finger${finger}-${side}`)).normalize();
        const across = this.#rest(`finger2-${side}`).clone().sub(this.#rest(`finger5-${side}`));
        const axis = finger === 1 ? this.#rest(`finger3-${side}`).clone().sub(this.#rest(`hand-${side}`)) : across;
        axis.addScaledVector(along, -axis.dot(along)).normalize();
        // At rest the palms face forwards and down.
        if (new Vector3().crossVectors(axis, along).dot(new Vector3(0, -0.6, 1)) < 0) axis.negate();
        const share = finger === 1 ? 0.45 : 1;
        return [
          { joint: this.#number(`finger${finger}-${side}`), axis, share },
          { joint: this.#number(`tip${finger}-${side}`), axis, share: share * 1.1 },
        ];
      }),
    );
  }

  /** Takes a pose at once. Loose cloth stays where it was until `swing`. */
  pose(pose: Pose): void {
    const leg = this.#legLength;
    for (const { local } of this.joints) local.identity();
    const [pitch, yaw, roll] = pose.body;
    this.#bend('hips', pitch, yaw, roll);
    for (const [name, share] of [['spine', 0.4], ['chest', 0.35], ['ribs', 0.25]] as const) {
      this.#bend(name, pose.back[0] * share, pose.back[1] * share, pose.back[2] * share);
    }
    for (const [name, share] of [['neck', 0.4], ['head', 0.6]] as const) {
      this.#bend(name, pose.head[0] * share, pose.head[1] * share, pose.head[2] * share);
    }
    for (const side of SIDES) this.#bend(`eye-${side}`, -pose.gaze[1], pose.gaze[0], 0);
    this.#bend('shoulder-l', 0, 0, -pose.left.shrug);
    this.#bend('shoulder-r', 0, 0, pose.right.shrug);

    const hips = this.joints[0]!;
    hips.place.set(...pose.hips).multiplyScalar(leg).add(hips.rest);
    hips.place.y += pose.jump * leg;
    this.#follow();
    this.#poseArm('l', pose.left);
    this.#poseArm('r', pose.right);
    this.#poseLeg('l', pose.leftLeg, pose.jump * leg);
    this.#poseLeg('r', pose.rightLeg, pose.jump * leg);
    for (const { joint, axis, share } of this.#curls) {
      const curl = this.joints[joint]!.name.endsWith('l') ? pose.left.curl : pose.right.curl;
      this.joints[joint]!.local.setFromAxisAngle(axis, curl * share * 1.35);
    }
    this.#follow();
  }

  #bend(name: string, pitch: number, yaw: number, roll: number): void {
    const { local } = this.joints[this.#number(name)]!;
    local.setFromAxisAngle(UP, radians(yaw));
    local.multiply(extra.setFromAxisAngle(a.set(1, 0, 0), radians(pitch)));
    local.multiply(extra.setFromAxisAngle(AHEAD, radians(roll)));
  }

  /** Works out where every bone is from how each is turned. A parent always comes before its children. */
  #follow(from = 0): void {
    for (let index = from; index < this.joints.length; index += 1) {
      const { parent, offset, place, turn, local } = this.joints[index]!;
      if (parent < 0) {
        turn.copy(local);
        continue;
      }
      const above = this.joints[parent]!;
      turn.multiplyQuaternions(above.turn, local);
      place.copy(offset).applyQuaternion(above.turn).add(above.place);
    }
  }

  /** Turns one bone to face a way in the Avatar's space. Those that hang from it need `#follow` afterwards. */
  #setTurn(name: string, turn: Quaternion): void {
    const joint = this.joints[this.#number(name)]!;
    joint.turn.copy(turn);
    joint.local.multiplyQuaternions(inverse.copy(this.joints[joint.parent]!.turn).invert(), turn);
  }

  #poseArm(side: 'l' | 'r', arm: ArmPose): void {
    const out = side === 'l' ? 1 : -1;
    const chest = this.turnOf('ribs');
    const way = ([x, y, z]: Direction) => new Vector3(x * out, y, z).normalize();
    const [shoulder, elbow, wrist] = [this.#rest(`arm-${side}`), this.#rest(`forearm-${side}`), this.#rest(`hand-${side}`)];
    const restUpper = elbow.clone().sub(shoulder).normalize();
    const restFore = wrist.clone().sub(elbow).normalize();
    const [upper, fore] = [way(arm.upper), way(arm.fore)];
    const straight = new Quaternion().setFromUnitVectors(restUpper, upper);
    // The elbow points away from where the forearm bends to.
    const towards = fore.clone().addScaledVector(upper, -fore.dot(upper));
    const bent = Math.min(1, towards.length() * 2);
    const rolled = towards.lengthSq() > 1e-4 ? aim(restUpper, AHEAD, upper, towards) : straight.clone();
    const turn = straight.slerp(rolled, ARM_ROLL * bent);
    const hinge = new Quaternion().setFromUnitVectors(restFore, fore.applyQuaternion(inverse.copy(turn).invert()));
    this.#setTurn(`arm-${side}`, turn.premultiply(chest));
    this.#setTurn(`forearm-${side}`, turn.clone().multiply(hinge));
    // Turning the hand is shared along the forearm, as in a real one.
    const twist = this.joints[this.#number(`twist-${side}`)]!.local;
    const hand = this.joints[this.#number(`hand-${side}`)]!.local;
    twist.setFromAxisAngle(restFore, radians(arm.roll * 0.5 * out));
    hand.setFromAxisAngle(restFore, radians(arm.roll * 0.5 * out));
    const across = this.#rest(`finger2-${side}`).clone().sub(this.#rest(`finger5-${side}`)).normalize();
    hand.multiply(extra.setFromAxisAngle(across, radians(-arm.bend * out)));
  }

  /** Puts a foot where it should be, and bends the knee to fit. A foot that stays put never slides, whatever the hips do. */
  #poseLeg(side: 'l' | 'r', { foot, point, splay }: LegPose, jump: number): void {
    const out = side === 'l' ? 1 : -1;
    const [hip, knee, ankle] = [this.#rest(`thigh-${side}`), this.#rest(`shin-${side}`), this.#rest(`foot-${side}`)];
    const [thigh, shin] = [hip.distanceTo(knee), knee.distanceTo(ankle)];
    const from = this.placeOf(`thigh-${side}`);
    const target = new Vector3(foot[0] * out, foot[1], foot[2]).multiplyScalar(this.#legLength).add(ankle);
    target.y += jump;
    const line = target.clone().sub(from);
    const reach = Math.min(line.length(), (thigh + shin) * 0.9995);
    line.normalize();
    const pole = new Vector3(splay * out + (knee.x - hip.x) * 1.5, 0, 1);
    pole.addScaledVector(line, -pole.dot(line)).normalize();
    const angle = Math.acos(Math.min(1, Math.max(-1, (thigh * thigh + reach * reach - shin * shin) / (2 * thigh * reach))));
    const upper = line.clone().multiplyScalar(Math.cos(angle)).addScaledVector(pole, Math.sin(angle));
    const bend = from.clone().addScaledVector(upper, thigh);
    const lower = from.clone().addScaledVector(line, reach).sub(bend).normalize();
    this.#setTurn(`thigh-${side}`, aim(knee.clone().sub(hip), AHEAD, upper, pole));
    this.#setTurn(`shin-${side}`, aim(ankle.clone().sub(knee), AHEAD, lower, pole));
    this.#setTurn(`foot-${side}`, extra.setFromAxisAngle(a.set(1, 0, 0), radians(point)));
  }

  /**
   * Lets loose cloth swing after the bones that it hangs from. `moved` is how far the whole Avatar has gone since the
   * last frame, and `down` is the way that things fall, both in its own space.
   */
  swing(seconds: number, moved: Vector3 | null = null, down: Vector3 | null = null): void {
    if (moved) {
      for (const { end, before } of this.#swinging) {
        end.sub(moved);
        before.sub(moved);
      }
    }
    if (!this.#settled) {
      this.settle(down);
      return;
    }
    this.#left += seconds;
    let steps = Math.floor(this.#left / STEP + 1e-6);
    this.#left -= steps * STEP;
    steps = Math.min(steps, MOST_STEPS);
    // The bones must still be fitted to the cloth's ends when no step is due.
    if (steps === 0) this.#step(false, down);
    for (let step = 0; step < steps; step += 1) this.#step(true, down);
  }

  /** Puts all cloth where it hangs when nothing moves. */
  settle(down: Vector3 | null = null): void {
    this.#settled = true;
    this.#left = 0;
    for (const { joint, axis, end, before } of this.#swinging) {
      const { parent, turn, place, local } = this.joints[joint]!;
      local.identity();
      turn.copy(this.joints[parent]!.turn);
      place.copy(this.joints[joint]!.offset).applyQuaternion(this.joints[parent]!.turn).add(this.joints[parent]!.place);
      end.copy(axis).applyQuaternion(turn).add(place);
      before.copy(end);
    }
    for (let step = 0; step < 60; step += 1) this.#step(true, down);
  }

  #step(moves: boolean, down: Vector3 | null): void {
    const next = new Vector3();
    const straight = new Vector3();
    for (const { joint, axis, length, pull, drag, gravity, limits, end, before } of this.#swinging) {
      const { parent, offset, place, turn, local } = this.joints[joint]!;
      const above = this.joints[parent]!;
      place.copy(offset).applyQuaternion(above.turn).add(above.place);
      next.copy(end);
      if (moves) {
        straight.copy(axis).applyQuaternion(above.turn).add(place);
        next.addScaledVector(a.subVectors(end, before), 1 - drag).lerp(straight, pull);
        next.addScaledVector(down ?? a.set(0, -1, 0), gravity * 9.8 * 3 * STEP * STEP);
      }
      next.sub(place).setLength(length).add(place);
      // Twice, because keeping clear of one leg can push the cloth into the other.
      for (let pass = 0; pass < 2; pass += 1) {
        for (const { limb, radius } of limits) {
          const [from, to] = [this.joints[limb.from]!.place, this.joints[limb.to]!.place];
          // The middle of the bone keeps clear as well as its end, or a knee could come between two bones.
          for (const along of [1, 0.6]) {
            straight.lerpVectors(place, next, along);
            c.lerpVectors(from, to, nearestShare(straight, from, to));
            const away = straight.distanceTo(c);
            if (away < radius && away > 1e-6) next.addScaledVector(straight.sub(c), (radius / away - 1) / along);
          }
        }
        next.sub(place).setLength(length).add(place);
      }
      if (moves) before.copy(end);
      end.copy(next);
      a.subVectors(end, place).applyQuaternion(inverse.copy(above.turn).invert()).normalize();
      local.setFromUnitVectors(b.copy(axis).normalize(), a);
      turn.multiplyQuaternions(above.turn, local);
    }
  }
}
