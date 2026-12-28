import { Color, DoubleSide, InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry } from 'three';

const COLOURS = ['#ffc145', '#e2525c', '#4f9dde', '#5fb35a', '#a06cd5', '#ffffff'];
const COUNT = 110;
/** Seconds from one burst to the next. */
export const BURST = 2.6;
/** Metres per second at which paper falls through the air. */
const FALL = 0.75;
/** How fast the air slows it down. */
const DRAG = 2.4;

/** An even spread of numbers from 0 to 1 that is the same each time. */
const spread = (index: number, by: number) => (index * by) % 1;

/** Where a piece of confetti is, in metres from where it burst, so many seconds after. */
export function confettiAt(index: number, time: number): readonly [number, number, number] {
  const angle = spread(index, 0.618034) * 2 * Math.PI;
  const speed = 4.2 + 4.4 * spread(index, 0.754878);
  const lean = 0.12 + 0.42 * spread(index, 0.569840);
  const reach = (1 - Math.exp(-DRAG * time)) / DRAG;
  const sway = Math.sin(time * (2 + 2 * spread(index, 0.35)) + angle) * 0.08 * Math.min(1, time);
  return [
    Math.cos(angle) * lean * speed * reach + sway,
    (speed + FALL) * reach - FALL * time,
    Math.sin(angle) * lean * speed * reach,
  ];
}

/** Confetti that Nosh throws up for the best clears. */
export class Confetti {
  readonly mesh = new InstancedMesh(new PlaneGeometry(0.055, 0.085), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.7 }), COUNT);
  readonly #place = new Object3D();

  constructor() {
    for (let index = 0; index < COUNT; index += 1) this.mesh.setColorAt(index, new Color(COLOURS[index % COLOURS.length]));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** Shows it so many seconds after the first burst, or nothing for null. */
  show(time: number | null, x: number, z: number): void {
    this.mesh.visible = time !== null;
    if (time === null) return;
    const since = time % BURST;
    const size = Math.min(1, since * 12, (BURST - since) * 3);
    for (let index = 0; index < COUNT; index += 1) {
      const [dx, dy, dz] = confettiAt(index, since);
      this.#place.position.set(x + dx, dy, z + dz);
      this.#place.rotation.set(since * (3 + (index % 5)), index, since * (2 + (index % 3)));
      this.#place.scale.setScalar(dy > 0 ? Math.max(0.001, size) : 0.001);
      this.#place.updateMatrix();
      this.mesh.setMatrixAt(index, this.#place.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}
