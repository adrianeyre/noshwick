import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { type Face, RESTING } from './mood.ts';

// Nosh's lips and tongue: a rim of pie crust that is crimped all round, and a tongue that comes out over the front of it.
// Sizes are in radii of the hole. Only what lies outside the opening ever moves, so that the opening always looks exactly
// as wide as the hole that things fall into.

const CRIMPS = 14;
const COLUMNS = CRIMPS * 8;
/** The points of the crust from its inner edge to its outer one: how far out, as a share of its width, and how high. */
const PROFILE = [[0, 0], [0.07, 0.55], [0.24, 0.95], [0.46, 1], [0.7, 0.82], [0.9, 0.42], [1, 0]] as const;
const ROWS = PROFILE.length;
/** Where the crust starts, just inside the edge of the ground, so that nothing shows between them. */
export const INNER_EDGE = 0.997;
/** How wide the crust is in a groove, and how much wider in the middle of a crimp. */
const NARROW = 0.13;
const WIDER = 0.06;
/** The least and the most that a face can make of it. */
const LEAST = 0.07;
export const MOST = 0.32;
const HEIGHT = 0.085;
const HIGHEST = 0.16;
/** The dark line around it, which keeps it clear on ground of any colour. */
const LINE = 0.028;

const DOUGH = new Color('#f2b34c');
const GROOVE = new Color('#b8691c');
const BUTTER = new Color('#ffdc92');
const INK = '#0c2c24';
const TONGUE = new Color('#ef5f78');
const FOLD = new Color('#c23a58');
const LIT = new Color('#ff9d1c');
const WHITE = new Color('#ffffff');
const PALE = new Color('#aab4c4');

/** How round a crimp is at an angle, from 0 in a groove to 1 in the middle. */
const crimpAt = (angle: number) => Math.abs(Math.sin((angle * CRIMPS) / 2)) ** 0.55;
const limit = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value));

/** The width and the height of the crust at an angle, which goes from the right towards the front. */
export function crustAt(angle: number, { swell, rise, ripple, turn, lean, towards, shiver }: Face): { readonly width: number; readonly height: number } {
  const crimp = crimpAt(angle - shiver);
  const wave = ripple * Math.sin(angle * 4 - turn);
  const reach = lean * Math.max(0, Math.cos(angle - towards)) ** 2;
  return {
    width: limit((NARROW + WIDER * crimp) * (1 + 0.45 * swell + 0.3 * wave + 0.75 * reach), LEAST, MOST),
    height: limit(HEIGHT * (0.5 + 0.5 * crimp) * (1 + 0.75 * rise + 0.7 * wave + 0.8 * reach), 0.012, HIGHEST),
  };
}

/** Joins a grid of points, whose columns run around the hole. */
function gridOf(columns: number, rows: number, isClosed: boolean): number[] {
  const index: number[] = [];
  for (let column = 0; column < (isClosed ? columns : columns - 1); column += 1) {
    const next = (column + 1) % columns;
    for (let row = 0; row < rows - 1; row += 1) {
      const [a, b, c, d] = [column * rows + row, column * rows + row + 1, next * rows + row, next * rows + row + 1];
      index.push(a, c, b, b, c, d);
    }
  }
  return index;
}

function createGrid(columns: number, rows: number, isClosed: boolean, colour?: (column: number, row: number) => Color): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(columns * rows * 3, 3));
  if (colour) {
    const colours = Array.from({ length: columns * rows }, (_, index) => colour(Math.floor(index / rows), index % rows).toArray());
    geometry.setAttribute('color', new Float32BufferAttribute(colours.flat(), 3));
  }
  geometry.setIndex(gridOf(columns, rows, isClosed));
  return geometry;
}

/**
 * Lets something that is raised hide only the ground, as if it lay flat. Whatever stands on the crust or tips over it
 * would otherwise sink into it.
 */
function lieFlat(material: MeshStandardMaterial, height: number): MeshStandardMaterial {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 onGround = projectionMatrix * modelViewMatrix * vec4(transformed.x, min(transformed.y, ${height.toFixed(4)}), transformed.z, 1.0);
      gl_Position.z = onGround.z / onGround.w * gl_Position.w;`,
    );
  };
  material.customProgramCacheKey = () => `nosh ${height}`;
  return material;
}

const TONGUE_COLUMNS = 9;
const TONGUE_ROWS = 15;
const TONGUE_WIDTH = 0.25;

export class Nosh {
  readonly group = new Group();
  readonly #crust: Mesh<BufferGeometry, MeshStandardMaterial>;
  readonly #line: Mesh<BufferGeometry, MeshBasicMaterial>;
  readonly #tongue: Mesh<BufferGeometry, MeshStandardMaterial>;
  readonly #shade: Mesh<BufferGeometry, MeshStandardMaterial>;

  constructor() {
    const shade = new Color();
    const crust = createGrid(COLUMNS, ROWS, true, (column, row) => {
      const crimp = crimpAt((column / COLUMNS) * Math.PI * 2);
      shade.lerpColors(GROOVE, DOUGH, limit((crimp - 0.3) / 0.35, 0, 1));
      if (row <= 1) return shade.lerp(BUTTER, 0.75);
      return row >= ROWS - 2 ? shade.lerp(GROOVE, 0.45) : shade;
    });
    this.#crust = new Mesh(crust, lieFlat(new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, emissive: LIT, emissiveIntensity: 0 }), 0.014));
    this.#crust.receiveShadow = true;
    this.#line = new Mesh(createGrid(COLUMNS, 2, true), new MeshBasicMaterial({ color: INK }));
    const tongue = createGrid(TONGUE_COLUMNS, TONGUE_ROWS, false, (column) => shade.copy(column === (TONGUE_COLUMNS - 1) / 2 ? FOLD : TONGUE));
    this.#tongue = new Mesh(tongue, lieFlat(new MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }), 0.04));
    this.#shade = new Mesh(createGrid(TONGUE_COLUMNS, TONGUE_ROWS, false), lieFlat(new MeshStandardMaterial({ color: '#000000', emissive: INK, roughness: 1 }), 0.036));
    for (const mesh of [this.#crust, this.#line, this.#tongue, this.#shade]) mesh.frustumCulled = false;
    this.group.add(this.#line, this.#crust, this.#shade, this.#tongue);
    this.show(RESTING);
  }

  /** `glow` also lights the crust, from 0 to 1. */
  show(face: Face, glow = 0): void {
    this.#shapeCrust(face);
    const { material } = this.#crust;
    material.emissiveIntensity = 0.55 * Math.max(face.glow, glow);
    material.color.lerpColors(WHITE, PALE, face.pale);
    const isOut = face.tongue > 0.03;
    this.#tongue.visible = isOut;
    this.#shade.visible = isOut;
    if (!isOut) return;
    this.#tongue.material.color.lerpColors(WHITE, PALE, face.pale * 0.5);
    this.#shapeTongue(this.#shade.geometry, face, LINE * 0.8);
    this.#shapeTongue(this.#tongue.geometry, face, 0);
  }

  #shapeCrust(face: Face): void {
    const crust = this.#crust.geometry.getAttribute('position');
    const line = this.#line.geometry.getAttribute('position');
    for (let column = 0; column < COLUMNS; column += 1) {
      const angle = (column / COLUMNS) * Math.PI * 2;
      const [across, along] = [Math.cos(angle), Math.sin(angle)];
      const { width, height } = crustAt(angle, face);
      PROFILE.forEach(([out, up], row) => {
        const away = INNER_EDGE + width * out;
        crust.setXYZ(column * ROWS + row, across * away, 0.006 + height * up, along * away);
      });
      line.setXYZ(column * 2, across * INNER_EDGE, 0.004, along * INNER_EDGE);
      line.setXYZ(column * 2 + 1, across * (INNER_EDGE + width + LINE), 0.004, along * (INNER_EDGE + width + LINE));
    }
    crust.needsUpdate = true;
    line.needsUpdate = true;
    this.#crust.geometry.computeVertexNormals();
  }

  /** A strip that comes up out of the hole, over the crust and down in front of it. `more` makes room for the line around it. */
  #shapeTongue(geometry: BufferGeometry, face: Face, more: number): void {
    const places = geometry.getAttribute('position');
    const { width, height } = crustAt(Math.PI / 2 - face.aim, face);
    const length = 0.1 + face.tongue * (width + 0.34) + more;
    const [cos, sin] = [Math.cos(face.aim), Math.sin(face.aim)];
    for (let column = 0; column < TONGUE_COLUMNS; column += 1) {
      // From the right to the left, so that its top faces up.
      const side = 1 - (column / (TONGUE_COLUMNS - 1)) * 2;
      for (let row = 0; row < TONGUE_ROWS; row += 1) {
        // More points towards the tip, which is round.
        const share = 1 - (1 - row / (TONGUE_ROWS - 1)) ** 1.6;
        // It is round at the tip and a little narrower where it comes out.
        const round = share < 0.6 ? 0.88 + 0.2 * share : Math.sqrt(Math.max(0, 1 - ((share - 0.6) / 0.4) ** 2));
        const across = side * (TONGUE_WIDTH * round + more);
        // The opening is round, so the tongue bends with it.
        const out = 0.9 + share * length - (1 - Math.sqrt(1 - across * across)) * (1 - share);
        const over = out - INNER_EDGE;
        const bump = over < 0 ? limit(1 + over * 7, -1, 1) : Math.max(0.12, 1 - Math.max(0, over - width * 0.5) / (width * 0.9));
        // The sides curl up around the fold in the middle.
        const up = 0.014 + height * 1.1 * bump + 0.014 * side * side - (more > 0 ? 0.008 : 0);
        places.setXYZ(column * TONGUE_ROWS + row, across * cos + out * sin, up, out * cos - across * sin);
      }
    }
    places.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  dispose(): void {
    for (const { geometry, material } of [this.#crust, this.#line, this.#tongue, this.#shade]) {
      geometry.dispose();
      material.dispose();
    }
  }
}
