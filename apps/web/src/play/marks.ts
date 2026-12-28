import { chooseSymbols, findRadarTargets, type Hole, type LevelFile, type SimulationState } from '@noshwick/simulation';
import {
  BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, RingGeometry, ShapeGeometry, Sprite, SpriteMaterial, SRGBColorSpace,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { HIDING_PATH, POWER_UP_COLOURS, POWER_UP_PATHS, SYMBOL_COLOURS, SYMBOL_PATHS, WEIGHT_PATH } from './icons.ts';
import { viewScale } from './view.ts';
import type { GatePlace } from './walls.ts';

const INK = '#14231d';
/** The width of a badge at the first Tier, in metres. It stays the same size on the screen as the hole grows. */
const BADGE = 0.62;

/** A white badge with an icon, which reads the same on any ground. */
function createBadge(path: string, colour: string): SpriteMaterial {
  const side = 128;
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext('2d');
  if (context) {
    context.beginPath();
    context.arc(side / 2, side / 2, side / 2 - 5, 0, 2 * Math.PI);
    context.fillStyle = '#fff';
    context.fill();
    context.lineWidth = 8;
    context.strokeStyle = INK;
    context.stroke();
    const scale = (side * 0.6) / 24;
    context.translate(side * 0.2, side * 0.2);
    context.scale(scale, scale);
    const icon = new Path2D(path);
    context.fillStyle = colour;
    // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- This fills a shape, not an array.
    context.fill(icon, 'evenodd');
    context.lineWidth = 1.2;
    context.lineJoin = 'round';
    context.stroke(icon);
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return new SpriteMaterial({ map, toneMapped: false });
}

/** A badge over an object, or over a gate. */
interface Badge {
  readonly sprite: Sprite;
  readonly on: { readonly object: number; /** Whether it is only a clue that something hides there. */ readonly isClue?: boolean } | { readonly gate: GatePlace };
}

/** Arcs around a circle one metre in radius, with gaps between them. */
function createDashes(count: number, inner: number, outer: number, share: number): BufferGeometry {
  const step = (2 * Math.PI) / count;
  const arcs = Array.from({ length: count }, (_, index) => new RingGeometry(inner, outer, 8, 1, index * step, step * share));
  const dashes = mergeGeometries(arcs);
  for (const arc of arcs) arc.dispose();
  return dashes.rotateX(-Math.PI / 2);
}

/** An arrow that lies on the ground and points north, one metre long, with a dark edge around it. */
function createArrow(): BufferGeometry {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${POWER_UP_PATHS.radar}"/></svg>`);
  // On an icon y goes down the screen, which is towards the camera along the ground.
  const shape = new ShapeGeometry(paths.flatMap((each) => each.toShapes())).translate(-12, -12, 0).scale(1 / 24, 1 / 24, 1).rotateX(Math.PI / 2);
  const flat = new BufferGeometry().setIndex(shape.index);
  flat.setAttribute('position', new BufferAttribute((shape.getAttribute('position') as BufferAttribute).array, 3));
  return flat;
}

/** Metres above the ground, so that each lies on top of the last. */
const LAYERS = { magnet: 0.016, shield: 0.02, edge: 0.024, arrow: 0.028 } as const;
/** Seconds that one of the Magnet's rings takes to reach the rim. */
const PULL = 1.1;

/** Everything that is drawn only to tell the player something: badges on keys, gates, heavy items and hiding places, and what works around the hole. */
export class Marks {
  readonly group = new Group();
  readonly #badges: readonly Badge[];
  readonly #still: boolean;
  readonly #resources: { dispose(): void }[] = [];
  readonly #shield: Mesh;
  readonly #magnet: readonly Mesh<BufferGeometry, MeshBasicMaterial>[];
  readonly #arrows: readonly Group[];
  #time = 0;

  constructor({ obstacles }: Pick<LevelFile, 'obstacles'>, { objects, hiding }: SimulationState, gates: readonly GatePlace[], still: boolean) {
    this.#still = still;
    const symbols = chooseSymbols(obstacles);
    const heavy = new Set(obstacles.flatMap((item) => (item.type === 'heavy' ? [item.kind] : [])));
    const badges = new Map<string, SpriteMaterial>();
    const badgeOf = (name: string, path: string, colour: string) => {
      const material = badges.get(name) ?? createBadge(path, colour);
      if (!badges.has(name)) this.#resources.push(material, material.map!);
      badges.set(name, material);
      return new Sprite(material);
    };
    const onObjects = objects.flatMap(({ spec: { kind, pickup } }, object): Badge[] => {
      if (pickup) return [];
      const symbol = symbols.get(kind);
      if (symbol) return [{ sprite: badgeOf(symbol, SYMBOL_PATHS[symbol], SYMBOL_COLOURS[symbol]), on: { object } }];
      return heavy.has(kind) ? [{ sprite: badgeOf('heavy', WEIGHT_PATH, '#5b5566'), on: { object } }] : [];
    });
    const onGates = gates.map((gate): Badge => ({ sprite: badgeOf(gate.symbol, SYMBOL_PATHS[gate.symbol], SYMBOL_COLOURS[gate.symbol]), on: { gate } }));
    const clues = hiding.map((object): Badge => ({ sprite: badgeOf('hiding', HIDING_PATH, '#1d5c49'), on: { object, isClue: true } }));
    this.#badges = [...onObjects, ...onGates, ...clues];

    const flat = (color: string, opacity = 1) => this.#keep(new MeshBasicMaterial({ color, side: DoubleSide, transparent: opacity < 1, opacity }));
    this.#shield = new Mesh(this.#keep(createDashes(10, 1.12, 1.24, 0.78)), flat('#f7f2ff'));
    const shieldEdge = new Mesh(this.#keep(createDashes(10, 1.1, 1.26, 0.8)), flat(POWER_UP_COLOURS.shield));
    shieldEdge.position.y = LAYERS.magnet - LAYERS.shield;
    this.#shield.add(shieldEdge);
    const ring = this.#keep(createDashes(24, 0.97, 1, 0.6));
    this.#magnet = [0, 1, 2].map(() => new Mesh(ring, this.#keep(new MeshBasicMaterial({ color: POWER_UP_COLOURS.magnet, side: DoubleSide, transparent: true, depthWrite: false }))));
    const arrow = this.#keep(createArrow());
    const [ink, fill] = [flat(INK), flat(POWER_UP_COLOURS.radar)];
    // Drawn over whatever stands there, because they are no use when they are hidden.
    for (const material of [ink, fill]) material.depthTest = false;
    this.#arrows = [0, 1, 2].map(() => {
      const [edge, middle] = [new Mesh(arrow, ink), new Mesh(arrow, fill)];
      edge.scale.setScalar(1.3);
      edge.position.set(0, LAYERS.edge, -0.02);
      edge.renderOrder = 2;
      middle.position.y = LAYERS.arrow;
      middle.renderOrder = 3;
      return new Group().add(edge, middle);
    });
    this.group.add(...this.#badges.map(({ sprite }) => sprite), this.#shield, ...this.#magnet, ...this.#arrows);
  }

  draw(state: SimulationState, hole: Hole, between: number, seconds: number): void {
    this.#time += this.#still ? 0 : seconds;
    this.#drawBadges(state, viewScale(hole.radius), between);
    const has = (type: string) => state.effects.some((effect) => effect.type === type);

    this.#shield.visible = has('shield');
    this.#shield.position.set(hole.x, LAYERS.shield, hole.z);
    this.#shield.scale.set(hole.radius, 1, hole.radius);
    this.#shield.rotation.y = this.#time * 0.5;

    const pulls = has('magnet');
    this.#magnet.forEach((ring, index) => {
      ring.visible = pulls;
      // Rings that close in on the rim show which way things are pulled.
      const share = (this.#time / PULL + index / this.#magnet.length) % 1;
      const size = hole.radius * (1.15 + 1.35 * (1 - share));
      ring.position.set(hole.x, LAYERS.magnet, hole.z);
      ring.scale.set(size, 1, size);
      ring.material.opacity = 0.25 + 0.75 * share;
    });

    const found = has('radar') ? findRadarTargets(state) : [];
    this.#arrows.forEach((arrow, index) => {
      const target = found[index];
      arrow.visible = target !== undefined;
      if (!target) return;
      const dx = target.position[0] - hole.x;
      const dz = target.position[2] - hole.z;
      const away = Math.max(0.01, Math.hypot(dx, dz));
      // The nearest has the largest arrow.
      const size = viewScale(hole.radius) * (index === 0 ? 0.95 : 0.62);
      const reach = hole.radius * 1.3 + size * 0.6;
      arrow.position.set(hole.x + (dx / away) * reach, 0, hole.z + (dz / away) * reach);
      arrow.rotation.y = Math.atan2(-dx, -dz);
      arrow.scale.setScalar(size);
    });
  }

  dispose(): void {
    for (const resource of this.#resources) resource.dispose();
  }

  #drawBadges({ objects, gates, hiding }: SimulationState, scale: number, between: number): void {
    const size = BADGE * scale;
    for (const { sprite, on } of this.#badges) {
      sprite.scale.setScalar(size);
      if ('gate' in on) {
        sprite.visible = !gates.some(({ index, isOpen }) => index === on.gate.index && isOpen);
        sprite.position.set(on.gate.x, 1 + size * 0.6, on.gate.z);
        continue;
      }
      const { phase, previous, position, spec, isHidden } = objects[on.object]!;
      sprite.visible = phase === 'standing' && !isHidden && (!on.isClue || hiding.includes(on.object));
      const at = (axis: 0 | 1 | 2) => previous.position[axis] + (position[axis] - previous.position[axis]) * between;
      const tall = spec.onItsSide ? spec.size[0] : spec.size[1];
      sprite.position.set(at(0), at(1) + tall / 2 + size, at(2));
    }
  }

  #keep<Resource extends { dispose(): void }>(resource: Resource): Resource {
    this.#resources.push(resource);
    return resource;
  }
}
