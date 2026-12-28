import type { Collider, RigidBody, World } from '@dimforge/rapier3d-compat';
import type { Physics } from './physics.ts';
import type { Solid } from './solid.ts';
import { sinCos } from './vector.ts';

/** Which parts of the Level an object collides with. Rapier packs "I am" and "I hit" into 32 bits. */
const GROUND = 1;
const RING = 2;
const OBJECT = 4;
const WALL = 8;
const groups = (is: number, hits: number) => ((is << 16) | hits) >>> 0;

export const OBJECT_GROUPS = {
  onGround: groups(OBJECT, GROUND | OBJECT | WALL),
  nearHole: groups(OBJECT, RING | OBJECT | WALL),
  fallingIn: groups(OBJECT, 0),
} as const;

const SEGMENTS = 32;
const DIRECTIONS = Array.from({ length: SEGMENTS }, (_, index) => (index * 360) / SEGMENTS);
/** Metres that the ground reaches beyond the Level, and the thickness of the walls. */
const BEYOND = 50;
/** Taller than anything can be stacked or thrown. */
const WALL_HEIGHT = 500;

export interface GroundSpec {
  /** Half the width and depth of the area that objects are kept in. */
  readonly halfWidth: number;
  readonly halfDepth: number;
  /** The largest bounding radius of any object. */
  readonly largestObject: number;
  readonly widestHole: number;
}

/**
 * Everything solid: flat ground, invisible walls that keep objects within the Level, and the ring
 * around the opening. The ring's blocks have inner faces that form a 32-sided hole, and each face
 * touches the circle, so no block ever pokes into the opening.
 */
export class Ground {
  /** How far from an object's edge the hole can be while the object still rests on flat ground. */
  static readonly NEAR = 0.5;
  readonly #world: World;
  readonly #physics: Physics;
  readonly #ring: RigidBody;
  readonly #blocks: readonly Collider[];
  readonly #reach: number;
  readonly #thickness: number;
  #radius = 0;

  constructor(physics: Physics, world: World, { halfWidth, halfDepth, largestObject, widestHole }: GroundSpec) {
    this.#physics = physics;
    this.#world = world;
    // Thick, so that an object pushed into the ground is pushed back up and never through it.
    this.#thickness = Math.max(6, 2 * largestObject);
    // Wide enough to hold up the far side of any object that is near the hole.
    this.#reach = 2 * largestObject + 2 * Ground.NEAR;

    const solid = (halfX: number, halfY: number, halfZ: number, x: number, y: number, z: number, is: number) =>
      world.createCollider(
        physics.ColliderDesc.cuboid(halfX, halfY, halfZ)
          .setTranslation(x, y, z)
          // Rapier averages the friction of both surfaces. Walls take the lower, so nothing hangs on them.
          .setFriction(is === WALL ? 0 : 0.5)
          .setFrictionCombineRule(is === WALL ? physics.CoefficientCombineRule.Min : physics.CoefficientCombineRule.Average)
          .setCollisionGroups(groups(is, OBJECT)),
      );
    const half = this.#thickness / 2;
    solid(halfWidth + BEYOND, half, halfDepth + BEYOND, 0, -half, 0, GROUND);
    for (const side of [-1, 1]) {
      solid(BEYOND / 2, WALL_HEIGHT, halfDepth + BEYOND, side * (halfWidth + BEYOND / 2), 0, 0, WALL);
      solid(halfWidth + BEYOND, WALL_HEIGHT, BEYOND / 2, 0, 0, side * (halfDepth + BEYOND / 2), WALL);
    }

    this.#ring = world.createRigidBody(physics.RigidBodyDesc.kinematicPositionBased());
    // Wide enough for neighbours to meet at the ring's outer edge around the widest hole.
    const [sin, cos] = sinCos(180 / SEGMENTS);
    const blockHalfWidth = ((widestHole + this.#reach) * sin) / cos;
    this.#blocks = DIRECTIONS.map((direction) => {
      const [y, w] = sinCos(-direction / 2);
      return world.createCollider(
        physics.ColliderDesc.cuboid(this.#reach / 2, half, blockHalfWidth)
          .setRotation({ x: 0, y, z: 0, w })
          .setCollisionGroups(groups(RING, OBJECT)),
        this.#ring,
      );
    });
  }

  /**
   * Adds a wall for objects. It is far higher than it looks, because the hole could never reach an object that came to
   * rest on top of one.
   */
  addWall({ x, z, halfLength, halfThickness, sin, cos }: Solid): Collider {
    // Half the angle's sine and cosine, from those of the whole angle.
    const w = Math.sqrt(Math.max(0, (1 + cos) / 2));
    const y = Math.sqrt(Math.max(0, (1 - cos) / 2)) * (sin < 0 ? -1 : 1);
    return this.#world.createCollider(
      this.#physics.ColliderDesc.cuboid(halfLength, WALL_HEIGHT, halfThickness)
        .setTranslation(x, 0, z)
        .setRotation({ x: 0, y, z: 0, w })
        .setFriction(0)
        .setFrictionCombineRule(this.#physics.CoefficientCombineRule.Min)
        .setCollisionGroups(groups(WALL, OBJECT)),
    );
  }

  /**
   * Moves the opening by placing the ring rather than giving it a velocity. The part of the ground
   * under an object isn't really moving, and a velocity would drag along everything that rests on it.
   */
  openAt(x: number, z: number, radius: number): void {
    this.#ring.setTranslation({ x, y: 0, z }, true);
    if (radius === this.#radius) return;
    this.#radius = radius;
    const middle = radius + this.#reach / 2;
    DIRECTIONS.forEach((direction, index) => {
      const [sin, cos] = sinCos(direction);
      this.#blocks[index]!.setTranslationWrtParent({ x: cos * middle, y: -this.#thickness / 2, z: sin * middle });
    });
  }
}
