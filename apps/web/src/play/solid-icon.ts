import { type BufferGeometry, ExtrudeGeometry } from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

/** Turns an icon's outline into something solid, one metre across and standing upright around its own middle. */
export function createSolidIcon(path: string, thickness = 0.22): BufferGeometry {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`);
  const shapes = paths.flatMap((each) => each.toShapes());
  const bevel = 0.7;
  const depth = thickness * 24 - 2 * bevel;
  const geometry = new ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 });
  // An icon is drawn with y downwards. Turning it over keeps its faces the right way out.
  return geometry.translate(-12, -12, -depth / 2).rotateX(Math.PI).scale(1 / 24, 1 / 24, 1 / 24);
}
