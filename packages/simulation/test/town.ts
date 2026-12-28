import type { LevelSpec, ObjectSpec, ObjectState, Shape, Simulation, Vec3 } from '../src/index.ts';
import { tierRadius } from '../src/growth.ts';
import { boundingRadius, massOf } from '../src/objects.ts';
import { createRandom } from '../src/random.ts';

/** Proportions relative to the width of the hole that an object is made for. */
const KINDS: readonly { kind: string; shape: Shape; size: Vec3; onItsSide?: boolean }[] = [
  { kind: 'crate', shape: 'box', size: [0.5, 0.5, 0.5] },
  { kind: 'ball', shape: 'sphere', size: [0.6, 0.6, 0.6] },
  { kind: 'barrel', shape: 'cylinder', size: [0.45, 0.6, 0.45] },
  { kind: 'post', shape: 'box', size: [0.4, 1.3, 0.4] },
  { kind: 'pole', shape: 'cylinder', size: [0.16, 1.7, 0.16], onItsSide: true },
  { kind: 'plate', shape: 'box', size: [0.6, 0.1, 0.6] },
];

/** For each Tier: how many objects are made for it, and how far from the middle they stand. */
const RINGS = [
  { count: 60, from: 2.5, to: 14 },
  { count: 48, from: 6, to: 22 },
  { count: 36, from: 10, to: 30 },
  { count: 26, from: 14, to: 38 },
  { count: 18, from: 18, to: 40 },
  { count: 12, from: 22, to: 40 },
];

/** A busy six-Tier Level with a tower as its Target. The layout is the same for each layout seed. */
export function createTown(layoutSeed = 1): LevelSpec {
  const random = createRandom(layoutSeed);
  const between = (from: number, to: number) => from + (to - from) * random();
  const objects: ObjectSpec[] = [];
  const ringMass: number[] = [];

  // Largest first, because they are the hardest to find room for.
  RINGS.map((ring, index) => ({ ring, tier: index + 1 })).toReversed().forEach(({ ring, tier }) => {
    let mass = 0;
    for (let index = 0; index < ring.count; index += 1) {
      const isTarget = tier === RINGS.length && index === 0;
      const { size, ...kind } = KINDS[index % KINDS.length]!;
      const scale = 2 * tierRadius(tier) * between(0.85, 1.1);
      for (let attempt = 0; attempt < 200; attempt += 1) {
        const spec: ObjectSpec = {
          ...kind,
          kind: isTarget ? 'tower' : kind.kind,
          size: [size[0] * scale, size[1] * scale, size[2] * scale],
          x: between(-ring.to, ring.to),
          z: between(-ring.to, ring.to),
          turn: 'random',
        };
        const clearance = boundingRadius(spec);
        if (Math.hypot(spec.x, spec.z) < ring.from + clearance) continue;
        if (!objects.every((other) => Math.hypot(spec.x - other.x, spec.z - other.z) > clearance + boundingRadius(other))) {
          continue;
        }
        objects.push(spec);
        mass += massOf(spec);
        break;
      }
    }
    ringMass[tier - 1] = mass;
  });

  return {
    width: 100,
    depth: 100,
    timeLimit: 90,
    objects,
    targets: ['tower'],
    tierMass: ringMass.slice(0, -1).map((mass) => mass * 0.3),
  };
}

/** Metres per second for each square root of a metre of radius: brisk, but slow enough for objects to fall. */
const SPEED = 5;
/** Steps to spend on one object before trying another. Targets are never given up. */
const PATIENCE = 90;

/** Whether an upright object could drop straight in. Objects on their side are left alone. */
function fits({ spec, phase }: ObjectState, radius: number): boolean {
  if (phase !== 'standing' || spec.onItsSide) return false;
  const [width, , depth] = spec.size;
  return (spec.shape === 'box' ? Math.hypot(width, depth) : width) < radius * 1.9;
}

/** Steers to a Target that fits, or else to whichever object gives the most mass for the distance. */
export function createAutopilot(simulation: Simulation, targets: readonly string[]): () => void {
  const aim = { x: 0, z: 0 };
  const givenUp = new Set<number>();
  let chosen: number | undefined;
  let ticks = 0;

  return () => {
    const { hole, objects } = simulation.state;
    if (chosen !== undefined && ticks > PATIENCE && !targets.includes(objects[chosen]!.spec.kind)) givenUp.add(chosen);
    if (chosen === undefined || ticks > PATIENCE || !fits(objects[chosen]!, hole.radius)) {
      ticks = 0;
      chosen = undefined;
      let best = 0;
      objects.forEach((object, index) => {
        if (givenUp.has(index) || !fits(object, hole.radius)) return;
        const distance = Math.hypot(object.position[0] - hole.x, object.position[2] - hole.z);
        const value = targets.includes(object.spec.kind) ? Infinity : massOf(object.spec) / (distance + hole.radius);
        if (value > best) {
          best = value;
          chosen = index;
        }
      });
    }
    ticks += 1;
    if (chosen === undefined) {
      simulation.step();
      return;
    }
    const [x, , z] = objects[chosen]!.position;
    const dx = x - aim.x;
    const dz = z - aim.z;
    const distance = Math.hypot(dx, dz);
    const share = Math.min(1, (SPEED * Math.sqrt(hole.radius)) / 60 / (distance || 1));
    aim.x += dx * share;
    aim.z += dz * share;
    simulation.step({ x: dx * share, z: dz * share });
  };
}
