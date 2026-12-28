import { isDrawn, isGlass, type Wearing } from '@noshwick/models';
import { Bone, BufferAttribute, BufferGeometry, DoubleSide, Group, Matrix4, type MeshStandardMaterial, Skeleton, SkinnedMesh, Uniform, Vector3, type WebGLProgramParametersWithUniforms } from 'three';
import { type AvatarLook, tintsOf } from './appearance.ts';
import { fitBones, fitPart, type FittedPart, shapedPosition } from './fit.ts';
import type { LoadedAvatar } from './load.ts';
import { carry } from './motions.ts';
import type { Expression, Pose } from './pose.ts';
import { AvatarSkeleton } from './skeleton.ts';

/** How much a visor or lens hides of what is behind it, from 0 to 1. */
const GLASS = 0.22;

/**
 * Leaves out scattered pixels, as fading objects do, and deepens the colour in creases. Creases are baked as
 * grey, which would make bright colours look dusty.
 */
function addLook(shader: WebGLProgramParametersWithUniforms, solidity: Uniform<number>): void {
  shader.uniforms['solidity'] = solidity;
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float solidity;')
    .replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      if (noise > solidity) discard;`,
    )
    .replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float shade = 1.0 - min(1.0, max(sampledDiffuseColor.r, sampledDiffuseColor.b) / 0.75);`,
    )
    .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= pow(clamp(vColor.rgb, 0.05, 1.0), vec3(0.6 * shade));');
}

function createGeometry(part: FittedPart): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setIndex(new BufferAttribute(part.index, 1));
  for (const [name, values, size] of [
    ['position', part.position, 3],
    ['normal', part.normal, 3],
    ['uv', part.uv, 2],
    ['color', part.colour, 3],
    ['skinIndex', part.joints, 4],
    ['skinWeight', part.weights, 4],
  ] as const) {
    geometry.setAttribute(name, new BufferAttribute(values, size));
  }
  if (part.expressions.length > 0) {
    geometry.morphTargetsRelative = true;
    geometry.morphAttributes.position = part.expressions.map(({ position }) => new BufferAttribute(position, 3));
    geometry.morphAttributes.normal = part.expressions.map(({ normal }) => new BufferAttribute(normal, 3));
  }
  return geometry;
}

/** One Avatar, dressed and ready to draw. Add `group` to a scene, and call `dispose` when it is no longer drawn. */
export class AvatarFigure {
  readonly group = new Group();
  readonly skeleton: AvatarSkeleton;
  /** How solid it is, from 0 to 1. */
  readonly solidity = new Uniform(1);
  readonly triangles: number;
  /** Metres to its top, with its hair and headwear, and to its sides at rest. */
  readonly height: number;
  readonly #holds: boolean;
  readonly #bones: readonly Bone[];
  readonly #drawn: Skeleton;
  readonly #meshes: SkinnedMesh<BufferGeometry, MeshStandardMaterial>[] = [];
  readonly #faces: { readonly mesh: SkinnedMesh; readonly expressions: readonly string[] }[] = [];

  constructor(avatar: LoadedAvatar, look: AvatarLook) {
    const { shape, headwear, ears } = look;
    this.#holds = avatar.some(({ kind }) => kind === 'held');
    const body = avatar[0]!.part;
    const outfit = avatar.find(({ kind }) => kind === 'outfit')?.part;
    const wearing: Wearing = { outfit: outfit?.rig, headwear, hair: avatar.some(({ kind }) => kind === 'hair') };
    const tints = tintsOf(look);
    const parts = avatar.flatMap(({ kind, part }) => {
      const wanted = (name: string) => isDrawn(kind, name, wearing) && !(kind === 'hearing' && ears !== 'both' && name !== ears);
      const isPressed = kind === 'hair' && headwear && outfit?.rig.covers === 'hair';
      return [false, true].flatMap((clear) => {
        const fitted = fitPart(part, (name) => wanted(name) && isGlass(name) === clear, look, tints, isPressed);
        return fitted ? [{ part, fitted, clear }] : [];
      });
    });

    const bones = [...fitBones(body.rig, shape), ...(outfit ? fitBones(outfit.rig, shape) : [])];
    const suit = body.meshes.find(({ name }) => name === 'suit')!;
    this.skeleton = new AvatarSkeleton(bones, { ...suit, position: shapedPosition(suit, shape) });
    this.#bones = this.skeleton.joints.map(({ name, offset }) => {
      const bone = new Bone();
      bone.name = name;
      bone.position.copy(offset);
      return bone;
    });
    this.skeleton.joints.forEach(({ parent }, index) => (parent < 0 ? this.group : this.#bones[parent]!).add(this.#bones[index]!));
    this.#drawn = new Skeleton([...this.#bones], this.skeleton.joints.map(({ rest }) => new Matrix4().makeTranslation(rest.clone().negate())));

    let [triangles, height] = [0, 0];
    for (const { part, fitted, clear } of parts) {
      const material = part.material.clone();
      material.vertexColors = true;
      // Loose cloth is open underneath, and its shadow would have holes if only one side of it cast one.
      material.shadowSide = DoubleSide;
      material.onBeforeCompile = (shader) => addLook(shader, this.solidity);
      material.customProgramCacheKey = () => 'avatar';
      const mesh = new SkinnedMesh(createGeometry(fitted), material);
      mesh.bind(this.#drawn, new Matrix4());
      mesh.castShadow = !clear;
      if (clear) {
        // Only what it reflects shows. It is drawn after everything behind it, and hides none of it.
        material.transparent = true;
        material.opacity = GLASS;
        material.depthWrite = false;
        mesh.renderOrder = 1;
      }
      mesh.receiveShadow = true;
      // Its bones take it out of the bounds that it has at rest.
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.#meshes.push(mesh);
      if (fitted.expressions.length > 0) this.#faces.push({ mesh, expressions: fitted.expressions.map(({ name }) => name) });
      triangles += fitted.index.length / 3;
      for (let index = 1; index < fitted.position.length; index += 3) height = Math.max(height, fitted.position[index]!);
    }
    this.triangles = triangles;
    this.height = height;
  }

  /** Shows a pose. `moved` and `down` are as in AvatarSkeleton.swing. */
  show(pose: Pose, seconds: number, moved?: Vector3, down?: Vector3): void {
    this.skeleton.pose(this.#holds ? carry(pose) : pose);
    this.skeleton.swing(seconds, moved, down);
    this.skeleton.joints.forEach(({ local }, index) => this.#bones[index]!.quaternion.copy(local));
    this.#bones[0]!.position.copy(this.skeleton.joints[0]!.place);
    for (const { mesh, expressions } of this.#faces) {
      expressions.forEach((name, index) => {
        mesh.morphTargetInfluences![index] = pose.face[name as Expression];
      });
    }
  }

  /** Frees its shape and materials. The textures stay, for the next Avatar that uses them. */
  dispose(): void {
    for (const { geometry, material } of this.#meshes) {
      geometry.dispose();
      material.dispose();
    }
    this.#drawn.dispose();
  }
}
