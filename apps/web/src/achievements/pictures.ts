import type { Detail } from '@noshwick/models';
import { DirectionalLight, Mesh, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, type Texture, type WebGLRenderer } from 'three';
import type { Style } from '../album/pictures.ts';
import { createEnvironment, DAYLIGHT } from '../models/Daylight.tsx';
import type { LoadedModel } from '../models/load.ts';
import { quality } from '../quality/quality.ts';

/** Pixels across a picture, which is twice as large as it is shown, and how many times larger it is drawn, to smooth its edges. */
const SIDE = 448;
const FINER = 2;
/** Metres from the bottom of a picture to its top. It is the same for all, so that every plinth is equally large. */
const FRAME = 1.9;
const FIELD_OF_VIEW = 20;
/** Degrees that an achievement is turned, and that the camera looks down. */
const TURN = -18;
const TILT = 14;
/** The same turn for the one that is opened, from 0 to 360. */
export const START = TURN + 360;

const environments = new WeakMap<WebGLRenderer, Texture>();

function environmentOf(renderer: WebGLRenderer): Texture {
  const known = environments.get(renderer) ?? createEnvironment(renderer).texture;
  environments.set(renderer, known);
  return known;
}

/** Draws an achievement in the game's daylight with nothing behind it, and returns the address of the picture. */
function draw(renderer: WebGLRenderer, { geometry, material, size }: LoadedModel): string | null {
  const small = document.createElement('canvas');
  small.width = small.height = SIDE;
  const context = small.getContext('2d');
  if (!context) return null;

  const scene = new Scene();
  scene.environment = environmentOf(renderer);
  scene.environmentIntensity = DAYLIGHT.environment.intensity;
  const model = new Mesh(geometry, material);
  model.position.y = size[1] / 2;
  model.rotation.y = (TURN * Math.PI) / 180;
  model.castShadow = model.receiveShadow = true;
  const ground = new Mesh(new PlaneGeometry(6, 6), new ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  const sun = new DirectionalLight(DAYLIGHT.sun.colour, DAYLIGHT.sun.intensity);
  const [x, y, z] = DAYLIGHT.sun.direction;
  sun.position.set(x * 3, y * 3, z * 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.01;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 1.6, bottom: -1.4, near: 0.5, far: 9 });
  scene.add(model, ground, sun);

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 20);
  const distance = FRAME / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  const tilt = (TILT * Math.PI) / 180;
  const middle = FRAME / 2 - 0.2;
  camera.position.set(0, middle + Math.sin(tilt) * distance, Math.cos(tilt) * distance);
  camera.lookAt(0, middle, 0);

  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = DAYLIGHT.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(1);
  renderer.setSize(SIDE * FINER, SIDE * FINER, false);
  renderer.render(scene, camera);
  // At once, because the browser clears it after this task.
  context.imageSmoothingQuality = 'high';
  context.drawImage(renderer.domElement, 0, 0, SIDE, SIDE);
  sun.dispose();
  ground.geometry.dispose();
  ground.material.dispose();
  return small.toDataURL();
}

/** How achievements are drawn on their cards. They are large there, so only the lowest quality uses the smallest models. */
export function awardStyle(): Style {
  return { detail: quality.getLevel() === 'low' ? 'low' : 'medium', draw };
}

/** The level of detail for one achievement by itself, which is one better than on its card. */
export function closeUp(onCard: Detail): Detail {
  return onCard === 'low' ? 'medium' : 'high';
}
