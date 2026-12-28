import { type BeltState, type LevelFile, TICKS_PER_SECOND } from '@noshwick/simulation';
import { type BufferGeometry, Mesh, type MeshStandardMaterial, Uniform } from 'three';
import { createArea, createPaintedMaterial, createPath, type GroundShape, rgb } from './surfaces.ts';

type Mechanics = LevelFile['mechanics'];
export type Conveyor = Extract<Mechanics[number], { type: 'conveyor' }>;

/** Chevrons for each dash that a path measures itself in, which makes one about every metre. */
const CHEVRONS = 3;
/** Metres between the pieces of a bend, which are short so that the chevrons on it keep their shape. */
const BEND = 0.03;
/** Draws belts over everything painted on the ground, and before whatever else is see-through. */
const AFTER_PATCHES = -500;

/**
 * Rubber slats between two steel rails, with chevrons that point the way the belt moves, so that its direction can be
 * seen even while nothing is on it. All of it lies flat, so that the hole can pass beneath.
 */
const RUBBER = `
    float slats = run * ${CHEVRONS}.0 * way - travel;
    float across = abs(place.x);
    // Each slat is a little lighter towards its front, with a dark gap before the next.
    float slat = fract(slats * 2.0);
    float gap = 1.0 - smoothstep(0.03, 0.03 + fwidth(slats * 2.0) + 0.03, min(slat, 1.0 - slat));
    vec3 paint = mix(${rgb('#4a4552')}, ${rgb('#59535f')}, slat);
    paint *= mix(1.0, 0.95 + 0.1 * noise(vec2(place.x * 9.0, slat * 5.0)), clear(at, 0.1));
    paint = mix(paint, ${rgb('#2f2b36')}, 0.75 * gap);
    // The tip of each chevron leads.
    float mark = fract(slats + across * 0.55);
    float blur = fwidth(slats) + 0.0001;
    float chevron = smoothstep(0.0, blur, mark) * (1.0 - smoothstep(0.24, 0.24 + blur, mark)) * (1.0 - smoothstep(0.55, 0.55 + fwidth(across), across));
    paint = mix(paint, ${rgb('#f5b52e')}, 0.92 * chevron);
    rough = mix(0.85, 0.6, chevron);
    // A yellow line and a rounded steel rail along each side.
    float side = vPatch.z - across;
    float yellow = 1.0 - smoothstep(0.3, 0.3 + fwidth(side), side);
    float rail = 1.0 - smoothstep(0.22, 0.22 + fwidth(side), side);
    paint = mix(paint, ${rgb('#f5b52e')} * (0.94 + 0.08 * noise(at * 6.0)), yellow);
    float round = 1.0 - pow(abs(side - 0.11) / 0.11, 2.0);
    paint = mix(paint, mix(${rgb('#8f97a3')}, ${rgb('#dfe5ea')}, round), rail);
    rough = mix(rough, 0.38, rail);
    shine = 0.35 * rail;`;

/** Metres across the plate of a switch, as it is drawn. */
const PLATE = 2.4;
/** A round red plate with two arrows that chase each other. It lights up for a moment when it is used. */
const SWITCH = `
    float from = length(place);
    float around = atan(place.y, place.x) * turned / 3.14159;
    vec3 paint = mix(${rgb('#d8dee2')}, ${rgb('#aab5bd')}, smoothstep(-1.1, 1.1, place.y));
    paint = mix(paint, mix(${rgb('#d0453a')}, ${rgb('#ffb347')}, lit), 1.0 - smoothstep(0.95, 0.95 + fwidth(from), from));
    // Each arrow covers most of half a turn, and widens into its head.
    float part = fract(around + 0.05);
    float body = step(part, 0.62) * (1.0 - smoothstep(0.1, 0.1 + fwidth(from), abs(from - 0.56)));
    float head = step(0.62, part) * step(part, 0.86) * (1.0 - smoothstep(0.0, fwidth(from) + 0.01, abs(from - 0.56) - 0.27 * (0.86 - part) / 0.24));
    paint = mix(paint, ${rgb('#fff6e4')}, max(body, head));
    cover = 1.0 - smoothstep(1.12, 1.12 + fwidth(from), from);
    rough = 0.55;`;
/** Seconds for which a switch stays lit. */
const LIT = 0.6;

/** Seconds since the Level opened of the moment that is drawn, between the last two steps. */
export function secondsBetween(tick: number, between: number): number {
  return Math.max(0, tick - 1 + between) / TICKS_PER_SECOND;
}

/** Whether a belt ends on another. That one is then drawn over its end, and carries on without a break. */
function endsOn({ path, closed }: Conveyor, other: Conveyor): boolean {
  if (closed) return false;
  const [x, z] = path.at(-1)!;
  const count = other.path.length;
  return other.path.some(([fromX, fromZ], index) => {
    if (!other.closed && index === count - 1) return false;
    const [toX, toZ] = other.path[(index + 1) % count]!;
    const [dx, dz] = [toX - fromX, toZ - fromZ];
    const share = Math.min(1, Math.max(0, ((x - fromX) * dx + (z - fromZ) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - fromX - dx * share, z - fromZ - dz * share) <= other.width / 2;
  });
}

/** Draws every belt of a Level as part of its ground. */
export class Belts {
  readonly meshes: readonly Mesh<BufferGeometry, MeshStandardMaterial>[];
  readonly #moving: readonly { readonly travel: Uniform<number>; readonly way: Uniform<number>; readonly rate: number; readonly mechanic: number }[];
  readonly #switches: readonly { readonly mechanic: number; readonly turned: Uniform<number>; readonly lit: Uniform<number> }[];
  /** When each switch was last used, and how often it had been used by then. */
  readonly #used = new Map<number, { readonly times: number; readonly at: number }>();

  constructor(mechanics: readonly Mechanics[number][], shape: GroundShape) {
    const belts = mechanics.filter((mechanic) => mechanic.type === 'conveyor');
    const drawn = belts.map((belt) => {
      const geometry = createPath({ points: belt.path, corner: belt.corner, width: belt.width, closed: belt.closed }, BEND);
      const [travel, way] = [new Uniform(0), new Uniform(1)];
      const mesh = new Mesh(geometry, createPaintedMaterial('belt', RUBBER, shape, true, 0, { travel, way }));
      mesh.receiveShadow = true;
      mesh.renderOrder = AFTER_PATCHES + belts.filter((other) => other !== belt && endsOn(other, belt)).length;
      return { mesh, travel, way, mechanic: mechanics.indexOf(belt), rate: (belt.speed * CHEVRONS) / (geometry.userData['dash'] as number) };
    });
    // Belts that share a switch have one plate between them.
    const plates = belts.filter((belt, index) => belt.switch && belts.findIndex((other) => other.switch?.x === belt.switch!.x && other.switch.z === belt.switch!.z) === index);
    const switches = plates.map((belt) => {
      const [turned, lit] = [new Uniform(1), new Uniform(0)];
      const mesh = new Mesh(createArea({ surface: 'plating', ...belt.switch!, width: PLATE, depth: PLATE, turn: 0 }), createPaintedMaterial('switch', SWITCH, shape, true, 0, { turned, lit }));
      mesh.receiveShadow = true;
      mesh.renderOrder = AFTER_PATCHES + belts.length;
      return { mesh, mechanic: mechanics.indexOf(belt), turned, lit };
    });
    this.meshes = [...drawn, ...switches].map(({ mesh }) => mesh);
    this.#moving = drawn;
    this.#switches = switches;
  }

  /** Shows where the belts are after some seconds. They move exactly as fast as what they carry. */
  moveTo(seconds: number, states: readonly BeltState[] = []): void {
    const stateOf = (mechanic: number) => states.find((state) => state.mechanic === mechanic);
    for (const { travel, way, rate, mechanic } of this.#moving) {
      // The pattern repeats after every chevron, and a small number stays exact in the shader.
      travel.value = (seconds * rate) % 1;
      way.value = stateOf(mechanic)?.isReversed ? -1 : 1;
    }
    for (const { mechanic, turned, lit } of this.#switches) {
      const { isReversed = false, switched: times = 0 } = stateOf(mechanic) ?? {};
      turned.value = isReversed ? -1 : 1;
      const last = this.#used.get(mechanic);
      if (last?.times !== times) this.#used.set(mechanic, { times, at: times === 0 ? -LIT : seconds });
      lit.value = Math.max(0, 1 - (seconds - this.#used.get(mechanic)!.at) / LIT);
    }
  }

  dispose(): void {
    for (const { geometry, material } of this.meshes) {
      geometry.dispose();
      material.dispose();
    }
  }
}
