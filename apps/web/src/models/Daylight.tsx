import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  BackSide,
  Color,
  type DirectionalLight,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  type WebGLRenderer,
} from 'three';

/** The one lighting setup, described in the model style guide. Change them together. */
export const DAYLIGHT = {
  sky: '#bfe6f2',
  sun: { colour: '#fff1d6', intensity: 3, direction: [-0.62, 1.25, 0.72] },
  environment: { above: '#cfeaff', horizon: '#fff6e6', below: '#9fbf86', intensity: 0.95 },
  exposure: 1,
} as const;

/** Settings for the Canvas that holds a Daylight. */
export const DAYLIGHT_CANVAS = {
  shadows: 'percentage',
  // The outlines of Targets need the stencil.
  gl: { stencil: true, toneMapping: NeutralToneMapping, toneMappingExposure: DAYLIGHT.exposure },
  scene: { environmentIntensity: DAYLIGHT.environment.intensity },
} as const;

/** A soft sky that lights shaded sides and gives metal something to reflect. */
export function createEnvironment(renderer: WebGLRenderer) {
  const { above, horizon, below } = DAYLIGHT.environment;
  const [top, middle, bottom] = [new Color(above), new Color(horizon), new Color(below)];
  const sphere = new SphereGeometry(10, 32, 32);
  const heights = sphere.getAttribute('position');
  const colours: number[] = [];
  for (let index = 0; index < heights.count; index += 1) {
    const height = heights.getY(index) / 10;
    const colour = middle.clone().lerp(height > 0 ? top : bottom, Math.min(1, Math.abs(height) * (height > 0 ? 1.6 : 5)));
    colours.push(...colour.toArray());
  }
  sphere.setAttribute('color', new Float32BufferAttribute(colours, 3));
  const material = new MeshBasicMaterial({ vertexColors: true, side: BackSide });
  const scene = new Scene();
  scene.add(new Mesh(sphere, material));
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(scene, 0.02);
  generator.dispose();
  sphere.dispose();
  material.dispose();
  return target;
}

/** Sun and sky. The sun's shadow map covers only the ground within reach of a point, both chosen again in each frame. `shadows` is how many pixels wide that map is. */
export function Daylight({ cover, shadows = 2048 }: { cover: () => { x: number; z: number; reach: number }; shadows?: number }) {
  const light = useRef<DirectionalLight>(null);
  const renderer = useThree(({ gl }) => gl);
  const environment = useMemo(() => createEnvironment(renderer), [renderer]);

  useEffect(() => () => environment.dispose(), [environment]);

  useFrame(() => {
    const sun = light.current;
    if (!sun) return;
    const { x, z, reach } = cover();
    const [dx, dy, dz] = DAYLIGHT.sun.direction;
    sun.position.set(x + dx * reach * 2, dy * reach * 2, z + dz * reach * 2);
    sun.target.position.set(x, 0, z);
    sun.target.updateMatrixWorld();
    const { camera } = sun.shadow;
    camera.left = -reach;
    camera.right = reach;
    camera.top = reach;
    camera.bottom = -reach;
    camera.near = reach * 0.5;
    camera.far = reach * 6;
    camera.updateProjectionMatrix();
  });

  return (
    <>
      <primitive attach="environment" object={environment.texture} />
      <directionalLight
        // A light keeps the size of its first shadow map, so another size needs another light.
        key={shadows}
        ref={light}
        castShadow
        color={DAYLIGHT.sun.colour}
        intensity={DAYLIGHT.sun.intensity}
        shadow-mapSize={[shadows, shadows]}
        shadow-normalBias={0.02}
        shadow-radius={4}
      />
    </>
  );
}
