import type { Idle } from '@noshwick/models';
import { Uniform, type WebGLProgramParametersWithUniforms } from 'three';

// Like wobbling, idle movement is only drawn. Physics never sees it (ADR-0002).

/**
 * Moves each point of an object: \`up\` is its share of the object's height, \`now\` is a time that differs from one
 * object to the next, and \`tall\` is the object's height in metres. Whatever stands on the ground stays there.
 */
const MOTION: Record<Idle, string> = {
  walk: `
    float cycle = now * strideRate();
    transformed = stride(transformed, cycle);
    // Lowest with the legs apart, so that the feet stay on the ground. The weight goes over the leg that stands.
    transformed.y -= tall * HIP * (1.0 - cos(LEG_SWING * sin(cycle)));
    transformed.x += tall * 0.012 * cos(cycle) * smoothstep(0.1, 0.5, up);`,
  swing: `
    transformed = push(transformed, now);`,
  spin: `
    transformed = turned(transformed, now);`,
  rotor: `
    if (up > ROTOR) transformed = turned(transformed, now);`,
  jiggle: `
    float quiver = up * up * tall * 0.05 * (0.55 + 0.45 * sin(now * 0.9));
    transformed.x += quiver * sin(now * 8.5);
    transformed.z += quiver * 0.7 * sin(now * 7.1 + 1.0);
    transformed.y += up * tall * 0.02 * sin(now * 10.3);`,
  rock: `
    transformed = rocked(transformed, now);`,
  beckon: `
    transformed = beckoned(transformed, now);`,
  swim: `
    transformed = swum(transformed, now);`,
  sway: `
    float bend = up * up * tall * 0.022;
    transformed.x += bend * (sin(now * 1.3) + 0.35 * sin(now * 3.1));
    transformed.z += bend * 0.6 * cos(now * 1.1);`,
  rumble: `
    float shake = smoothstep(0.1, 0.4, up) * tall;
    transformed.y += shake * 0.004 * sin(now * 31.0);
    transformed.x += shake * up * 0.005 * sin(now * 19.0);`,
  breathe: `
    float breath = sin(now * 2.1);
    transformed.y += up * tall * 0.018 * breath;
    transformed.xz *= 1.0 + 0.014 * breath * smoothstep(0.1, 0.5, up);`,
  peck: `
    float nod = 0.5 * pow(max(0.0, sin(now * 1.2) * sin(now * 5.0)), 2.0) * smoothstep(0.15, 0.5, up);
    float low = transformed.y + tall * 0.5;
    transformed.y += low * (cos(nod) - 1.0) - transformed.z * sin(nod);
    transformed.z += low * sin(nod);`,
};

/**
 * What some movements need outside the main function, and how they turn the way that a surface faces.
 *
 * Legs and arms are found by where they are on a model that stands with its arms at its sides: arms are further from
 * the middle than `ARM` of its height, and legs are below its hips. Everything in between bends smoothly.
 */
const HELPERS: Partial<Record<Idle, { readonly functions: string; readonly turn: string }>> = {
  // Swings hang from a bar near the top, between the legs of their frame. Each has its own time.
  swing: {
    functions: `
      float pushAngle(vec3 at, float now) {
        float hangs = (1.0 - smoothstep(0.44, 0.46, abs(at.x) / tall)) * (1.0 - smoothstep(0.915, 0.92, at.y / tall + 0.5));
        return hangs * 0.2 * sin(now * 1.9 + (at.x > 0.0 ? 0.0 : 2.4));
      }
      vec3 push(vec3 at, float now) {
        float angle = pushAngle(at, now);
        float bar = 0.42 * tall;
        float y = at.y - bar;
        return vec3(at.x, y * cos(angle) - at.z * sin(angle) + bar, y * sin(angle) + at.z * cos(angle));
      }`,
    turn: `
      float angle = pushAngle(position, now);
      objectNormal.yz = vec2(objectNormal.y * cos(angle) - objectNormal.z * sin(angle), objectNormal.y * sin(angle) + objectNormal.z * cos(angle));`,
  },
  // Only the very top turns: a helicopter's rotor. It is slow enough that its blades never seem to run backwards.
  rotor: {
    functions: `
      const float ROTOR = 0.9;
      vec3 turned(vec3 at, float now) {
        float angle = now * 5.0;
        return vec3(at.x * cos(angle) + at.z * sin(angle), at.y, at.z * cos(angle) - at.x * sin(angle));
      }`,
    turn: `
      if (position.y / tall + 0.5 > ROTOR) objectNormal = turned(objectNormal, now);`,
  },
  // Slow enough to read as empty, as if somebody has just jumped off.
  spin: {
    functions: `
      vec3 turned(vec3 at, float now) {
        float angle = now * 0.6;
        return vec3(at.x * cos(angle) + at.z * sin(angle), at.y, at.z * cos(angle) - at.x * sin(angle));
      }`,
    turn: `
      objectNormal = turned(objectNormal, now);`,
  },
  // Forwards and back on curved runners, which roll on the ground: the middle of their curve moves but never rises.
  rock: {
    functions: `
      float rockAngle(float now) { return 0.13 * sin(now * 2.2); }
      vec3 rocked(vec3 at, float now) {
        float angle = rockAngle(now);
        float middle = 0.4 * tall;
        float y = at.y - middle;
        return vec3(at.x, y * cos(angle) - at.z * sin(angle) + middle, y * sin(angle) + at.z * cos(angle) + 0.9 * tall * angle);
      }`,
    turn: `
      float angle = rockAngle(now);
      objectNormal.yz = vec2(objectNormal.y * cos(angle) - objectNormal.z * sin(angle), objectNormal.y * sin(angle) + objectNormal.z * cos(angle));`,
  },
  // A lucky cat's raised paw, which is found by how near a point is to the line up its forearm. It dips twice, then rests.
  beckon: {
    functions: `
      const float ELBOW = 0.55;
      float beckonAngle(vec3 at, float now) {
        float up = at.y / tall + 0.5;
        float aside = distance(at.xz / tall, vec2(0.283, 0.133 + (up - ELBOW) * 0.3));
        float paw = (1.0 - smoothstep(0.092, 0.12, aside)) * smoothstep(ELBOW - 0.05, ELBOW + 0.06, up);
        float cycle = mod(now, 4.2);
        return paw * 0.55 * (cycle < 2.4 ? 0.5 - 0.5 * cos(cycle * 5.236) : 0.0);
      }
      vec3 beckoned(vec3 at, float now) {
        float angle = beckonAngle(at, now);
        vec2 elbow = vec2(ELBOW - 0.5, 0.133) * tall;
        vec2 arm = at.yz - elbow;
        return vec3(at.x, vec2(arm.x * cos(angle) - arm.y * sin(angle), arm.x * sin(angle) + arm.y * cos(angle)) + elbow);
      }`,
    turn: `
      float angle = beckonAngle(position, now);
      objectNormal.yz = vec2(objectNormal.y * cos(angle) - objectNormal.z * sin(angle), objectNormal.y * sin(angle) + objectNormal.z * cos(angle));`,
  },
  // Fish near the surface of a round pond, all going round the same way. A wave runs from their heads to their tails.
  swim: {
    functions: `
      vec3 swum(vec3 at, float now) {
        float away = length(at.xz) / tall;
        float wet = smoothstep(0.1, 0.4, away) * (1.0 - smoothstep(1.1, 1.24, away)) * (1.0 - smoothstep(0.32, 0.4, at.y / tall + 0.5));
        if (wet == 0.0) return at;
        vec2 outwards = normalize(at.xz);
        vec2 onwards = vec2(outwards.y, -outwards.x);
        float place = atan(-at.z, at.x);
        float wave = 0.055 * sin(place * 4.0 + now * 3.6);
        // They drift forwards and fall back a little, each in its own time.
        float drift = 0.07 * sin(now * 0.7 + place);
        at.xz += tall * wet * (wave * outwards + drift * onwards);
        return at;
      }`,
    turn: '',
  },
  walk: {
    functions: `
      const float HIP = 0.4;
      const float KNEE = 0.2;
      const float SHOULDER = 0.655;
      const float ARM = 0.155;
      const float LEG_SWING = 0.47;
      const float ARM_SWING = 0.55;
      /** Radians per second at which feet on the ground stay where they are. */
      float strideRate() { return pace * 1.5708 / (tall * HIP * sin(LEG_SWING)); }
      /** Turns a point about a line through a height, from side to side of the model. */
      vec3 swing(vec3 at, float height, float angle) {
        at.y -= height;
        return vec3(at.x, at.y * cos(angle) - at.z * sin(angle) + height, at.y * sin(angle) + at.z * cos(angle));
      }
      /** How far each part of an arm and a leg has turned: at the shoulder or hip, and at the knee or elbow. */
      vec4 strideAngles(vec3 at, float cycle) {
        float up = at.y / tall + 0.5;
        // One side does the opposite of the other. The change between them is gradual, so that a skirt stays whole.
        float side = clamp(at.x / (0.03 * tall), -1.0, 1.0);
        float arm = smoothstep(ARM - 0.012, ARM + 0.012, abs(at.x) / tall) * (1.0 - smoothstep(SHOULDER, SHOULDER + 0.05, up));
        float leg = (1.0 - arm) * (1.0 - smoothstep(HIP - 0.07, HIP + 0.03, up));
        float bend = 0.95 * pow(max(0.0, -side * cos(cycle)), 1.5) * leg * (1.0 - smoothstep(KNEE - 0.03, KNEE + 0.03, up));
        float elbow = -0.45 * arm * (1.0 - smoothstep(0.5, 0.56, up));
        return vec4(leg * LEG_SWING * side * sin(cycle), arm * -ARM_SWING * side * sin(cycle), bend, elbow);
      }
      vec3 stride(vec3 at, float cycle) {
        vec4 angles = strideAngles(at, cycle);
        at = swing(at, (KNEE - 0.5) * tall, angles.z);
        at = swing(at, (0.53 - 0.5) * tall, angles.w);
        at = swing(at, (HIP - 0.5) * tall, angles.x);
        return swing(at, (SHOULDER - 0.5) * tall, angles.y);
      }`,
    turn: `
      vec4 angles = strideAngles(position, now * strideRate());
      objectNormal = swing(objectNormal, 0.0, angles.x + angles.y + angles.z + angles.w);`,
  },
};

/** Metres per second at which something walks unless told otherwise, which is only on its own page. */
const PACE = 1.4;

/** Seconds of play so far, which every moving object shares. It stands still for players who prefer less motion. */
export type Clock = Uniform<number>;

export function createClock(): Clock {
  return new Uniform(0);
}

/** Adds an object's idle movement to a shader. It needs the fading, which gives each object its number. */
export function addIdle(shader: WebGLProgramParametersWithUniforms, idle: Idle | undefined, tall: number, clock: Clock, pace = PACE): void {
  if (!idle) return;
  shader.uniforms['clock'] = clock;
  shader.uniforms['tall'] = new Uniform(tall);
  shader.uniforms['pace'] = new Uniform(pace);
  const helpers = HELPERS[idle];
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\nuniform float clock;\nuniform float tall;\nuniform float pace;${helpers?.functions ?? ''}`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>${helpers ? `\n{\nfloat now = clock + shown.z * 2.39;${helpers.turn}\n}` : ''}`)
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      {
        float now = clock + shown.z * 2.39;
        float up = clamp(transformed.y / tall + 0.5, 0.0, 1.0);
        ${MOTION[idle]}
      }`,
    );
}
