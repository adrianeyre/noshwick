import type { Hole, LevelFile, SimulationState } from '@noshwick/simulation';
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Uniform, Vector4 } from 'three';
import { NOISE } from './surfaces.ts';
import { smoothingShare, viewScale } from './view.ts';

/** Metres above the ground, over everything painted on it. */
const ABOVE = 0.03;
/** Clear ground between the furthest corner of a load and its ring, and the width of the ring, in metres at the first Tier. */
const GAP = 0.12;
const RING = 0.26;
/** Seconds in which a mark appears and goes away again. */
const FADE = 0.18;

interface Mark {
  readonly mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
  /** Half the width of the ground that is drawn, how much of the warning is over, how solid the mark is, and the width of its ring. */
  readonly look: Uniform<Vector4>;
  solidity: number;
}

/**
 * Shows where each crane drops its next load: a shadow that grows darker, inside a striped ring that closes as the
 * warning runs out, with arrows that point to the middle. It says so with shapes, so nobody has to tell colours apart.
 * It is drawn over the opening too, because that is where a player who catches a load is looking.
 */
export class DropMarks {
  readonly group = new Group();
  readonly #marks: readonly Mark[];
  readonly #time = new Uniform(0);
  readonly #still: boolean;

  /** `still` keeps the arrows where they are, for players who prefer less motion. */
  constructor({ mechanics }: Pick<LevelFile, 'mechanics'>, still: boolean) {
    this.#still = still;
    this.#marks = mechanics.filter(({ type }) => type === 'crane').map(() => {
      const look = new Uniform(new Vector4(1, 0, 0, RING));
      const mesh = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), createMaterial(look, this.#time));
      mesh.position.y = ABOVE;
      mesh.renderOrder = -1;
      mesh.visible = false;
      this.group.add(mesh);
      return { mesh, look, solidity: 0 };
    });
  }

  draw({ cranes }: Pick<SimulationState, 'cranes'>, hole: Hole, seconds: number): void {
    if (!this.#still) this.#time.value += seconds;
    const share = smoothingShare(seconds, FADE);
    this.#marks.forEach((each, index) => {
      const crane = cranes[index];
      const mark = crane?.mark;
      each.solidity += ((mark ? 1 : 0) - each.solidity) * share;
      each.mesh.visible = each.solidity > 0.01;
      const { value } = each.look;
      value.z = each.solidity;
      if (!mark) return;
      const size = viewScale(hole.radius);
      const half = mark.reach + (GAP + RING) * size;
      each.mesh.position.set(mark.x, ABOVE, mark.z);
      each.mesh.scale.set(2 * half, 1, 2 * half);
      value.set(half, crane.share, each.solidity, RING * size);
    });
  }

  dispose(): void {
    for (const { mesh } of this.#marks) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
}

function createMaterial(look: Uniform<Vector4>, time: Uniform<number>): MeshBasicMaterial {
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -10 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { look, time });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position.xz * 2.0;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vAt;\nuniform vec4 look;\nuniform float time;\n${NOISE}`)
      .replace(
        '#include <map_fragment>',
        `{
          vec2 at = vAt * look.x;
          float away = length(at);
          float ring = look.w;
          float inner = look.x - ring;
          float blur = fwidth(away) + 0.0001;
          // From 0 to 1 around it, clockwise from the back.
          float around = fract(atan(at.x, -at.y) / 6.28318 + 1.0);
          float warns = step(0.0001, look.y);

          // The shadow of what hangs above, which gathers towards the middle as the load comes down.
          float shade = (1.0 - smoothstep(inner * mix(0.35, 0.75, look.y), inner, away)) * mix(0.2, 0.5, look.y);
          vec4 paint = vec4(0.09, 0.07, 0.12, shade);

          // Four arrows that point to the middle, and run towards it.
          vec2 turned = vec2(at.x + at.y, at.y - at.x) * 0.70711;
          vec2 arm = abs(turned.x) > abs(turned.y) ? vec2(abs(turned.x), turned.y) : vec2(abs(turned.y), turned.x);
          float run = 0.16 * inner * fract(time * 0.9);
          float tip = arm.x - abs(arm.y) - inner * 0.42 + run;
          float wide = inner * 0.13;
          float inArrow = 1.0 - smoothstep(wide * 0.5, wide * 0.5 + blur * 1.4, abs(tip - wide * 0.5));
          inArrow *= 1.0 - smoothstep(inner * 0.2, inner * 0.2 + blur, abs(arm.y));
          paint = mix(paint, vec4(1.0, 0.98, 0.9, 0.95), inArrow * mix(0.75, 1.0, warns));

          // The ring: stripes all the way round, and a solid band that closes over them during the warning.
          float middle = look.x - ring * 0.5;
          float band = 1.0 - smoothstep(ring * 0.5 - blur, ring * 0.5, abs(away - middle));
          float core = 1.0 - smoothstep(ring * 0.32 - blur, ring * 0.32, abs(away - middle));
          float stripes = floor(6.28318 * middle / (ring * 1.5));
          float slant = fract(around * stripes + (away - middle) / ring * 0.5);
          float edge = fwidth(around * stripes) + 0.02;
          float striped = edge > 0.6 ? 0.5 : smoothstep(0.0, edge, slant) - smoothstep(0.5, 0.5 + edge, slant);
          vec3 yellow = vec3(1.0, 0.77, 0.12);
          vec3 dark = vec3(0.1, 0.08, 0.13);
          float closed = warns * step(around, look.y);
          vec3 colour = mix(mix(dark, yellow, striped), vec3(1.0, 0.36, 0.05), closed);
          paint = mix(paint, vec4(mix(dark, colour, core), 1.0), band);
          diffuseColor = vec4(paint.rgb, paint.a * look.z);
        }`,
      );
  };
  return material;
}
