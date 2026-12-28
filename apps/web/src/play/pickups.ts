import type { ObjectState, Pickup, PowerUpType, SimulationState } from '@noshwick/simulation';
import {
  type BufferGeometry, CatmullRomCurve3, CylinderGeometry, Group, IcosahedronGeometry, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import { POWER_UP_COLOURS, POWER_UP_PATHS } from './icons.ts';
import { createSolidIcon } from './solid-icon.ts';
import { poseBetween } from './view.ts';

/** Seconds between a bomb's ticks, and how far it leans from side to side, in radians. */
const TICK = 0.5;
const ROCK = 0.13;
/** How far a Power-up turns to each side, in radians, and how often. It never shows only its edge, which could be any of them. */
const TURN = 0.4;
const TURN_RATE = 0.4;
/** How far one floats up and down, and how often. */
const FLOAT = 0.05;
const FLOAT_RATE = 0.6;

/** How often a fuse's spark swells, which must stay below three times a second, and radians a second that it turns. */
const SPARKS = 2;
const SPARK_TURN = 3;

/** How large the spark is at a moment. */
export function sparkSize(time: number): number {
  return 1 + 0.2 * Math.sin(time * SPARKS * 2 * Math.PI);
}

interface Drawn {
  /** Its place in the state's list of objects. */
  readonly index: number;
  readonly group: Group;
  readonly pickup: Pickup;
  /** The part that moves by itself, inside the pose that physics gives. */
  readonly moving: Group;
  readonly spark: Mesh | null;
}

/** Draws bombs and Power-ups, which look and move like nothing else in a Level. */
export class PickupMeshes {
  readonly group = new Group();
  readonly #drawn: readonly Drawn[];
  readonly #still: boolean;
  readonly #resources: { dispose(): void }[] = [];
  readonly #icons = new Map<PowerUpType, { geometry: BufferGeometry; material: Material }>();
  #time = 0;

  /** `still` leaves out what moves by itself, for players who prefer less motion. */
  constructor(objects: readonly ObjectState[], still: boolean) {
    this.#still = still;
    const pickups = objects.flatMap(({ spec: { pickup } }, index) => (pickup ? [{ pickup, index }] : []));
    const buildBomb = pickups.some(({ pickup }) => pickup.type === 'bomb') ? this.#createBomb() : null;
    const buildPowerUp = pickups.some(({ pickup }) => pickup.type !== 'bomb') ? this.#createPowerUp() : null;
    this.#drawn = pickups.map(({ pickup, index }) => {
      const group = new Group();
      const moving = new Group();
      const spark = pickup.type === 'bomb' ? buildBomb!(moving) : buildPowerUp!(group, moving, pickup.type);
      group.add(moving);
      group.scale.setScalar(pickup.size);
      group.traverse((part) => (part.castShadow = part !== spark));
      this.group.add(group);
      return { index, group, pickup, moving, spark };
    });
  }

  draw({ objects }: SimulationState, between: number, seconds: number): void {
    this.#time += this.#still ? 0 : seconds;
    this.#drawn.forEach(({ index, group, pickup, moving, spark }, order) => {
      const object = objects[index]!;
      group.visible = object.phase !== 'swallowed';
      if (!group.visible) return;
      poseBetween(object.previous, object, between, group.position, group.quaternion);
      const now = this.#time + order * 0.37;
      if (pickup.type !== 'bomb') {
        moving.rotation.y = TURN * Math.sin(now * TURN_RATE * 2 * Math.PI);
        moving.position.y = 0.12 + FLOAT * Math.sin(now * FLOAT_RATE * 2 * Math.PI);
        return;
      }
      if (this.#still) return;
      // It leans to one side and then the other, with a small swell at each tick, like a clock.
      const tick = now / TICK;
      moving.rotation.z = ROCK * Math.cos(tick * Math.PI);
      moving.scale.setScalar(1 + 0.08 * Math.exp(-4 * (tick % 1)));
      spark?.scale.setScalar(sparkSize(now));
      if (spark) spark.rotation.y = now * SPARK_TURN;
    });
  }

  dispose(): void {
    for (const resource of this.#resources) resource.dispose();
  }

  #keep<Resource extends { dispose(): void }>(resource: Resource): Resource {
    this.#resources.push(resource);
    return resource;
  }

  /** A round bomb with a band, a cap and a burning fuse. Everything is in a cube of 1 m around the middle. */
  #createBomb(): (moving: Group) => Mesh {
    const iron = this.#keep(new MeshStandardMaterial({ color: '#2b2736', roughness: 0.32, metalness: 0.25 }));
    const pale = this.#keep(new MeshStandardMaterial({ color: '#f3ead9', roughness: 0.6 }));
    const rope = this.#keep(new MeshStandardMaterial({ color: '#c9a26b', roughness: 0.9 }));
    const fire = this.#keep(new MeshBasicMaterial({ color: '#ffb02e' }));
    const ball = this.#keep(new SphereGeometry(0.4, 40, 28));
    const band = this.#keep(new TorusGeometry(0.392, 0.035, 12, 48));
    const cap = this.#keep(new CylinderGeometry(0.14, 0.16, 0.12, 24));
    const curve = new CatmullRomCurve3([new Vector3(0, 0.34, 0), new Vector3(0.02, 0.46, 0), new Vector3(0.12, 0.54, 0), new Vector3(0.24, 0.52, 0)]);
    const fuse = this.#keep(new TubeGeometry(curve, 16, 0.03, 10));
    const flame = this.#keep(new IcosahedronGeometry(0.085, 0));
    return (moving) => {
      const middle = -0.1;
      const body = new Mesh(ball, iron);
      const belt = new Mesh(band, pale);
      belt.rotation.x = Math.PI / 2;
      const top = new Mesh(cap, pale);
      const tail = new Mesh(fuse, rope);
      const spark = new Mesh(flame, fire);
      body.position.y = middle;
      belt.position.y = middle;
      top.position.y = middle + 0.42;
      tail.position.y = middle + 0.1;
      spark.position.set(0.25, middle + 0.62, 0);
      moving.add(body, belt, top, tail, spark);
      return spark;
    };
  }

  /** An icon that floats and turns above a plate. */
  #createPowerUp(): (group: Group, moving: Group, type: PowerUpType) => null {
    const plate = this.#keep(new CylinderGeometry(0.4, 0.46, 0.12, 48));
    const edge = this.#keep(new TorusGeometry(0.42, 0.045, 12, 48));
    const white = this.#keep(new MeshStandardMaterial({ color: '#fffaf0', roughness: 0.5 }));
    return (group, moving, type) => {
      const icon = this.#icons.get(type) ?? {
        geometry: this.#keep(createSolidIcon(POWER_UP_PATHS[type])),
        material: this.#keep(new MeshStandardMaterial({ color: POWER_UP_COLOURS[type], roughness: 0.35 })),
      };
      this.#icons.set(type, icon);
      const base = new Mesh(plate, white);
      const ring = new Mesh(edge, icon.material);
      base.position.y = -0.44;
      ring.position.y = -0.4;
      ring.rotation.x = Math.PI / 2;
      group.add(base, ring);
      const solid = new Mesh(icon.geometry, icon.material);
      solid.scale.setScalar(0.92);
      // Facing the camera, which looks down on it.
      solid.rotation.x = -0.75;
      moving.add(solid);
      return null;
    };
  }
}
