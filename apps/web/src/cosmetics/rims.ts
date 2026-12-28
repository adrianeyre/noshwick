import { type BufferGeometry, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import { disc, layFlat, oval, ring, spike, tint } from './shapes.ts';

/** The rim itself reaches from the opening to here, and an effect only ever lies outside it. In radii. */
export const RIM_EDGE = 1.22;
/** How far an effect may reach, so that it never spreads over much of the ground. */
export const EFFECT_EDGE = 1.5;
/** The shapes below are drawn for a rim that ends at 1.08 radii. */
const OUTWARDS = RIM_EDGE / 1.08;
/** Just below the rim. In metres. */
const HEIGHT = 0.008;

/** Repeats a shape around the hole. `at` is given the angle of each. */
function around(count: number, at: (angle: number, index: number) => readonly BufferGeometry[]): readonly BufferGeometry[] {
  return Array.from({ length: count }, (_, index) => at((index / count) * Math.PI * 2, index)).flat();
}

/** From solid at the rim to nothing at 1.3 radii. */
const fadeOut = (x: number, y: number) => Math.min(1, Math.max(0, (1.3 - Math.hypot(x, y)) / 0.21));

/** The stones of the crown: ruby, sapphire and emerald. */
const JEWELS = ['#d3213a', '#2467d6', '#13915b'];
/** Around the gold, so that the crown is as plain to see on sand as on grass. */
const CROWN_EDGE = '#6b3503';

const RAINBOW = ['#e8505b', '#f79a3e', '#f9d648', '#4fb866', '#3f8fe0', '#8a5fd0'];

interface Kind {
  readonly create: () => BufferGeometry;
  /** Turns a second. */
  readonly speed: number;
  /** How much it breathes, as a share of its size. */
  readonly breath: number;
}

/** The point at an angle and a distance from the middle. */
const polar = (angle: number, reach: number) => [Math.cos(angle) * reach, Math.sin(angle) * reach] as const;

/** One of a dragon's scales: a dark outline, an edge, the scale and its shine. */
const scaleAt = (angle: number, reach: number, colours: readonly [string, string, string]) => {
  const [x, y] = [Math.cos(angle), Math.sin(angle)];
  return [
    oval(x * reach, y * reach, 0.142, 0.092, angle - Math.PI / 2, '#0b2f26'),
    oval(x * reach, y * reach, 0.128, 0.08, angle - Math.PI / 2, colours[0]),
    oval(x * (reach - 0.012), y * (reach - 0.012), 0.112, 0.064, angle - Math.PI / 2, colours[1]),
    oval(x * (reach + 0.018), y * (reach + 0.018), 0.05, 0.02, angle - Math.PI / 2, colours[2]),
  ];
};

const KINDS: Readonly<Record<string, Kind>> = {
  halo: {
    create: () => layFlat([tint(new RingGeometry(1.085, 1.3, 96, 6), '#ffc21f', fadeOut), ring(1.085, 1.115, '#fff6cf')]),
    speed: 0, breath: 0.012,
  },
  petals: {
    create: () =>
      layFlat(around(22, (angle, index) => {
        const [x, y] = [Math.cos(angle), Math.sin(angle)];
        const colour = index % 2 === 0 ? '#ffffff' : '#ffbfd6';
        return [oval(x * 1.195, y * 1.195, 0.14, 0.11, angle - Math.PI / 2, '#c9497a'), oval(x * 1.195, y * 1.195, 0.122, 0.095, angle - Math.PI / 2, colour)];
      })),
    speed: 0.03, breath: 0,
  },
  rainbow: {
    create: () => layFlat(RAINBOW.map((colour, index) => ring(1.285 - (index + 1) * 0.033, 1.285 - index * 0.033, colour))),
    speed: 0, breath: 0,
  },
  fireflies: {
    create: () =>
      layFlat(around(14, (angle, index) => {
        const reach = 1.205 + 0.008 * Math.sin(index * 2.4);
        const size = 0.8 + 0.2 * Math.abs(Math.sin(index * 1.7));
        const [x, y] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
        const turn = angle - Math.PI / 2;
        return [
          oval(x, y, 0.2 * size, 0.105 * size, turn, '#f6ff6a', 0.5),
          oval(x, y, 0.115 * size, 0.092 * size, turn, '#3f5f10'),
          oval(x, y, 0.09 * size, 0.07 * size, turn, '#fdff9c'),
        ];
      })),
    speed: 0.09, breath: 0.01,
  },
  // The hole wears it, so its points lead outwards. Every edge is drawn before any gold.
  crown: {
    create: () => {
      const count = 15;
      const half = (Math.PI / count) * 0.92;
      return layFlat([
        ring(1.085, 1.168, CROWN_EDGE),
        ...around(count, (angle) => [spike(angle, 1.13, 1.318, half, CROWN_EDGE), disc(Math.cos(angle) * 1.285, Math.sin(angle) * 1.285, 0.036, CROWN_EDGE)]),
        ring(1.085, 1.152, '#ffbe2b'),
        ...around(count, (angle) => [spike(angle, 1.14, 1.288, half * 0.78, '#ffbe2b'), spike(angle, 1.15, 1.25, half * 0.36, '#fff0a8'), disc(Math.cos(angle) * 1.285, Math.sin(angle) * 1.285, 0.025, '#fff0a8')]),
        ring(1.085, 1.1, '#fff0a8'),
        ...around(count, (angle, index) => {
          const [x, y] = [Math.cos(angle) * 1.128, Math.sin(angle) * 1.128];
          return [oval(x, y, 0.046, 0.03, angle - Math.PI / 2, CROWN_EDGE), oval(x, y, 0.036, 0.021, angle - Math.PI / 2, JEWELS[index % JEWELS.length]!)];
        }),
      ]);
    },
    speed: 0.02, breath: 0,
  },
  // Long and short rays by turns, in three colours from the outside in.
  sunburst: {
    create: () => {
      const count = 24;
      const half = (Math.PI / count) * 1.05;
      const rays = (inset: number, share: number, colour: string) => around(count, (angle, index) => [spike(angle, 1.1, (index % 2 === 0 ? 1.322 : 1.235) - inset, half * share, colour)]);
      return layFlat([
        ring(1.085, 1.135, '#a32a08'),
        ...rays(0, 1, '#a32a08'),
        ...rays(0.022, 0.8, '#ff7a1a'),
        ...rays(0.062, 0.52, '#ffd23f'),
        ring(1.085, 1.125, '#ffd23f'),
        ring(1.085, 1.1, '#fff8d8'),
      ]);
    },
    speed: 0.035, breath: 0.006,
  },
  // Two rows of scales, the inner over the outer, each with an edge of gold, and horns between them.
  'dragon-scales': {
    create: () => {
      const count = 26;
      const shift = Math.PI / count;
      return layFlat([
        ...around(count / 2, (angle) => [spike(angle, 1.18, 1.326, 0.06, '#0b2f26'), spike(angle, 1.18, 1.306, 0.042, '#ffe9a8')]),
        ...around(count, (angle) => scaleAt(angle + shift, 1.208, ['#e8b32e', '#0c7f63', '#7ff0c4'])),
        ...around(count, (angle) => scaleAt(angle, 1.178, ['#ffd65c', '#16b184', '#d2ffe9'])),
        ring(1.085, 1.112, '#0b2f26'),
        ring(1.085, 1.105, '#ffd65c'),
      ]);
    },
    speed: 0.025, breath: 0,
  },
  // The last of all: a fan of feathers with an eye in each, small flames between them, and jewels on a golden band.
  phoenix: {
    create: () => {
      const count = 20;
      const half = Math.PI / count;
      return layFlat([
        ring(1.085, 1.18, '#4a0a2c'),
        ...around(count, (angle) => [spike(angle + half, 1.13, 1.325, half * 0.62, '#4a0a2c'), spike(angle + half, 1.13, 1.305, half * 0.42, '#ffb02e')]),
        ...around(count, (angle, index) => {
          const turn = angle - Math.PI / 2;
          const feather = index % 2 === 0 ? '#f0372b' : '#ff7a1a';
          return [
            oval(...polar(angle, 1.215), 0.124, 0.108, turn, '#4a0a2c'),
            oval(...polar(angle, 1.213), 0.106, 0.092, turn, feather),
            oval(...polar(angle, 1.232), 0.072, 0.062, turn, '#ffd23f'),
            oval(...polar(angle, 1.238), 0.05, 0.044, turn, '#1fb8c9'),
            oval(...polar(angle, 1.243), 0.027, 0.025, turn, '#2a1266'),
            disc(...polar(angle, 1.254), 0.009, '#ffffff'),
          ];
        }),
        ring(1.085, 1.146, '#4a0a2c'),
        ring(1.085, 1.136, '#ffc02e'),
        ring(1.085, 1.098, '#fff6cf'),
        ...around(count, (angle, index) => [oval(...polar(angle + half, 1.117), 0.03, 0.015, angle + half - Math.PI / 2, index % 2 === 0 ? '#1fb8c9' : '#f0372b')]),
      ]);
    },
    speed: 0.03, breath: 0.008,
  },
};

export function hasRimEffect(id: string): boolean {
  return Object.hasOwn(KINDS, id);
}

/** Something around the hole, on the ground outside the rim. Its size is in radii. */
export class RimEffect {
  readonly mesh: Mesh<BufferGeometry, MeshBasicMaterial>;
  readonly #kind: Kind;
  readonly #still: boolean;
  #time = 0;

  constructor(id: string, still: boolean) {
    this.#kind = KINDS[id]!;
    this.#still = still;
    this.mesh = new Mesh(this.#kind.create().scale(OUTWARDS, 1, OUTWARDS), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -4;
  }

  draw({ x, z, radius }: { readonly x: number; readonly z: number; readonly radius: number }, seconds: number): void {
    if (!this.#still) this.#time += seconds;
    const size = radius * (1 + this.#kind.breath * (1 + Math.sin(this.#time * 2.2)) * 0.5);
    this.mesh.position.set(x, HEIGHT, z);
    this.mesh.rotation.y = this.#time * this.#kind.speed * Math.PI * 2;
    this.mesh.scale.set(size, 1, size);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
