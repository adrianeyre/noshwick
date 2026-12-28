import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, SRGBColorSpace } from 'three';

// What the inside of the hole looks like with each skin. Every one gets darker towards the bottom, so that it is always
// clear that this is a hole and what is about to fall into it. The rim stays as it is.

type Rgb = readonly [number, number, number];

const WIDTH = 512;
const HEIGHT = 256;

const toRgb = (colour: string): Rgb => {
  const { r, g, b } = new Color().setStyle(colour, '');
  return [r, g, b];
};
const mix = (a: Rgb, b: Rgb, share: number): Rgb => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
const step = (from: number, to: number, value: number) => {
  const share = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return share * share * (3 - 2 * share);
};
/** A number from 0 to 1 that looks random and is always the same for the same place. */
const scatter = (index: number, seed: number) => {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43_758.5453;
  return value - Math.floor(value);
};
/** How far apart two places are around the hole, whose end meets its start. */
const around = (a: number, b: number) => Math.abs(((((a - b) % 1) + 1.5) % 1) - 0.5);

/** Gives the colour at a place: `u` goes once around, and `depth` from 0 at the rim to 1 at the bottom. */
type Paint = (u: number, depth: number) => Rgb;

function createDeepSea(): Paint {
  const [light, middle, dark] = ['#35bfc2', '#17638c', '#071831'].map(toRgb) as [Rgb, Rgb, Rgb];
  return (u, depth) => {
    const water = depth < 0.45 ? mix(light, middle, depth / 0.45) : mix(middle, dark, (depth - 0.45) / 0.55);
    // Bright lines of light, as on the floor of a pool.
    const wave = Math.sin(u * Math.PI * 12 + Math.sin(depth * 13 + u * Math.PI * 4) * 1.4) * Math.sin(depth * 17 + Math.sin(u * Math.PI * 10) * 1.8);
    return mix(water, [0.85, 1, 0.97], step(0.12, 0, Math.abs(wave)) * 0.55 * (1 - depth) ** 1.5);
  };
}

function createHumbug(): Paint {
  const [pink, cream, dark] = ['#e2587e', '#fff1f4', '#3a0a20'].map(toRgb) as [Rgb, Rgb, Rgb];
  return (u, depth) => {
    const place = (((u * 9 + depth * 1.6) % 1) + 1) % 1;
    const edge = Math.min(Math.abs(place - 0.5), place, 1 - place);
    const stripe = mix(pink, cream, place < 0.5 ? step(0, 0.02, edge) * 0.5 + 0.5 : 0.5 - step(0, 0.02, edge) * 0.5);
    return mix(stripe, dark, Math.min(1, 0.1 + depth * 1.05));
  };
}

function createLava(): Paint {
  const [rock, deep, hot, glow] = ['#4a2420', '#160506', '#ff5a1f', '#ffc845'].map(toRgb) as [Rgb, Rgb, Rgb, Rgb];
  const [columns, rows] = [11, 4];
  return (u, depth) => {
    // Cracks run where two stones are equally near.
    let [first, second] = [9, 9];
    const [column, row] = [Math.floor(u * columns), Math.floor(depth * rows)];
    for (let i = column - 1; i <= column + 1; i += 1) {
      for (let j = row - 1; j <= row + 1; j += 1) {
        const id = (((i % columns) + columns) % columns) + j * columns;
        const across = i + 0.15 + 0.7 * scatter(id, 1) - u * columns;
        const down = j + 0.15 + 0.7 * scatter(id, 2) - depth * rows;
        const away = Math.hypot(across, down);
        if (away < first) [first, second] = [away, first];
        else if (away < second) second = away;
      }
    }
    const crack = second - first;
    const stone = mix(rock, deep, depth);
    const lit = mix(stone, hot, step(0.2, 0.03, crack) * (1 - depth * 0.75));
    return mix(lit, glow, step(0.08, 0.01, crack) * (1 - depth) ** 1.4);
  };
}

function createNightSky(): Paint {
  const [dusk, night, dark] = ['#5a4fc0', '#26296f', '#070818'].map(toRgb) as [Rgb, Rgb, Rgb];
  const stars = Array.from({ length: 90 }, (_, index) => ({
    u: scatter(index, 3),
    depth: scatter(index, 4) * 0.85,
    size: 0.012 + 0.022 * scatter(index, 5) ** 3,
  }));
  return (u, depth) => {
    let colour = depth < 0.4 ? mix(dusk, night, depth / 0.4) : mix(night, dark, (depth - 0.4) / 0.6);
    for (const star of stars) {
      // The wall is about 6.3 radii round and 2.4 deep, so this keeps the stars round.
      const [across, down] = [Math.abs(around(u, star.u) * 6.28), Math.abs((depth - star.depth) * 2.4)];
      if (across > star.size * 3 || down > star.size * 3) continue;
      // Four points.
      const away = (Math.sqrt(across) + Math.sqrt(down)) ** 2;
      colour = mix(colour, [1, 0.96, 0.78], step(star.size * 3, star.size, away) * (1 - depth * 0.6));
    }
    return colour;
  };
}

function createHoneycomb(): Paint {
  const [honey, amber, wax, dark] = ['#ffc83a', '#d97a0f', '#fff0b0', '#2a1204'].map(toRgb) as [Rgb, Rgb, Rgb, Rgb];
  const [columns, rows] = [18, 7];
  return (u, depth) => {
    // The two nearest middles of cells, whose rows are half a cell apart. A wall runs where both are equally near.
    let [first, second, nearest] = [9, 9, 0];
    const row = Math.floor(depth * rows);
    for (let j = row - 1; j <= row + 1; j += 1) {
      const shift = (((j % 2) + 2) % 2) / 2;
      const column = Math.floor(u * columns - shift);
      for (let i = column - 1; i <= column + 1; i += 1) {
        const away = Math.hypot(i + 0.5 + shift - u * columns, (j + 0.5 - depth * rows) * 0.87);
        if (away < first) [first, second, nearest] = [away, first, ((i % columns) + columns) % columns + j * columns];
        else if (away < second) second = away;
      }
    }
    const wall = step(0.17, 0.07, second - first);
    // Each cell is as full as chance has it, with light on the honey's upper edge.
    const full = scatter(nearest, 6);
    const cell = mix(mix(amber, honey, 0.25 + full * 0.75), wax, step(0.32, 0.1, first) * 0.45 * full);
    return mix(mix(cell, wax, wall * 0.85), dark, Math.min(1, 0.04 + depth * 1.05));
  };
}

function createNorthernLights(): Paint {
  const [night, dark, green, blue, violet] = ['#17275c', '#040714', '#5dffb0', '#38c8ff', '#c65bff'].map(toRgb) as [Rgb, Rgb, Rgb, Rgb, Rgb];
  const stars = Array.from({ length: 60 }, (_, index) => ({ u: scatter(index, 7), depth: scatter(index, 8) * 0.9 }));
  return (u, depth) => {
    let colour = mix(night, dark, step(0.1, 0.9, depth));
    for (const star of stars) colour = mix(colour, [1, 1, 1], step(0.03, 0.01, Math.hypot(around(u, star.u) * 6.28, (depth - star.depth) * 2.4)) * 0.8 * (1 - depth));
    // Three curtains, each sharp at its foot and fading upwards, with folds that run from top to bottom.
    for (const [index, light] of [violet, blue, green].entries()) {
      const turn = u * Math.PI * 2;
      const foot = 0.3 + index * 0.17 + 0.07 * Math.sin(turn * 2 + index * 2.1) + 0.035 * Math.sin(turn * 5 + index * 1.3);
      const above = foot - depth;
      const folds = 0.62 + 0.38 * Math.sin(turn * 24 + 5 * Math.sin(turn * 3 + index));
      const glow = above < 0 ? step(-0.03, 0, above) : (1 - step(0, 0.36, above)) * folds;
      colour = mix(colour, light, glow * 0.85 * (1 - depth * 0.75));
    }
    return colour;
  };
}

function createGalaxy(): Paint {
  const [violet, dark, rose, blue, gold] = ['#3a1a78', '#05030f', '#ff5fa8', '#4fb4ff', '#ffe6a3'].map(toRgb) as [Rgb, Rgb, Rgb, Rgb, Rgb];
  const stars = Array.from({ length: 170 }, (_, index) => ({ u: scatter(index, 9), depth: scatter(index, 10) * 0.92, size: 0.008 + 0.03 * scatter(index, 11) ** 6, tint: scatter(index, 12) }));
  return (u, depth) => {
    const turn = u * Math.PI * 2;
    // Clouds that wind down towards the middle in four arms, two of each colour.
    const wave = Math.sin(turn * 2 - depth * 9) + 0.34 * Math.sin(turn * 5 + depth * 14) + 0.22 * Math.sin(turn * 11 - depth * 23);
    const arm = step(0.1, 1.25, wave);
    const other = step(0.1, 1.25, -wave);
    let colour = mix(violet, dark, step(0.05, 0.85, depth));
    colour = mix(colour, rose, arm * 0.8 * (1 - depth) ** 0.8);
    colour = mix(colour, blue, other * 0.75 * (1 - depth) ** 0.8);
    colour = mix(colour, gold, step(0.95, 1.5, wave) * 0.85 * (1 - depth));
    for (const star of stars) {
      const [across, down] = [Math.abs(around(u, star.u) * 6.28), Math.abs((depth - star.depth) * 2.4)];
      const reach = star.size * 4;
      if (across > reach || down > reach) continue;
      const away = star.size > 0.02 ? (Math.sqrt(across) + Math.sqrt(down)) ** 2 : Math.hypot(across, down) * 1.6;
      colour = mix(colour, star.tint > 0.6 ? gold : [1, 1, 1], step(reach, star.size, away) * (1 - depth * 0.7));
    }
    return colour;
  };
}

const PAINTS: Readonly<Record<string, () => Paint>> = {
  'deep-sea': createDeepSea,
  humbug: createHumbug,
  lava: createLava,
  'night-sky': createNightSky,
  honeycomb: createHoneycomb,
  'northern-lights': createNorthernLights,
  galaxy: createGalaxy,
};

export interface Skin {
  readonly texture: DataTexture;
  /** The colour at the very bottom. */
  readonly floor: Color;
}

export function hasSkin(id: string): boolean {
  return Object.hasOwn(PAINTS, id);
}

/** Paints the wall of the hole, or returns null for the usual one. */
export function createSkin(id: string | null): Skin | null {
  if (id === null || !hasSkin(id)) return null;
  const paint = PAINTS[id]!();
  const data = new Uint8Array(WIDTH * HEIGHT * 4);
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const colour = paint(x / WIDTH, 1 - (y + 0.5) / HEIGHT);
      const at = (y * WIDTH + x) * 4;
      for (let channel = 0; channel < 3; channel += 1) data[at + channel] = Math.round(255 * Math.min(1, Math.max(0, colour[channel]!)));
      data[at + 3] = 255;
    }
  }
  const texture = new DataTexture(data, WIDTH, HEIGHT, RGBAFormat);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  // The average of the lowest row, so that the wall runs into the floor.
  const sum = [0, 0, 0];
  for (let x = 0; x < WIDTH; x += 1) for (const channel of [0, 1, 2]) sum[channel]! += data[x * 4 + channel]! / 255 / WIDTH;
  return { texture, floor: new Color().setRGB(sum[0]!, sum[1]!, sum[2]!, SRGBColorSpace) };
}
