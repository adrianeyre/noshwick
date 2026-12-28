import { ICE_ROUNDING, roundCorners, type LevelFile, type Spot, type Surface } from '@noshwick/simulation';
import { BufferGeometry, Color, Float32BufferAttribute, MeshStandardMaterial, type Uniform, type Vector3 } from 'three';

type GroundLayout = LevelFile['layout']['ground'];

/** Metres that a soft edge wanders in and out. Hard edges are straight. */
const SOFTNESS: Partial<Record<Surface, number>> = { mud: 0.45, soil: 0.18, straw: 0.5, path: 0.3, gravel: 0.12, earth: 0.4, snow: 0.45, ice: 0.3, sand: 0.4, seabed: 0.4 };
/** Patches with round corners, as a share of half their shorter side. Physics rounds ice in the same way. */
const ROUNDING: Partial<Record<Surface, number>> = { ice: ICE_ROUNDING, snow: ICE_ROUNDING };
/** Metres between the start of one dash on a road and the next. */
const DASHES = 3;
/** Further than any edge, for the ends of a strip that has none. */
const ENDLESS = 10_000;

/** A colour as the shader needs it. */
export function rgb(hex: string): string {
  return `vec3(${new Color(hex).toArray().map((channel) => channel.toFixed(4)).join(', ')})`;
}

export const NOISE = `
  float scatter(vec2 at) { return fract(sin(dot(mod(at, 289.0), vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 at) {
    vec2 cell = floor(at);
    vec2 part = smoothstep(0.0, 1.0, fract(at));
    return mix(
      mix(scatter(cell), scatter(cell + vec2(1.0, 0.0)), part.x),
      mix(scatter(cell + vec2(0.0, 1.0)), scatter(cell + vec2(1.0, 1.0)), part.x),
      part.y);
  }
  /** 1 inside a line of a width around 0, with an edge as sharp as the screen can show. */
  float line(float away, float width) {
    float blur = fwidth(away) + 0.0001;
    return 1.0 - smoothstep(width * 0.5 - blur * 0.5, width * 0.5 + blur * 0.5, abs(away));
  }
  /** Hides a pattern that has become too fine for the screen, which would otherwise shimmer. */
  float clear(vec2 at, float size) { return 1.0 - smoothstep(0.25, 0.6, max(fwidth(at.x), fwidth(at.y)) / size); }
`;

/** Dark grey with a fine grain, which roads and crossings share. */
const TARMAC = `
    vec3 paint = mix(${rgb('#6d6a78')}, ${rgb('#64616f')}, smoothstep(0.3, 0.7, noise(at * 0.6)));
    paint *= mix(1.0, 0.92 + 0.16 * scatter(floor(at * 22.0)), clear(at, 0.045));`;

/** Sea water with soft ripples. It needs `swim`, the spot as the water carries it, so that moving water can share it. */
export const SEA_PAINT = `
    vec2 warp = swim + 0.9 * vec2(noise(swim * 0.45), noise(swim * 0.45 + 31.0));
    vec3 paint = mix(${rgb('#3f9fb5')}, ${rgb('#58b7c4')}, smoothstep(0.25, 0.75, noise(warp * 0.32)));
    float crest = abs(noise(warp * vec2(0.8, 1.35)) - 0.5);
    paint = mix(paint, ${rgb('#a5dfdf')}, 0.5 * (1.0 - smoothstep(0.012, 0.05, crest)) * clear(at, 0.5));`;

/** Large, pale stones laid end to end along the edge of a quay. It needs `along`, the metres along that edge. */
export const COPING_PAINT = `
    vec3 paint = mix(${rgb('#e4d8c0')}, ${rgb('#d3c5ab')}, scatter(vec2(floor(along / 1.7), 5.0)));
    paint *= 0.96 + 0.08 * noise(at * 6.0);
    paint = mix(paint, ${rgb('#a2937c')}, 0.7 * smoothstep(0.815, 0.835, abs(fract(along / 1.7) - 0.5) * 1.7) * clear(at, 0.15));`;

/**
 * How each surface is painted. \`at\` is the spot on the ground in metres, \`place\` the same measured across and
 * along the patch from its middle, \`inside\` metres from its edge, and \`run\` dashes along a strip. None may name
 * something \`edge\` or \`hole\`, which would hide where those are.
 */
const PAINT: Record<Surface, string> = {
  meadow: `
    vec2 square = floor(at / 2.0);
    vec3 paint = mix(${rgb('#8fce7c')}, ${rgb('#86c673')}, mod(square.x + square.y, 2.0));`,
  grass: `
    vec3 paint = mix(${rgb('#8acb74')}, ${rgb('#7fc069')}, smoothstep(0.35, 0.65, noise(at * 0.5)));
    paint *= mix(1.0, 0.94 + 0.12 * noise(at * vec2(34.0, 14.0)), clear(at, 0.05));
    paint = mix(paint, ${rgb('#69a957')}, 0.7 * (1.0 - smoothstep(0.06, 0.14, inside)));`,
  paving: `
    vec2 slab = at / vec2(1.5, 1.0) + vec2(0.5 * mod(floor(at.y), 2.0), 0.0);
    vec2 joint = abs(fract(slab) - 0.5) * vec2(1.5, 1.0);
    float gap = max(smoothstep(0.725, 0.742, joint.x), smoothstep(0.475, 0.492, joint.y));
    vec3 paint = mix(${rgb('#d9cdb8')}, ${rgb('#cdbfa8')}, scatter(floor(slab)));
    paint *= 0.97 + 0.06 * noise(at * 7.0);
    paint = mix(paint, ${rgb('#b3a48d')}, 0.75 * gap * clear(at, 0.2));`,
  tiles: `
    vec2 tile = floor(at / 1.2);
    vec2 joint = abs(fract(at / 1.2) - 0.5) * 1.2;
    vec3 paint = mix(${rgb('#efe6d3')}, ${rgb('#d3e2db')}, mod(tile.x + tile.y, 2.0));
    paint *= 0.975 + 0.05 * scatter(tile);
    // A soft sheen, as if it had just been mopped.
    paint *= 0.985 + 0.035 * noise(at * 0.45);
    paint = mix(paint, ${rgb('#b9b3a4')}, 0.7 * smoothstep(0.578, 0.592, max(joint.x, joint.y)) * clear(at, 0.1));`,
  floorboards: `
    float row = floor(at.y / 0.62);
    float along = at.x / 5.2 + 0.37 * mod(row, 5.0);
    float seed = scatter(vec2(floor(along), row));
    vec2 gap = vec2((0.5 - abs(fract(along) - 0.5)) * 5.2, (0.5 - abs(fract(at.y / 0.62) - 0.5)) * 0.62);
    // Broad, simplified grain that differs from board to board.
    float grain = noise(vec2(at.x * 0.55 + seed * 40.0, at.y * 5.5)) * 0.7 + noise(vec2(at.x * 1.6, at.y * 17.0 + seed * 20.0)) * 0.3;
    vec3 paint = mix(${rgb('#d8a56c')}, ${rgb('#c48c54')}, smoothstep(0.3, 0.72, grain));
    paint *= 0.95 + 0.1 * seed;
    paint = mix(paint, ${rgb('#8f5f38')}, 0.65 * (1.0 - smoothstep(0.012, 0.03, min(gap.x, gap.y))) * clear(at, 0.12));`,
  carpet: `
    vec3 paint = mix(${rgb('#e9d3c0')}, ${rgb('#dfc4b0')}, smoothstep(0.3, 0.7, noise(at * 0.55)));
    paint *= mix(1.0, 0.93 + 0.14 * scatter(floor(at * 16.0)), clear(at, 0.06));
    paint *= mix(1.0, 0.96 + 0.08 * noise(at * 9.0), clear(at, 0.1));`,
  rug: `
    vec2 weave = abs(fract(place / 1.5) - 0.5);
    float diamond = weave.x + weave.y;
    vec3 paint = mix(${rgb('#5b9aa0')}, ${rgb('#f3e2c6')}, line(diamond - 0.5, 0.14));
    paint = mix(paint, ${rgb('#e58f6f')}, 1.0 - smoothstep(0.15, 0.15 + fwidth(diamond), diamond));
    // Bands around the edge, from the inside outwards.
    paint = mix(paint, ${rgb('#f3e2c6')}, 1.0 - smoothstep(0.82, 0.82 + fwidth(inside), inside));
    paint = mix(paint, ${rgb('#c9574a')}, 1.0 - smoothstep(0.66, 0.66 + fwidth(inside), inside));
    paint = mix(paint, ${rgb('#f3e2c6')}, 1.0 - smoothstep(0.24, 0.24 + fwidth(inside), inside));
    paint = mix(paint, ${rgb('#cbb390')}, step(inside, 0.24) * 0.6 * smoothstep(0.2, 0.3, abs(fract((place.x + place.y) * 5.0) - 0.5)) * clear(at, 0.1));
    paint *= mix(1.0, 0.94 + 0.12 * noise(at * vec2(26.0, 11.0)), clear(at, 0.05));`,
  road: `
${TARMAC}
    float middle = line(place.x, 0.16) * step(0.25, abs(fract(run) - 0.5));
    paint = mix(paint, ${rgb('#f8ead0')}, 0.92 * middle);
    float kerb = 1.0 - smoothstep(0.26, 0.26 + fwidth(inside), inside);
    vec3 stone = ${rgb('#efe4cf')} * (0.96 + 0.06 * noise(at * 5.0));
    paint = mix(paint, mix(stone, ${rgb('#a99c88')}, 1.0 - smoothstep(0.0, 0.06, 0.26 - inside)), kerb);`,
  crossing: `
    float bar = abs(fract(place.y / 1.1) - 0.5) * 1.1;
    float stripe = 1.0 - smoothstep(0.27, 0.27 + fwidth(place.y), bar);
${TARMAC}
    paint = mix(paint, ${rgb('#fbf1dc')} * (0.95 + 0.07 * noise(at * 9.0)), stripe);
    // Covers the road's middle line, but not its kerbs.
    cover *= step(0.3, vPatch.w - abs(vPatch.y));`,
  mud: `
    float wet = noise(at * 0.9) * 0.6 + noise(at * 2.7) * 0.4;
    vec3 paint = mix(${rgb('#8b5e3a')}, ${rgb('#a87848')}, smoothstep(0.3, 0.7, wet));
    paint = mix(paint, ${rgb('#7b4a2b')}, 0.45 * (1.0 - smoothstep(0.05, 0.35, inside)));`,
  soil: `
    float furrow = 0.5 + 0.5 * cos(place.x * 6.98132 + 0.5 * noise(at * 1.3));
    vec3 paint = mix(${rgb('#7b4a2b')}, ${rgb('#a9703f')}, smoothstep(0.15, 0.85, furrow));
    paint *= mix(1.0, 0.9 + 0.2 * noise(at * 9.0), clear(at, 0.12));`,
  straw: `
    float stalks = noise(at * vec2(4.0, 26.0)) * 0.5 + noise((at.yx + at) * vec2(20.0, 3.5)) * 0.5;
    vec3 paint = mix(${rgb('#c79a42')}, ${rgb('#f0d27c')}, smoothstep(0.25, 0.7, stalks));`,
  path: `
    vec3 paint = mix(${rgb('#cfa873')}, ${rgb('#dcb983')}, smoothstep(0.3, 0.7, noise(at * 0.8)));
    float pebble = smoothstep(0.86, 0.93, noise(at * 5.5)) * clear(at, 0.2);
    paint = mix(paint, ${rgb('#efdcb8')}, 0.6 * pebble);
    paint = mix(paint, ${rgb('#b98f5c')}, 0.4 * (1.0 - smoothstep(0.0, 0.3, inside)));`,
  lawn: `
    // Mown up and down, so that each stripe leans the other way and catches the light differently.
    float stripe = abs(fract(at.x / 5.0) - 0.5) * 5.0 - 1.25;
    float leans = smoothstep(-0.12, 0.12, stripe + 0.12 * (noise(at * vec2(3.0, 1.1)) - 0.5));
    vec3 paint = mix(${rgb('#8bcb6c')}, ${rgb('#74b957')}, leans);
    paint *= 0.97 + 0.06 * noise(at * 0.35);
    paint *= mix(1.0, 0.93 + 0.14 * noise(at * vec2(30.0, 9.0)), clear(at, 0.06));`,
  // Rounded pebbles: each spot belongs to the nearest of a scattered grid of them.
  gravel: `
    vec2 grid = at * 5.5;
    vec2 cell = floor(grid);
    vec3 nearest = vec3(9.0, 9.0, 0.0);
    for (int x = -1; x <= 1; x += 1) for (int y = -1; y <= 1; y += 1) {
      vec2 other = cell + vec2(x, y);
      vec2 middle = other + 0.15 + 0.7 * vec2(scatter(other), scatter(other + 57.0));
      float away = distance(grid, middle);
      if (away < nearest.x) nearest = vec3(away, nearest.x, scatter(other + 113.0));
      else nearest.y = min(nearest.y, away);
    }
    float shown = clear(at, 0.18);
    vec3 paint = mix(${rgb('#c9b796')}, ${rgb('#f0e6d0')}, mix(0.55, nearest.z, shown));
    paint = mix(paint, ${rgb('#a3937c')}, 0.5 * step(0.86, nearest.z) * shown);
    paint *= mix(0.95, 0.78 + 0.26 * smoothstep(0.02, 0.4, nearest.y - nearest.x), shown);
    paint = mix(paint, ${rgb('#9c8567')}, 0.55 * (1.0 - smoothstep(0.02, 0.16, inside)));`,
  // Rows of worn stone blocks, each a little different.
  quay: `
    float row = floor(at.y / 0.95);
    vec2 block = vec2(at.x / 1.55 + 0.5 * mod(row, 2.0), at.y / 0.95);
    vec2 joint = abs(fract(block) - 0.5) * vec2(1.55, 0.95);
    vec2 worn = joint - vec2(0.66, 0.36);
    // Their corners are worn round.
    float gap = smoothstep(0.075, 0.1, length(max(worn, 0.0)));
    float seed = scatter(floor(block));
    vec3 paint = mix(${rgb('#bdb3a6')}, ${rgb('#a69d94')}, seed);
    paint = mix(paint, ${rgb('#c9b79c')}, 0.55 * step(0.82, seed));
    paint *= 0.95 + 0.1 * noise(at * 3.1);
    paint *= mix(1.0, 0.96 + 0.08 * noise(at * 15.0), clear(at, 0.1));
    paint = mix(paint, ${rgb('#857a70')}, 0.75 * gap * clear(at, 0.16));
    paint = mix(paint, ${rgb('#8f958a')}, 0.3 * smoothstep(0.62, 0.8, noise(at * 0.38)));`,
  // Woven rush mats with cloth borders, laid so that no four corners meet.
  tatami: `
    vec2 pair = floor(at / 3.0);
    vec2 within = fract(at / 3.0) * 3.0;
    bool across = mod(pair.x + pair.y, 2.0) > 0.5;
    vec2 mat = across ? within : within.yx;
    float side = step(1.5, mat.y);
    vec2 joint = min(vec2(mat.x, mat.y - 1.5 * side), vec2(3.0 - mat.x, 1.5 * (side + 1.0) - mat.y));
    vec3 paint = mix(${rgb('#d9d3a0')}, ${rgb('#cbc78e')}, scatter(pair + side * 19.0));
    paint *= mix(1.0, 0.93 + 0.12 * noise(vec2(mat.x * 3.0, mat.y * 42.0)), clear(at, 0.05));
    paint *= 0.97 + 0.06 * noise(at * 0.9);
    paint = mix(paint, ${rgb('#4f7a63')}, 0.9 * (1.0 - smoothstep(0.085, 0.085 + fwidth(joint.y) + 0.004, joint.y)));
    paint = mix(paint, ${rgb('#a59c6a')}, 0.8 * (1.0 - smoothstep(0.012, 0.03, min(joint.x, joint.y))) * clear(at, 0.12));`,
  // Wind-blown snow, blue in its hollows, with a few grains that catch the light.
  snow: `
    float drift = noise(at * vec2(0.22, 0.4)) * 0.65 + noise(at * vec2(0.8, 1.3) + 9.0) * 0.35;
    vec3 paint = mix(${rgb('#cfe0ec')}, ${rgb('#f4f6f5')}, smoothstep(0.18, 0.72, drift));
    float ripple = noise(vec2(at.x * 0.7 + 1.6 * noise(at * 0.5), at.y * 3.4));
    paint = mix(paint, ${rgb('#c3d8e8')}, 0.28 * smoothstep(0.55, 0.85, ripple) * clear(at, 0.4));
    paint *= mix(1.0, 0.985 + 0.03 * scatter(floor(at * 20.0)), clear(at, 0.05));
    paint = mix(paint, ${rgb('#ffffff')}, 0.7 * step(0.992, scatter(floor(at * 13.0))) * clear(at, 0.08));`,
  // Clear ice over deep blue water, with white cracks, frost and a snowy rim.
  ice: `
    vec3 paint = mix(${rgb('#8fc7dc')}, ${rgb('#b9e0ea')}, smoothstep(0.25, 0.75, noise(at * 0.35) * 0.7 + noise(at * 1.2) * 0.3));
    vec2 bend = at + 0.7 * vec2(noise(at * 0.6), noise(at * 0.6 + 21.0));
    float crack = abs(noise(bend * 0.42) - 0.5) + 0.012 * noise(at * 6.0);
    float finer = abs(noise(bend * 0.9 + 50.0) - 0.5);
    paint = mix(paint, ${rgb('#f1fafb')}, 0.75 * (1.0 - smoothstep(0.004, 0.017, crack)) * clear(at, 0.1));
    paint = mix(paint, ${rgb('#e3f4f7')}, 0.4 * (1.0 - smoothstep(0.004, 0.016, finer)) * clear(at, 0.08));
    // Long soft streaks, as light lies on something polished.
    paint = mix(paint, ${rgb('#e6f6f8')}, 0.42 * smoothstep(0.62, 0.9, noise(vec2((at.x + at.y) * 0.9, (at.x - at.y) * 0.12))));
    paint = mix(paint, ${rgb('#eef4f6')}, 0.85 * (1.0 - smoothstep(0.1, 0.55, inside)));
    rough = 0.42;`,
  // Dry sand in low ripples, with a few shells.
  sand: `
    vec3 paint = mix(${rgb('#ecd29b')}, ${rgb('#e0c086')}, smoothstep(0.25, 0.75, noise(at * 0.3) * 0.6 + noise(at * 1.1) * 0.4));
    float ripple = fract(at.y * 1.15 + 1.3 * noise(at * 0.42) + 0.25 * noise(at * 1.7));
    paint *= mix(1.0, 0.955 + 0.075 * smoothstep(0.0, 0.7, ripple) * (1.0 - smoothstep(0.85, 1.0, ripple)), clear(at, 0.45));
    paint *= mix(1.0, 0.95 + 0.1 * scatter(floor(at * 24.0)), clear(at, 0.045));
    vec2 square = floor(at / 1.1);
    vec2 middle = (square + 0.25 + 0.5 * vec2(scatter(square), scatter(square + 7.0))) * 1.1;
    float shell = step(0.86, scatter(square + 11.0)) * clear(at, 0.12);
    paint = mix(paint, ${rgb('#fbf0df')}, 0.85 * shell * (1.0 - smoothstep(0.045, 0.055, length((at - middle) * vec2(1.0, 1.3)))));`,
  // Sand under shallow water, with the net of light that the waves above throw on it.
  seabed: `
    vec3 paint = mix(${rgb('#9fcdbf')}, ${rgb('#b9d9bd')}, smoothstep(0.25, 0.75, noise(at * 0.28) * 0.6 + noise(at * 1.0) * 0.4));
    float ripple = fract(at.y * 0.95 + 1.5 * noise(at * 0.36));
    paint *= mix(1.0, 0.95 + 0.08 * smoothstep(0.0, 0.7, ripple) * (1.0 - smoothstep(0.85, 1.0, ripple)), clear(at, 0.5));
    vec2 bend = at + 1.1 * vec2(noise(at * 0.55), noise(at * 0.55 + 31.0));
    float net = min(abs(noise(bend * 0.62) - 0.5), abs(noise(bend * 0.62 + 70.0) - 0.5));
    paint = mix(paint, ${rgb('#e2f3dc')}, 0.5 * (1.0 - smoothstep(0.0, 0.045, net)));
    paint = mix(paint, ${rgb('#7fb7b4')}, 0.3 * smoothstep(0.55, 0.9, noise(at * 0.16 + 12.0)));
    paint *= mix(1.0, 0.96 + 0.08 * scatter(floor(at * 20.0)), clear(at, 0.05));`,
  // Big painted steel plates, bolted at their corners, with a raised pattern on every other one.
  plating: `
    vec2 plate = floor(at / 2.8);
    vec2 plateAt = fract(at / 2.8) * 2.8;
    vec2 joint = min(plateAt, 2.8 - plateAt);
    float seed = scatter(plate);
    vec3 paint = mix(${rgb('#a9b6bd')}, ${rgb('#99a8b1')}, seed);
    vec2 stud = fract(vec2(at.x + at.y, at.x - at.y) * 1.9) - 0.5;
    float lean = mod(floor((at.x + at.y) * 1.9) + floor((at.x - at.y) * 1.9), 2.0);
    float raised = 1.0 - smoothstep(0.0, 0.05, length(lean > 0.5 ? stud * vec2(1.0, 3.2) : stud * vec2(3.2, 1.0)) - 0.3);
    paint = mix(paint, ${rgb('#bdc8cc')}, 0.55 * raised * step(1.0, mod(plate.x + plate.y, 2.0)) * step(0.22, min(joint.x, joint.y)) * clear(at, 0.2));
    paint *= 0.97 + 0.06 * noise(at * 0.7);
    paint = mix(paint, ${rgb('#6d7d88')}, 0.8 * (1.0 - smoothstep(0.02, 0.04, min(joint.x, joint.y))) * clear(at, 0.12));
    paint = mix(paint, ${rgb('#dbe1e0')}, 0.8 * (1.0 - smoothstep(0.045, 0.06, distance(joint, vec2(0.2)))) * clear(at, 0.12));
    rough = 0.7;`,
  // Large cut stones of three sizes, dry and sun-warmed, with sand in their joints.
  flagstones: `
    float row = floor(at.y / 1.5);
    float seed0 = scatter(vec2(row, 5.0));
    float wide = 1.9 + 0.9 * seed0;
    vec2 block = vec2(at.x / wide + seed0 * 7.0, at.y / 1.5);
    vec2 joint = (0.5 - abs(fract(block) - 0.5)) * vec2(wide, 1.5);
    float seed = scatter(floor(block));
    vec3 paint = mix(${rgb('#d9c39c')}, ${rgb('#c8b089')}, seed);
    paint = mix(paint, ${rgb('#e3d2b0')}, 0.5 * step(0.8, seed));
    paint *= 0.95 + 0.1 * noise(at * 2.3 + seed * 30.0);
    paint *= mix(1.0, 0.965 + 0.07 * noise(at * 14.0), clear(at, 0.1));
    float worn = 0.035 + 0.03 * noise(at * 5.0);
    paint = mix(paint, ${rgb('#a88c63')}, 0.75 * (1.0 - smoothstep(worn, worn + 0.03, min(joint.x, joint.y))) * clear(at, 0.16));`,
  // Weathered timber laid across a jetty, with gaps between the planks and a nail at each end.
  planks: `
    float row = floor(at.y / 0.52);
    float seed = scatter(vec2(row, 7.0));
    float gap = (0.5 - abs(fract(at.y / 0.52) - 0.5)) * 0.52;
    float grain = noise(vec2(at.x * 0.7 + seed * 30.0, at.y * 7.0)) * 0.7 + noise(vec2(at.x * 1.9, at.y * 21.0)) * 0.3;
    vec3 paint = mix(${rgb('#b8986f')}, ${rgb('#9a7b58')}, smoothstep(0.3, 0.72, grain));
    paint *= 0.9 + 0.2 * seed;
    vec2 nail = vec2(abs(fract(at.x / 2.4) - 0.5) * 2.4 - 1.0, fract(at.y / 0.52) * 0.52 - 0.26);
    paint = mix(paint, ${rgb('#5c4a3c')}, 0.8 * (1.0 - smoothstep(0.03, 0.05, length(nail))) * clear(at, 0.08));
    paint = mix(paint, ${rgb('#5a4433')}, 0.85 * (1.0 - smoothstep(0.015, 0.035, gap)) * clear(at, 0.12));
    paint = mix(paint, ${rgb('#6b5039')}, 0.8 * (1.0 - smoothstep(0.1, 0.14, inside)));`,
  sea: `
    vec2 swim = at;
${SEA_PAINT}`,
  checks: `
    vec2 tile = floor(at / 1.6);
    vec2 joint = abs(fract(at / 1.6) - 0.5) * 1.6;
    vec3 paint = mix(${rgb('#f3e7d2')}, ${rgb('#a9cbc6')}, mod(tile.x + tile.y, 2.0));
    paint *= 0.97 + 0.05 * scatter(tile);
    paint = mix(paint, paint * 1.05, smoothstep(0.35, 0.65, noise(at * 0.7)));
    float seam = smoothstep(0.768, 0.78, max(joint.x, joint.y));
    paint = mix(paint, ${rgb('#cbbba2')}, 0.85 * seam * clear(at, 0.12));`,
  boards: `
    float row = floor(at.y / 0.8);
    float along = at.x / 4.8 + scatter(vec2(row, 3.0));
    vec2 joint = abs(vec2(fract(along), fract(at.y / 0.8)) - 0.5) * vec2(4.8, 0.8);
    vec3 paint = mix(${rgb('#d3a066')}, ${rgb('#bd8650')}, scatter(vec2(floor(along), row)));
    float grain = noise(vec2(at.x * 1.1, at.y * 13.0 + row * 7.0));
    paint = mix(paint, ${rgb('#a87343')}, 0.34 * smoothstep(0.45, 0.8, grain) * clear(at, 0.09));
    float gap = max(smoothstep(2.385, 2.394, joint.x), smoothstep(0.384, 0.393, joint.y));
    paint = mix(paint, ${rgb('#7b4a2b')}, 0.7 * gap * clear(at, 0.1));`,
  earth: `
    // Packed ground, with soft patches of damp and dry, a few stones and the faint tracks of machines.
    vec3 paint = mix(${rgb('#cfa16d')}, ${rgb('#dab07d')}, smoothstep(0.2, 0.8, noise(at * 0.32) * 0.6 + noise(at * 1.3) * 0.4));
    paint = mix(paint, ${rgb('#b98757')}, 0.3 * smoothstep(0.5, 0.95, noise(at * 0.2 + 40.0)));
    // One small round stone in some of the squares, lit from the same side as everything else.
    vec2 square = floor(at / 0.55);
    vec2 middle = (square + 0.25 + 0.5 * vec2(scatter(square), scatter(square + 7.0))) * 0.55;
    float size = 0.03 + 0.05 * scatter(square + 3.0);
    float some = step(0.72, scatter(square + 11.0)) * clear(at, 0.12);
    paint *= 1.0 - 0.22 * some * (1.0 - smoothstep(size, size * 1.5, length(at - middle - vec2(0.018, -0.012))));
    paint = mix(paint, ${rgb('#ead3ac')}, 0.8 * some * (1.0 - smoothstep(size * 0.8, size, length((at - middle) * vec2(1.0, 1.25)))));
    paint *= mix(1.0, 0.95 + 0.1 * noise(at * 13.0), clear(at, 0.08));
    paint = mix(paint, ${rgb('#a87a4c')}, 0.35 * (1.0 - smoothstep(0.0, 0.35, inside)));`,
  concrete: `
    vec2 slab = floor(at / 6.0);
    vec2 joint = (0.5 - abs(fract(at / 6.0) - 0.5)) * 6.0;
    vec3 paint = mix(${rgb('#d3cdc4')}, ${rgb('#c4beb6')}, smoothstep(0.3, 0.7, noise(at * 0.5)));
    paint *= 0.975 + 0.05 * scatter(slab);
    // Swept with a broom while it was wet.
    paint *= mix(1.0, 0.97 + 0.06 * noise(at * vec2(2.0, 22.0)), clear(at, 0.05));
    paint = mix(paint, ${rgb('#a39c93')}, 0.7 * (1.0 - smoothstep(0.035, 0.06, min(joint.x, joint.y))) * clear(at, 0.12));
    paint = mix(paint, ${rgb('#e4dfd6')}, 1.0 - smoothstep(0.1, 0.14, inside));`,
  terrazzo: `
    vec2 slab = floor(at / 2.4);
    vec2 joint = abs(fract(at / 2.4) - 0.5) * 2.4;
    vec3 paint = mix(${rgb('#ece3d3')}, ${rgb('#e2d8c8')}, scatter(slab));
    // Chips of stone in three colours, which melt into the floor from further away.
    vec2 cell = floor(at * 11.0);
    vec2 spot = vec2(scatter(cell), scatter(cell + 17.0)) * 0.6 + 0.2;
    float seed = scatter(cell + 31.0);
    float chip = 1.0 - smoothstep(0.1 + 0.16 * seed, 0.16 + 0.18 * seed, distance(fract(at * 11.0), spot));
    vec3 stone = seed < 0.4 ? ${rgb('#c9a98c')} : seed < 0.75 ? ${rgb('#9fb4b4')} : ${rgb('#8d8691')};
    paint = mix(paint, stone, 0.3 * chip * step(0.35, scatter(cell + 53.0)) * clear(at, 0.06));
    // A soft sheen, as if it had just been polished.
    paint *= 0.98 + 0.04 * noise(at * 0.4);
    paint = mix(paint, ${rgb('#c2a878')}, 0.75 * smoothstep(1.172, 1.184, max(joint.x, joint.y)) * clear(at, 0.1));`,
  apron: `
    vec2 slab = floor(at / 4.0);
    vec2 joint = abs(fract(at / 4.0) - 0.5) * 4.0;
    vec3 paint = mix(${rgb('#c3c1c0')}, ${rgb('#b5b3b4')}, scatter(slab));
    paint *= mix(1.0, 0.95 + 0.1 * scatter(floor(at * 18.0)), clear(at, 0.055));
    // Old marks, where wheels and rain have been.
    paint = mix(paint, ${rgb('#98959b')}, 0.3 * smoothstep(0.55, 0.85, noise(at * vec2(0.35, 0.9))));
    paint = mix(paint, ${rgb('#85828a')}, 0.8 * smoothstep(1.955, 1.97, max(joint.x, joint.y)) * clear(at, 0.12));`,
  taxiway: `
${TARMAC}
    // A yellow line to steer along, and a double one at each side.
    float sides = line(inside - 0.35, 0.12) + line(inside - 0.62, 0.12);
    paint = mix(paint, ${rgb('#f5b52e')} * (0.95 + 0.07 * noise(at * 9.0)), 0.92 * min(1.0, line(place.x, 0.2) + sides));`,
  mat: `
    float weave = 0.94 + 0.08 * noise(at * vec2(26.0, 9.0));
    float band = smoothstep(0.32, 0.32 + fwidth(inside), inside) * (1.0 - smoothstep(0.62, 0.62 + fwidth(inside), inside));
    vec2 check = abs(fract(place / 1.2) - 0.5);
    float diamond = 1.0 - smoothstep(0.27, 0.27 + fwidth(place.x) + fwidth(place.y), check.x + check.y);
    vec3 paint = mix(${rgb('#c9493a')}, ${rgb('#dc6b52')}, diamond * step(0.62, inside));
    paint = mix(paint, ${rgb('#f8ead0')}, band);
    paint *= mix(1.0, weave, clear(at, 0.06));`,
};

/** Where the opening is and where the Level ends, which every piece of ground needs. */
export interface GroundShape {
  /** The hole's x, z and radius. */
  readonly hole: Uniform<Vector3>;
  readonly edge: Uniform<{ x: number; y: number }>;
}

/**
 * Ground whose shader leaves out every pixel inside the opening, and darkens what is outside the Level.
 * A patch covers part of the ground beneath it, and needs the attributes that createPatch gives it.
 */
export function createSurfaceMaterial(surface: Surface, shape: GroundShape, isPatch: boolean): MeshStandardMaterial {
  return createPaintedMaterial(surface, PAINT[surface], shape, isPatch, SOFTNESS[surface], {}, ROUNDING[surface]);
}

/**
 * The same with any paint, which sets `paint` from the values that PAINT describes and may change `rough` and `shine`.
 * `extra` are numbers that it can use, by name.
 */
export function createPaintedMaterial(name: string, painting: string, { hole, edge }: GroundShape, isPatch: boolean, softness = 0, extra: Readonly<Record<string, Uniform<number>>> = {}, rounding = 0): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    roughness: 1,
    // Patches lie exactly on the ground, so they are drawn over it in order instead of being raised.
    ...(isPatch && { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }),
  });
  material.customProgramCacheKey = () => `ground ${name} ${isPatch}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms['hole'] = hole;
    shader.uniforms['edge'] = edge;
    Object.assign(shader.uniforms, extra);
    const varyings = `varying vec2 vGround;${isPatch ? '\nvarying vec4 vPatch;\nvarying float vRun;' : ''}`;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${varyings}${isPatch ? '\nattribute vec4 patchPlace;\nattribute float run;' : ''}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vGround = (modelMatrix * vec4(position, 1.0)).xz;${isPatch ? '\nvPatch = patchPlace;\nvRun = run;' : ''}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${varyings}\nuniform vec3 hole;\nuniform vec2 edge;\n${Object.keys(extra).map((each) => `uniform float ${each};\n`).join('')}${NOISE}`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (distance(vGround, hole.xy) < hole.z) discard;')
      .replace(
        '#include <map_fragment>',
        `float rough = 1.0;
        float shine = 0.0;
        {
          vec2 at = vGround;
          vec2 place = ${isPatch ? 'vPatch.xy' : 'at'};
          float run = ${isPatch ? 'vRun' : '0.0'};
          float inside = ${isPatch ? 'min(vPatch.z - abs(vPatch.x), vPatch.w - abs(vPatch.y))' : `${ENDLESS}.0`};
          float cover = 1.0;
          ${isPatch && rounding > 0 ? `{
            vec2 past = vec2(min(vPatch.z, vPatch.w) * ${rounding.toFixed(2)}) - (vPatch.zw - abs(vPatch.xy));
            if (past.x > 0.0 && past.y > 0.0) inside = min(vPatch.z, vPatch.w) * ${rounding.toFixed(2)} - length(past);
          }` : ''}
          ${softness > 0 ? `inside -= ${softness.toFixed(2)} * (0.65 * noise(at * 1.1) + 0.35 * noise(at * 4.3));` : ''}
          ${isPatch ? `cover = smoothstep(0.0, ${softness > 0 ? '0.05 + ' : ''}fwidth(inside), inside);` : ''}
          ${painting}
          vec2 past = abs(at) - edge;
          float outside = max(past.x, past.y);
          paint *= outside > 0.0 ? 0.62 : 1.0;
          paint = mix(paint, vec3(1.0, 0.98, 0.88), 0.8 * step(0.0, outside) * step(outside, 0.25));
          diffuseColor = vec4(paint, cover);
        }`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = shine;');
  };
  return material;
}

interface Corner {
  readonly x: number;
  readonly z: number;
  /** Metres across and along from the middle, and how far each reaches. */
  readonly place: readonly [number, number, number, number];
  readonly run: number;
}

/** Makes flat ground from pairs of corners, each joined to the next pair. */
function createStrip(pairs: readonly (readonly [Corner, Corner])[]): BufferGeometry {
  const corners = pairs.flat();
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(corners.flatMap(({ x, z }) => [x, 0, z]), 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(corners.flatMap(() => [0, 1, 0]), 3));
  geometry.setAttribute('patchPlace', new Float32BufferAttribute(corners.flatMap(({ place }) => place), 4));
  geometry.setAttribute('run', new Float32BufferAttribute(corners.map(({ run }) => run), 1));
  geometry.setIndex(pairs.slice(1).flatMap((_, index) => [0, 1, 2, 2, 1, 3].map((corner) => index * 2 + corner)));
  return geometry;
}

export function createArea({ x, z, width, depth, turn }: GroundLayout['areas'][number]): BufferGeometry {
  const angle = (turn * Math.PI) / 180;
  const corner = (across: number, along: number): Corner => ({
    x: x + across * Math.cos(angle) + along * Math.sin(angle),
    z: z - across * Math.sin(angle) + along * Math.cos(angle),
    place: [across, along, width / 2, depth / 2],
    run: 0,
  });
  const [halfWidth, halfDepth] = [width / 2, depth / 2];
  return createStrip([
    [corner(-halfWidth, -halfDepth), corner(-halfWidth, halfDepth)],
    [corner(halfWidth, -halfDepth), corner(halfWidth, halfDepth)],
  ]);
}

function direction(from: Spot, to: Spot): Spot {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
}

/** A strip of ground along a line. Its `userData.dash` is the number of metres in which `run` grows by one, and `apart` sets how finely it bends. */
export function createPath({ points, width, closed, corner }: Omit<GroundLayout['paths'][number], 'surface'>, apart?: number): BufferGeometry {
  const rounded = roundCorners(points, corner, closed, apart);
  // Two points in one place have no direction between them.
  const line = rounded.filter(([x, z], index) => index === 0 || Math.hypot(x - rounded[index - 1]![0], z - rounded[index - 1]![1]) > 0.001);
  if (closed && Math.hypot(line[0]![0] - line.at(-1)![0], line[0]![1] - line.at(-1)![1]) <= 0.001) line.pop();
  const count = line.length;
  const pointAt = (index: number): Spot => line[closed ? (index + count) % count : Math.min(count - 1, Math.max(0, index))]!;

  const stops = Array.from({ length: closed ? count + 1 : count }, (_, index) => index);
  const lengths: number[] = [];
  stops.forEach((index) => {
    const [x, z] = pointAt(index);
    const [lastX, lastZ] = pointAt(index - 1);
    lengths.push(index === 0 ? 0 : lengths[index - 1]! + Math.hypot(x - lastX, z - lastZ));
  });
  const total = lengths.at(-1)!;
  // A whole number of dashes, so that they meet where a closed road joins itself.
  const dashes = Math.max(1, Math.round(total / DASHES));

  const strip = createStrip(
    stops.map((index) => {
      const [x, z] = pointAt(index);
      const isEnd = !closed && (index === 0 || index === count - 1);
      const into = direction(pointAt(index - 1), [x, z]);
      const out = direction([x, z], pointAt(index + 1));
      const before = isEnd && index === 0 ? out : into;
      const after = isEnd && index > 0 ? into : out;
      const [alongX, alongZ] = direction([0, 0], [before[0] + after[0], before[1] + after[1]]);
      // Wider at a bend, so that both sides stay as far apart as they are on a straight.
      const reach = width / 2 / Math.max(0.5, alongX * after[0] + alongZ * after[1]);
      const side = (sign: number): Corner => ({
        x: x + sign * alongZ * reach,
        z: z - sign * alongX * reach,
        place: [(sign * width) / 2, closed ? 0 : lengths[index]! - total / 2, width / 2, closed ? ENDLESS : total / 2],
        run: (lengths[index]! / total) * dashes,
      });
      return [side(1), side(-1)] as const;
    }),
  );
  strip.userData = { dash: total / dashes };
  return strip;
}

/** The shape of every area and path in a Level, in the order to draw them. */
export function createPatches({ areas, paths }: GroundLayout): readonly { readonly surface: Surface; readonly geometry: BufferGeometry }[] {
  return [
    ...areas.map((area) => ({ surface: area.surface, geometry: createArea(area) })),
    ...paths.map((path) => ({ surface: path.surface, geometry: createPath(path) })),
  ];
}
