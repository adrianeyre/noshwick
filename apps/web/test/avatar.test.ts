import { existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Vector3 } from 'three';
import { avatarParts, BEARDS, coloursFor, DEFAULT_LOOK, EYE_COLOURS, GLASSES, HAIR, HAIR_COLOURS, HEARING, HELD, OUTFIT_NAMES, OUTFITS, readAddressLook, readLook, SHAPES, SHARED_COLOURS, SKINS, tintsOf, WEAR_COLOURS } from '../src/avatar/appearance.ts';
import { fitBones, fitPart, type FittedBone, type Part } from '../src/avatar/fit.ts';
import { carry, LENGTHS, MOTIONS, Performer, poseAt } from '../src/avatar/motions.ts';
import { blend, type Pose } from '../src/avatar/pose.ts';
import { AvatarSkeleton } from '../src/avatar/skeleton.ts';
import { readPart } from './avatar-files.ts';

const parts = { body: await readPart('body', 'low'), wizard: await readPart('wizard', 'low'), knight: await readPart('knight', 'low') };
const FRAME = 1 / 60;
const root = new URL('../../../packages/models/avatar/built/', import.meta.url);

function stand(shape: string, outfit?: Part): AvatarSkeleton {
  const suit = parts.body.meshes.find(({ name }) => name === 'suit')!;
  return new AvatarSkeleton([...fitBones(parts.body.rig, shape), ...(outfit ? fitBones(outfit.rig, shape) : [])], suit);
}

const hand = (pose: Pose) => [...pose.left.upper, ...pose.left.fore, ...pose.right.upper, ...pose.right.fore, pose.jump];
/** How far the front of the Knight's tabard hangs from the middle. */
const hem = (bones: FittedBone[]) => Math.hypot(...bones.find(({ name }) => name === 'tabard-front0-3')!.at.slice(2));

describe('animations', () => {
  test.each(SHAPES)('the feet of a %s Avatar stay where they are while it stands', (shape) => {
    const skeleton = stand(shape);
    skeleton.pose(poseAt('idle', 0));
    const places = ['foot-l', 'foot-r'].map((name) => skeleton.placeOf(name).clone());
    for (const motion of ['idle', 'surprised', 'disappointed'] as const) {
      for (let time = 0.5; time < 8; time += 0.1) {
        skeleton.pose(poseAt(motion, time));
        // Straight up and down is a hop. Sideways would be a slide.
        ['foot-l', 'foot-r'].forEach((name, index) => {
          const moved = skeleton.placeOf(name).clone().sub(places[index]!);
          expect(Math.hypot(moved.x, moved.z), `${motion} at ${time}`).toBeLessThan(0.002);
        });
      }
    }
  });

  test('bones never change length, so nothing stretches', () => {
    const skeleton = stand('average');
    const { joints } = skeleton;
    for (const motion of MOTIONS) {
      for (let time = 0; time < 4; time += 0.13) {
        skeleton.pose(poseAt(motion, time));
        joints.forEach(({ parent, place, offset, name }) => {
          if (parent >= 0) expect(place.distanceTo(joints[parent]!.place), `${name} in ${motion}`).toBeCloseTo(offset.length(), 5);
        });
      }
    }
  });

  test('changing from any motion to another never jumps', () => {
    const performer = new Performer('hover');
    const order = ['happy', 'celebrate', 'surprised', 'happy', 'disappointed', 'celebrate'] as const;
    let last = performer.advance(FRAME);
    for (const gesture of order) {
      performer.perform(gesture);
      for (let frame = 0; frame < 41; frame += 1) {
        const next = performer.advance(FRAME);
        hand(next).forEach((value, index) => expect(Math.abs(value - hand(last)[index]!), gesture).toBeLessThan(0.17));
        last = next;
      }
    }
  });

  test('a gesture ends by itself, unless it is held', () => {
    const performer = new Performer('hover');
    performer.perform('happy');
    for (let time = 0; time < LENGTHS.happy + 0.1; time += FRAME) performer.advance(FRAME);
    expect(performer.gesture).toBeNull();

    performer.perform('celebrate', true);
    for (let time = 0; time < 20; time += FRAME) performer.advance(FRAME);
    expect(performer.gesture).toBe('celebrate');
    performer.stop();
    expect(performer.gesture).toBeNull();
  });

  test('without motion, it holds a pose instead', () => {
    const performer = new Performer('hover', true);
    performer.perform('celebrate', true);
    for (let time = 0; time < 1; time += FRAME) performer.advance(FRAME);
    const { face: _, ...pose } = performer.advance(FRAME);
    const { face: __, ...later } = performer.advance(0.4);
    expect(later).toEqual(pose);
  });

  test('blending goes part of the way', () => {
    const [from, to] = [poseAt('idle', 0), poseAt('celebrate', 0.3)];
    expect(blend(from, to, 0.5).jump).toBeCloseTo((from.jump + to.jump) / 2);
    expect(blend(from, to, 0.5).left.upper[1]).toBeCloseTo((from.left.upper[1] + to.left.upper[1]) / 2);
  });
});

describe('something in the hand', () => {
  test.each(['balloon', 'flag', 'trident', 'umbrella'] as const)('a %s stays clear of the head in every animation', async (name) => {
    const { meshes } = await readPart(`held-${name}`, 'low');
    const skeleton = stand('average');
    const wrist = skeleton.joints.find((joint) => joint.name === 'hand-r')!;
    // The middle of the skull, a little above the bone that turns it.
    const middle = new Vector3(0, 0.12, 0.02);
    const point = new Vector3();
    for (const motion of MOTIONS) {
      for (let time = 0; time < 4; time += 0.1) {
        skeleton.pose(carry(poseAt(motion, time)));
        const head = middle.clone().applyQuaternion(skeleton.turnOf('head')).add(skeleton.placeOf('head'));
        for (const { position } of meshes) {
          for (let index = 0; index < position.length; index += 3) {
            point.fromArray(position, index).sub(wrist.rest).applyQuaternion(wrist.turn).add(wrist.place);
            expect(point.distanceTo(head), `${motion} at ${time}`).toBeGreaterThan(0.13);
          }
        }
      }
    }
  });

  test('is held upright, and only the arm that holds it is changed', () => {
    const skeleton = stand('average');
    for (const motion of MOTIONS) {
      const pose = poseAt(motion, 0.5);
      expect({ ...carry(pose), right: null }).toEqual({ ...pose, right: null });
      skeleton.pose(carry(pose));
      // From the little finger to the first one is up along what the fist grips.
      const grip = skeleton.placeOf('finger2-r').clone().sub(skeleton.placeOf('finger5-r')).normalize();
      expect(grip.y, motion).toBeGreaterThan(0.5);
    }
  });
});

describe('loose cloth', () => {
  test.each(SHAPES)('the robe stays outside the legs of a %s Wizard', (shape) => {
    const skeleton = stand(shape, parts.wizard);
    const chains = skeleton.joints.filter(({ name }) => name.startsWith('robe'));
    expect(chains.length).toBeGreaterThan(10);
    for (const motion of MOTIONS) {
      for (let time = 0; time < 3; time += FRAME) {
        skeleton.pose(poseAt(motion, time));
        skeleton.swing(FRAME);
        for (const { place, name } of chains) {
          expect(place.toArray().every(Number.isFinite)).toBe(true);
          for (const side of ['l', 'r']) {
            const knee = skeleton.placeOf(`shin-${side}`);
            expect(place.distanceTo(knee), `${name} and knee ${side} in ${motion} at ${time}`).toBeGreaterThan(0.045);
          }
        }
      }
    }
  });

  test('settles again after a sudden move', () => {
    const skeleton = stand('average', parts.wizard);
    const pose = poseAt('idle', 0);
    skeleton.pose(pose);
    skeleton.swing(FRAME);
    const tip = skeleton.joints.findIndex(({ name }) => name === 'robe0-3');
    const rest = skeleton.joints[tip]!.place.clone();
    skeleton.swing(FRAME, rest.clone().set(0.4, 0, 0));
    expect(skeleton.joints[tip]!.place.distanceTo(rest)).toBeGreaterThan(0.01);
    for (let frame = 0; frame < 240; frame += 1) skeleton.swing(FRAME);
    expect(skeleton.joints[tip]!.place.distanceTo(rest)).toBeLessThan(0.003);
  });
});

describe('Outfits', () => {
  test('every Outfit has at least three sets of colours, for exactly the zones that it has', async () => {
    // The low level leaves out what is too small for it, such as buttons.
    const rigs = await Promise.all(OUTFIT_NAMES.map(async (name) => ({ name, rig: (await readPart(name, 'medium')).rig })));
    for (const { name, rig } of rigs) {
      const zones = rig.zones.filter((zone) => zone !== 'none');
      expect(OUTFITS[name].length).toBeGreaterThanOrEqual(3);
      for (const { tints } of OUTFITS[name]) expect(Object.keys(tints).toSorted()).toEqual([...zones].toSorted());
    }
  });

  test('all share eight more sets of colours, each with a name of its own and only the zones that the Outfit has', () => {
    expect(SHARED_COLOURS).toHaveLength(8);
    for (const outfit of OUTFIT_NAMES) {
      const all = coloursFor(outfit);
      expect(all).toHaveLength(OUTFITS[outfit].length + 8);
      expect(new Set(all.map(({ name }) => name)).size, outfit).toBe(all.length);
      const zones = Object.keys(OUTFITS[outfit][0].tints).toSorted();
      for (const { name, tints } of all) expect(Object.keys(tints).toSorted(), `${outfit}, ${name}`).toEqual(zones);
    }
    expect(readLook({ outfit: 'jester', colours: 'galaxy' })).toMatchObject({ outfit: 'jester', colours: 'galaxy' });
  });

  test('each armour plate follows one bone only, so it stays rigid', () => {
    const { meshes, rig } = parts.knight;
    const [metal, trim] = ['metal', 'trim'].map((zone) => rig.zones.indexOf(zone));
    for (const { name, zone, weights } of meshes) {
      const rigid = Array.from(zone, (each, point) => ({ each, share: Math.max(...weights.slice(point * 4, point * 4 + 4)) }));
      const plates = rigid.filter(({ each }) => each === metal);
      expect(plates.length).toBeGreaterThan(100);
      // The mail between the plates is metal too, and bends. Its share must be the smaller one.
      expect(plates.filter(({ share }) => share > 0.99).length / plates.length, name).toBeGreaterThan(name === 'headwear' ? 0.999 : 0.75);
      expect(rigid.some(({ each }) => each === trim)).toBe(true);
    }
  });

  test('fits every body shape by moving the same points', () => {
    const fit = (shape: (typeof SHAPES)[number]) => fitPart(parts.knight, () => true, { ...DEFAULT_LOOK, shape }, {})!;
    const [average, round] = [fit('average'), fit('round')];
    const width = ({ position }: typeof average) => Math.max(...position.filter((_, index) => index % 3 === 2));
    expect(round.index).toEqual(average.index);
    expect(width(round)).toBeGreaterThan(width(average));
    // Its loose cloth hangs further out as well.
    expect(hem(fitBones(parts.knight.rig, 'round'))).toBeGreaterThan(hem(fitBones(parts.knight.rig, 'average')) + 0.01);
  });
});

describe('a look', () => {
  test('has files for every part of every option', () => {
    const missing = listOptions().flatMap((change) => avatarParts({ ...DEFAULT_LOOK, ...change })).filter(({ name }) => !existsSync(new URL(`${name}/low.glb`, root)));
    expect(missing).toEqual([]);
  });

  test('has no part for what is not worn', () => {
    expect(avatarParts({ hair: 'bald', beard: 'none', glasses: 'none', hearing: 'none', outfit: null, held: 'none' })).toEqual([{ kind: 'body', name: 'body' }]);
    expect(avatarParts({ ...DEFAULT_LOOK, beard: 'full', glasses: 'round', hearing: 'aid', held: 'wand' }).map(({ name }) => name)).toEqual(['body', 'hair-swept', 'beard-full', 'glasses-round', 'hearing-aid', 'wizard', 'held-wand']);
  });

  test('can be asked for in an address, and anything unknown is as usual', () => {
    expect(readAddressLook(new URLSearchParams())).toEqual(DEFAULT_LOOK);
    expect(readAddressLook(new URLSearchParams('outfit=knight&colours=bronze&shape=round&headwear=off&hair=curls&hair-colour=blonde&held=frying-pan'))).toMatchObject({
      outfit: 'knight', colours: 'bronze', shape: 'round', headwear: false, hair: 'curls', hairColour: 'blonde', held: 'frying-pan',
    });
    expect(readAddressLook(new URLSearchParams('outfit=mermaid&colours=plaid&skin=99'))).toEqual(DEFAULT_LOOK);
    expect(readAddressLook(new URLSearchParams('outfit=none&skin=1'))).toMatchObject({ outfit: null, colours: '', skin: 'porcelain' });
  });

  test("an address changes only what it names of the player's own look", () => {
    const own = readLook({ ...DEFAULT_LOOK, hair: 'locs', skin: 'umber', outfit: 'knight', colours: 'crimson' });
    expect(readAddressLook(new URLSearchParams('hair=afro'), own)).toEqual({ ...own, hair: 'afro' });
    // Another Outfit has colours of its own.
    expect(readAddressLook(new URLSearchParams('outfit=wizard'), own)).toMatchObject({ skin: 'umber', colours: 'sky' });
  });

  test('holds nothing in a save from before there was anything to hold', () => {
    const { held: _, ...before } = { ...DEFAULT_LOOK, outfit: 'knight', colours: 'bronze' };
    expect(readLook(before)).toEqual({ ...before, held: 'none' });
  });

  test('is made whole again when a save is damaged', () => {
    expect(readLook({})).toEqual(DEFAULT_LOOK);
    expect(readLook({ skin: 7, hair: 'mohawk', beard: 'full', headwear: 'yes' })).toEqual({ ...DEFAULT_LOOK, beard: 'full' });
  });

  test('gives a colour to every zone that is tinted', () => {
    expect(tintsOf({ ...DEFAULT_LOOK, skin: 'ebony', eyes: 'green', hairColour: 'teal', glassesColour: 'gold', hearingColour: 'red', outfit: 'knight', colours: 'bronze' })).toEqual({
      skin: SKINS.ebony, eyes: EYE_COLOURS.green, hair: HAIR_COLOURS.teal, frames: WEAR_COLOURS.gold, hearing: WEAR_COLOURS.red, suit: '#8cc3c0', ...OUTFITS.knight[2].tints,
    });
  });
});

/** A change of one field for every option that has a part of its own. */
function listOptions() {
  return [...HAIR.map((hair) => ({ hair })), ...BEARDS.map((beard) => ({ beard })), ...GLASSES.map((glasses) => ({ glasses })), ...HEARING.map((hearing) => ({ hearing })), ...OUTFIT_NAMES.map((outfit) => ({ outfit })), ...HELD.map((held) => ({ held }))];
}
