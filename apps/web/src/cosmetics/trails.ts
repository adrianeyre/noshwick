import { type BufferGeometry, CircleGeometry, DynamicDrawUsage, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, RingGeometry, Vector3 } from 'three';
import { RIM_EDGE } from './rims.ts';
import { disc, facet, layFlat, oval, star, tint } from './shapes.ts';

/** Seconds that a piece of a trail stays, and the seconds at the end in which it shrinks away. */
const LIFE = 1.5;
const FADE = 0.45;
/** The most pieces at once. More than this only follow a hole that is faster than any. */
const MOST = 48;
/** Above the ground, but below the rim, warnings and everything that stands there. In metres. */
const HEIGHT = 0.006;
/** Clear ground between the rim and the nearest piece, so that the edge of the hole is always plain to see. In radii. */
const CLEAR = RIM_EDGE - 0.99;

interface Kind {
  readonly create: () => BufferGeometry;
  /** Half of its width, and the way from one piece to the next, in radii of the hole. */
  readonly size: number;
  readonly every: number;
  /** How far pieces lie to the side, in radii. They take turns, or are scattered. */
  readonly aside: number;
  readonly scattered: boolean;
}

/** A cut stone seen from above: a dark edge, a lighter table and one bright side. */
function gem(x: number, y: number, size: number, sides: number, turn: number, [edge, body, light]: readonly [string, string, string]): BufferGeometry[] {
  const at = (index: number, reach: number) => {
    const angle = turn + (index * Math.PI * 2) / sides;
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach] as const;
  };
  const outline = (reach: number) => Array.from({ length: sides }, (_, index) => at(index, reach));
  return [
    facet(outline(size), edge),
    facet(outline(size * 0.84), body),
    facet([at(1, size * 0.84), at(2, size * 0.84), at(2, size * 0.46), at(1, size * 0.46)], light),
    facet(outline(size * 0.46), light, 0.75),
  ];
}

/** One side of a butterfly, or the other with `side` -1: a dark wing, its colours and pale spots. */
const wings = (side: 1 | -1): BufferGeometry[] => [
  oval(side * 0.5, 0.36, 0.36, 0.56, side * -0.85, '#2c1147'),
  oval(side * 0.4, -0.42, 0.3, 0.45, side * -2.35, '#2c1147'),
  oval(side * 0.48, 0.35, 0.27, 0.45, side * -0.85, '#2f8fff'),
  oval(side * 0.38, -0.4, 0.22, 0.35, side * -2.35, '#ff5fae'),
  oval(side * 0.38, 0.27, 0.15, 0.27, side * -0.85, '#8fe9ff'),
  oval(side * 0.31, -0.33, 0.11, 0.2, side * -2.35, '#ffd0e6'),
  disc(side * 0.8, 0.63, 0.06, '#fff6cf'),
  disc(side * 0.6, -0.66, 0.05, '#fff6cf'),
];

// Each is drawn about 1 m from the middle to its edge.
const KINDS: Readonly<Record<string, Kind>> = {
  crumbs: {
    // Broken pieces of biscuit, with a lighter top.
    create: () =>
      layFlat([[-0.3, 0.1, 0.58, 6], [0.62, 0.4, 0.34, 5], [0.42, -0.55, 0.42, 5], [-0.55, -0.72, 0.24, 4], [0.05, 0.86, 0.2, 5]].flatMap(([x, y, size, sides]) => [
        tint(new CircleGeometry(size!, sides!, x!), '#8a4f22').translate(x!, y!, 0),
        tint(new CircleGeometry(size! * 0.78, sides!, x!), '#efc88c').translate(x! - 0.03, y! + 0.05, 0),
      ])),
    size: 0.27, every: 0.3, aside: 0.62, scattered: true,
  },
  bubbles: {
    create: () => layFlat([
      disc(0, 0, 1, '#4fb2d9', 0.35), tint(new RingGeometry(0.82, 1, 40), '#ffffff', 0.95), oval(-0.36, 0.38, 0.13, 0.24, -0.8, '#ffffff', 0.95),
    ]),
    size: 0.24, every: 0.3, aside: 0.62, scattered: true,
  },
  'paw-prints': {
    create: () => layFlat([
      oval(0, -0.3, 0.52, 0.42, 0, '#5b3620'),
      oval(-0.66, 0.14, 0.19, 0.27, 0.4, '#5b3620'), oval(-0.25, 0.56, 0.2, 0.3, 0.12, '#5b3620'),
      oval(0.25, 0.56, 0.2, 0.3, -0.12, '#5b3620'), oval(0.66, 0.14, 0.19, 0.27, -0.4, '#5b3620'),
    ]),
    size: 0.3, every: 0.5, aside: 0.36, scattered: false,
  },
  stardust: {
    create: () => layFlat([star(0, 0, 1, '#b45f0c'), star(0, 0, 0.8, '#ffd23f'), star(0, 0, 0.42, '#fff8d8')]),
    size: 0.27, every: 0.3, aside: 0.62, scattered: true,
  },
  jewels: {
    create: () => layFlat([
      ...gem(-0.3, 0.22, 0.62, 8, 0.2, ['#7a0c22', '#e0294a', '#ff9db0']),
      ...gem(0.52, -0.1, 0.42, 6, 0, ['#0c3a86', '#2f7bf0', '#a9d4ff']),
      ...gem(-0.12, -0.62, 0.35, 4, 0.5, ['#07532f', '#1fb36c', '#a5f2c8']),
    ]),
    size: 0.29, every: 0.32, aside: 0.62, scattered: true,
  },
  // The head leads, because a piece is turned the way that the hole goes.
  comets: {
    create: () => layFlat([
      facet([[-0.46, 0.4], [0, -1], [0.46, 0.4]], '#3a1c8f', 0.9),
      facet([[-0.36, 0.42], [-0.12, -0.78], [0, 0.42]], '#ff5fa8'),
      facet([[-0.13, 0.42], [0, -0.92], [0.13, 0.42]], '#ffd23f'),
      facet([[0, 0.42], [0.12, -0.78], [0.36, 0.42]], '#35c8f5'),
      star(0, 0.46, 0.54, '#3a1c8f'), star(0, 0.46, 0.44, '#ffd23f'), star(0, 0.46, 0.24, '#fffbe6'),
    ]),
    size: 0.44, every: 0.5, aside: 0.5, scattered: false,
  },
  butterflies: {
    create: () => layFlat([
      ...wings(1), ...wings(-1),
      oval(0, 0, 0.075, 0.5, 0, '#1b0a2e'), disc(0, 0.5, 0.1, '#1b0a2e'),
      facet([[0.02, 0.52], [0.2, 0.94], [0.25, 0.92], [0.06, 0.5]], '#1b0a2e'), facet([[-0.02, 0.52], [-0.2, 0.94], [-0.25, 0.92], [-0.06, 0.5]], '#1b0a2e'),
    ]),
    size: 0.34, every: 0.36, aside: 0.6, scattered: true,
  },
};

interface Piece {
  readonly x: number;
  readonly z: number;
  readonly turn: number;
  readonly size: number;
  age: number;
}

const matrix = new Matrix4();
const place = new Vector3();
const turning = new Quaternion();
const scale = new Vector3();
const UP = new Vector3(0, 1, 0);

export function hasTrail(id: string): boolean {
  return Object.hasOwn(KINDS, id);
}

/** What a moving hole leaves behind on the ground for a moment. It is only drawn, and lies flat beneath everything else. */
export class Trail {
  readonly mesh: InstancedMesh<BufferGeometry, MeshBasicMaterial>;
  readonly #kind: Kind;
  #pieces: Piece[] = [];
  #last: { readonly x: number; readonly z: number } | null = null;
  #count = 0;

  constructor(id: string) {
    this.#kind = KINDS[id]!;
    this.mesh = new InstancedMesh(this.#kind.create(), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }), MOST);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    // Before heat, water and crowds mark the ground, because those are warnings.
    this.mesh.renderOrder = -5;
  }

  draw({ x, z, radius }: { readonly x: number; readonly z: number; readonly radius: number }, seconds: number): void {
    const { every, aside, scattered, size } = this.#kind;
    const last = this.#last;
    const [dx, dz] = last ? [x - last.x, z - last.z] : [0, 0];
    const moved = Math.hypot(dx, dz);
    // The Level has started again somewhere else.
    if (moved > radius * 4) this.#pieces = [];
    for (const piece of this.#pieces) piece.age += seconds;
    this.#pieces = this.#pieces.filter(({ age }) => age < LIFE);
    if (!last || moved > radius * 4) this.#last = { x, z };
    else if (moved >= every * radius) {
      const side = this.#count % 2 === 0 ? 1 : -1;
      const random = Math.abs(Math.sin(this.#count * 78.233) * 43_758.5453) % 1;
      const off = side * aside * (scattered ? random : 1) * radius;
      this.#pieces.push({
        x: x - (dz / moved) * off,
        z: z + (dx / moved) * off,
        turn: scattered ? random * Math.PI * 2 : Math.atan2(-dx, -dz),
        size: size * radius * (scattered ? 0.75 + 0.5 * random : 1),
        age: 0,
      });
      if (this.#pieces.length > MOST) this.#pieces.shift();
      this.#count += 1;
      this.#last = { x, z };
    }

    let shown = 0;
    for (const piece of this.#pieces) {
      if (Math.hypot(piece.x - x, piece.z - z) < radius * (1 + CLEAR) + piece.size) continue;
      const wide = piece.size * Math.min(1, (LIFE - piece.age) / FADE);
      matrix.compose(place.set(piece.x, HEIGHT, piece.z), turning.setFromAxisAngle(UP, piece.turn), scale.set(wide, 1, wide));
      this.mesh.setMatrixAt(shown, matrix);
      shown += 1;
    }
    this.mesh.count = shown;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}
