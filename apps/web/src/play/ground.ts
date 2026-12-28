import type { LevelFile } from '@noshwick/simulation';
import {
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  type BufferGeometry,
  Mesh,
  type MeshStandardMaterial,
  PlaneGeometry,
  Uniform,
  Vector2,
  Vector3,
} from 'three';
import { createPatches, createSurfaceMaterial, type GroundShape } from './surfaces.ts';

/** Metres from edge to edge. The largest Level is 200 m, and the end of the ground beyond it is never seen. */
export const GROUND_SIZE = 600;
/** Draws the patches before anything else that is see-through. */
const PATCHES_FIRST = 1000;

/** The ground of a Level as it is drawn, which includes the ice that its Mechanics put there. */
export function groundOf({ layout, mechanics }: Pick<LevelFile, 'layout' | 'mechanics'>): LevelFile['layout']['ground'] {
  const sheets = mechanics.flatMap((mechanic) => (mechanic.type === 'ice' ? mechanic.ice : []));
  if (sheets.length === 0) return layout.ground;
  return { ...layout.ground, areas: [...layout.ground.areas, ...sheets.map((sheet) => ({ ...sheet, surface: 'ice' as const }))] };
}

/** The ground of a Level: one large sheet, with the Level's areas and paths drawn on it. */
export class Ground {
  readonly meshes: readonly Mesh<BufferGeometry, MeshStandardMaterial>[];
  /** Where the opening and the edge are, for whatever else is part of the ground. */
  readonly shape: GroundShape;
  readonly #hole = new Uniform(new Vector3());

  constructor(width: number, depth: number, layout: LevelFile['layout']['ground'] = { surface: 'meadow', areas: [], paths: [] }) {
    const shape = { hole: this.#hole, edge: new Uniform(new Vector2(width / 2, depth / 2)) };
    this.shape = shape;
    const sheet = new PlaneGeometry(GROUND_SIZE, GROUND_SIZE).rotateX(-Math.PI / 2);
    const patches = createPatches(layout).map(({ surface, geometry }, index) => {
      const mesh = new Mesh(geometry, createSurfaceMaterial(surface, shape, true));
      mesh.renderOrder = index - PATCHES_FIRST;
      return mesh;
    });
    this.meshes = [new Mesh(sheet, createSurfaceMaterial(layout.surface, shape, false)), ...patches];
    for (const mesh of this.meshes) mesh.receiveShadow = true;
  }

  openAt(x: number, z: number, radius: number): void {
    this.#hole.value.set(x, z, radius);
  }

  dispose(): void {
    for (const { geometry, material } of this.meshes) {
      geometry.dispose();
      material.dispose();
    }
  }
}

/** The inside of the hole: a tube that darkens towards the bottom. */
export function createPit(): BufferGeometry {
  const pit = new CylinderGeometry(1, 1, 1, 64, 1, true).translate(0, -0.5, 0);
  const top = new Color('#2a7459');
  const bottom = new Color('#0a1f1a');
  const heights = pit.getAttribute('position');
  const colours: number[] = [];
  for (let index = 0; index < heights.count; index += 1) {
    colours.push(...(heights.getY(index) > -0.5 ? top : bottom).toArray());
  }
  pit.setAttribute('color', new Float32BufferAttribute(colours, 3));
  return pit;
}
