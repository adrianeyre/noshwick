import { type BufferGeometry, CircleGeometry, Color, Float32BufferAttribute, RingGeometry, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Gives a flat shape one colour, or one that changes with the distance from the middle, and how solid it is. */
export function tint(geometry: BufferGeometry, colour: string, opacity: number | ((x: number, y: number) => number) = 1): BufferGeometry {
  const { r, g, b } = new Color(colour);
  const places = geometry.getAttribute('position');
  const colours = Array.from({ length: places.count }, (_, index) => {
    const solid = typeof opacity === 'number' ? opacity : opacity(places.getX(index), places.getY(index));
    return [r, g, b, solid];
  });
  geometry.setAttribute('color', new Float32BufferAttribute(colours.flat(), 4));
  return geometry;
}

export function disc(x: number, y: number, radius: number, colour: string, opacity = 1): BufferGeometry {
  return tint(new CircleGeometry(radius, 20), colour, opacity).translate(x, y, 0);
}

export function ring(inner: number, outer: number, colour: string, opacity = 1): BufferGeometry {
  return tint(new RingGeometry(inner, outer, 96), colour, opacity);
}

/** An oval that points away from the middle, or upwards at `x` = 0. */
export function oval(x: number, y: number, across: number, along: number, turn: number, colour: string, opacity = 1): BufferGeometry {
  return tint(new CircleGeometry(1, 24), colour, opacity).scale(across, along, 1).rotateZ(turn).translate(x, y, 0);
}

export function star(x: number, y: number, radius: number, colour: string): BufferGeometry {
  const shape = new Shape();
  for (let point = 0; point < 10; point += 1) {
    const angle = (point * Math.PI) / 5 + Math.PI / 2;
    const reach = point % 2 === 0 ? radius : radius * 0.5;
    if (point === 0) shape.moveTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
    else shape.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  return tint(new ShapeGeometry(shape), colour).translate(x, y, 0);
}

const at = (turn: number, reach: number) => [Math.cos(turn) * reach, Math.sin(turn) * reach] as const;

/** A point that stands on a circle around the middle and leads away from it. `half` is half of its width, as an angle. */
export function spike(angle: number, inner: number, outer: number, half: number, colour: string): BufferGeometry {
  const shape = new Shape();
  shape.moveTo(...at(angle - half, inner));
  shape.lineTo(...at(angle, outer));
  shape.lineTo(...at(angle + half, inner));
  return tint(new ShapeGeometry(shape), colour);
}

/** A flat shape with straight sides through some points. */
export function facet(points: readonly (readonly [x: number, y: number])[], colour: string, opacity = 1): BufferGeometry {
  const shape = new Shape();
  for (const [index, [x, y]] of points.entries()) {
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  return tint(new ShapeGeometry(shape), colour, opacity);
}

/** Metres between one shape and the next, and the most from the first to the last, so that all of them stay beneath Nosh's tongue. */
const LAYER = 0.0004;
const DEPTH = 0.018;

/** Lays shapes on the ground as one, each drawn over the ones before it. What was up then points north, away from the camera. */
export function layFlat(shapes: readonly BufferGeometry[]): BufferGeometry {
  const layer = Math.min(LAYER, DEPTH / shapes.length);
  const plain = shapes.map((shape, index) => {
    const single = shape.index ? shape.toNonIndexed() : shape;
    if (single !== shape) shape.dispose();
    return single.translate(0, 0, index * layer);
  });
  const joined = mergeGeometries(plain);
  for (const shape of plain) shape.dispose();
  return joined.rotateX(-Math.PI / 2);
}
