import { DirectionalLight, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { DEFAULT_LOOK } from '../src/avatar/appearance.ts';
import { AvatarFigure } from '../src/avatar/figure.ts';
import { ITEMS, type View } from '../src/avatar/items.ts';
import { loadAvatar } from '../src/avatar/load.ts';
import { poseAt } from '../src/avatar/motions.ts';
import { createEnvironment, DAYLIGHT } from '../src/models/Daylight.tsx';

// This runs in the browser: photograph-items.ts opens it on the development server, because only a browser can draw it.

const FIELD_OF_VIEW = 20;
const FINER = 2;
/** The height of the middle of each view, how far it is to the right and how much it shows from top to bottom, in metres, and the degrees that the Avatar is turned. */
const VIEWS: Readonly<Record<View, { readonly middle: number; readonly aside?: number; readonly tall: number; readonly turn: number; readonly size: readonly [number, number] }>> = {
  whole: { middle: 0.9, tall: 2.08, turn: 20, size: [176, 224] },
  held: { middle: 0.855, aside: -0.2, tall: 0.98, turn: 12, size: [176, 176] },
  hat: { middle: 1.35, tall: 0.86, turn: 20, size: [176, 176] },
  hair: { middle: 1.25, tall: 0.66, turn: 24, size: [176, 176] },
  features: { middle: 1.2, tall: 0.5, turn: 20, size: [176, 176] },
  front: { middle: 1.2, tall: 0.5, turn: -20, size: [176, 176] },
  ear: { middle: 1.25, tall: 0.5, turn: -68, size: [176, 176] },
};

let renderer: WebGLRenderer | undefined;

/** Draws one item of the Avatar screen with nothing behind it, and returns the address of the picture. */
export async function drawItem(name: string): Promise<string> {
  const { look: changes, view } = ITEMS.get(name)!;
  const look = { ...DEFAULT_LOOK, ...changes };
  const { middle, aside = 0, tall, turn, size: [width, height] } = VIEWS[view];
  renderer ??= new WebGLRenderer({ alpha: true, antialias: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = DAYLIGHT.exposure;
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(1);
  renderer.setSize(width * FINER, height * FINER, false);

  const figure = new AvatarFigure(await loadAvatar(renderer, look, 'high'), look);
  // Long enough for loose cloth to hang still.
  for (let step = 0; step < 120; step += 1) figure.show(poseAt('idle', 0.4), 1 / 60);
  figure.group.rotation.y = (turn * Math.PI) / 180;

  const scene = new Scene();
  scene.environment = createEnvironment(renderer).texture;
  scene.environmentIntensity = DAYLIGHT.environment.intensity;
  const sun = new DirectionalLight(DAYLIGHT.sun.colour, DAYLIGHT.sun.intensity);
  const [x, y, z] = DAYLIGHT.sun.direction;
  sun.position.set(x * 4, y * 4, z * 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 2.2, bottom: -1.5, near: 0.1, far: 12 });
  scene.add(figure.group, sun);

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, width / height, 0.1, 40);
  const distance = tall / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  camera.position.set(aside, middle + Math.sin(0.14) * distance, Math.cos(0.14) * distance);
  camera.lookAt(aside, middle, 0);
  renderer.render(scene, camera);

  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  // At once, because the browser clears it after this task.
  context.drawImage(renderer.domElement, 0, 0, width, height);
  figure.dispose();
  sun.dispose();
  return canvas.toDataURL('image/webp', 0.82);
}
