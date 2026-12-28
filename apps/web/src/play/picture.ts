import { AmbientLight, DirectionalLight, Mesh, OrthographicCamera, Color, Scene, Vector3, type WebGLRenderer, WebGLRenderTarget } from 'three';
import type { LoadedModel } from '../models/load.ts';

/** Pixels across a finished picture unless another size is asked for, and how many times larger it is drawn, to smooth its edges. */
const SIDE = 96;
const FINER = 2;

/** From the light that three.js adds up, 0 to 255, to what a screen shows. */
const TO_SCREEN = Uint8ClampedArray.from({ length: 256 }, (_, level) => {
  const light = level / 255;
  return 255 * (light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055);
});

/** Draws a model by itself, from its front and a little above, and returns the address of the picture. */
export function takePicture(renderer: WebGLRenderer, { geometry, material }: Pick<LoadedModel, 'geometry' | 'material'>, across = SIDE): string | null {
  const side = across * FINER;
  const canvas = document.createElement('canvas');
  const small = document.createElement('canvas');
  canvas.width = canvas.height = side;
  small.width = small.height = across;
  const [context, finished] = [canvas.getContext('2d'), small.getContext('2d')];
  if (!context || !finished) return null;

  geometry.computeBoundingSphere();
  const { center, radius } = geometry.boundingSphere!;
  const camera = new OrthographicCamera(-radius, radius, radius, -radius, 0.01, radius * 6);
  camera.position.copy(center).add(new Vector3(0.55, 0.5, 1).normalize().multiplyScalar(radius * 3));
  camera.lookAt(center);
  const sun = new DirectionalLight('#fff', 2.4);
  sun.position.set(-2, 5, 4);
  const scene = new Scene().add(new Mesh(geometry, material), new AmbientLight('#fff', 1.7), sun);

  const target = new WebGLRenderTarget(side, side);
  const before = { target: renderer.getRenderTarget(), colour: renderer.getClearColor(new Color()), alpha: renderer.getClearAlpha() };
  const pixels = new Uint8Array(side * side * 4);
  try {
    renderer.setRenderTarget(target);
    renderer.setClearColor('#000', 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, side, side, pixels);
  } finally {
    renderer.setRenderTarget(before.target);
    renderer.setClearColor(before.colour, before.alpha);
    target.dispose();
    sun.dispose();
  }

  const image = context.createImageData(side, side);
  for (let y = 0; y < side; y += 1) {
    for (let x = 0; x < side; x += 1) {
      // The graphics card counts rows from the bottom.
      const from = ((side - 1 - y) * side + x) * 4;
      const to = (y * side + x) * 4;
      for (let channel = 0; channel < 3; channel += 1) image.data[to + channel] = TO_SCREEN[pixels[from + channel]!]!;
      image.data[to + 3] = pixels[from + 3]!;
    }
  }
  context.putImageData(image, 0, 0);
  finished.imageSmoothingQuality = 'high';
  finished.drawImage(canvas, 0, 0, across, across);
  return small.toDataURL();
}
