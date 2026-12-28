import { describe, expect, test } from 'vitest';
import { assemble, findAvatarProblems, type PartFacts } from '../src/avatar-parts.ts';
import { halve } from '../src/compress.ts';
import { parsePartRecord } from '../src/record.ts';

const texture = { name: 'colour', type: 'image/ktx2', size: [512, 512] as const };

function part(kind: PartFacts['kind'], meshes: PartFacts['meshes'], rig: Partial<PartFacts['rig']> = {}, kilobytes = 100): PartFacts {
  return { kind, meshes, kilobytes, textures: [texture], rig: { zones: [], bones: [], order: [], shapes: {}, ...rig } };
}

const body = part('body', { head: 1000, hands: 200, suit: 800 });
const hair = part('hair', { hair: 500 });
const hat = part('outfit', { outfit: 2000, headwear: 300 }, { shows: ['head', 'hands', 'hair'], covers: 'hair' });
const mask = part('outfit', { outfit: 2000, headwear: 300 }, { shows: ['head', 'hands', 'hair'], covers: 'all', masks: true });
const helmet = part('outfit', { outfit: 2000, headwear: 300 }, { shows: ['head', 'hair'], covers: 'all' });

describe('the record of a part', () => {
  const RECORD = { kind: 'hair', source: 'part.py', author: 'Someone', licence: 'original' };
  const read = (changes: object) => {
    const parsed = parsePartRecord({ ...RECORD, ...changes });
    return 'problems' in parsed ? parsed.problems : [];
  };

  test('passes when it is complete', () => {
    expect(read({})).toEqual([]);
  });

  test.each(['kind', 'source', 'author', 'licence'])('fails without its %s', (field) => {
    expect(read({ [field]: undefined })).toEqual([expect.stringContaining(`model.json: ${field}: `)]);
  });

  test('allows only CC0 work by others, and needs its address', () => {
    const included = { name: 'Base mesh', author: 'Someone', source: 'https://example.com/body' };
    expect(read({ includes: [{ ...included, licence: 'CC0-1.0' }] })).toEqual([]);
    expect(read({ includes: [{ ...included, licence: 'AGPL-3.0' }] })).toEqual([expect.stringContaining('includes.0.licence')]);
    expect(read({ includes: [{ ...included, licence: 'CC0-1.0', source: 'body.obj' }] })).toEqual([expect.stringContaining('includes.0.source')]);
  });
});

describe('an Avatar put together', () => {
  test('counts only the meshes that are drawn together', () => {
    expect(assemble([body, hair]).triangles).toBe(2500);
    // An Outfit takes the place of the plain suit.
    expect(assemble([body, hair, hat]).triangles).toBe(4000);
  });

  test('has its hair back when a helmet that hides it comes off', () => {
    expect(assemble([body, hair, helmet]).triangles).toBe(3300);
    expect(assemble([body, hair, helmet], false).triangles).toBe(3500);
  });

  test('shows the skin of the scalp only without hair', () => {
    const whole = part('body', { head: 1000, scalp: 100, hands: 200, suit: 800 });
    expect(assemble([whole, hair]).triangles).toBe(2500);
    expect(assemble([whole]).triangles).toBe(2100);
  });

  test('hides hearing aids inside a helmet, but not glasses', () => {
    const [glasses, aids] = [part('glasses', { glasses: 90, glass: 10 }), part('hearing', { left: 40, right: 40 })];
    expect(assemble([body, helmet, glasses, aids]).triangles).toBe(3400);
    expect(assemble([body, helmet, glasses, aids], false).triangles).toBe(3180);
  });

  test('hides facial hair behind a mask, but not inside an open helmet', () => {
    const beard = part('beard', { beard: 100 });
    expect(assemble([body, mask, beard]).triangles).toBe(3500);
    expect(assemble([body, mask, beard], false).triangles).toBe(3300);
    expect(assemble([body, helmet, beard]).triangles).toBe(3400);
  });

  test('counts the largest beard, glasses and hearing aids in every whole Avatar', () => {
    const parts = new Map([['body', body], ['small', part('beard', { beard: 10 }, {}, 1)], ['bushy', part('beard', { beard: 4100 }, {}, 1)]]);
    expect(findAvatarProblems(parts, 'low')).toEqual([expect.stringMatching(/body, bushy has 6100 triangles/)]);
  });

  test('counts the download of every part', () => {
    expect(assemble([body, hair, hat]).kilobytes).toBe(300);
  });

  test('has no problems within the limits', () => {
    expect(findAvatarProblems(new Map([['body', body], ['curls', hair], ['wizard', hat]]), 'low')).toEqual([]);
  });

  test('has a problem when the parts are too much together, though each alone is not', () => {
    const heavy = part('outfit', { outfit: 5000 }, { shows: ['head'] }, 500);
    const parts = new Map([['body', body], ['curls', hair], ['robot', heavy]]);
    expect(findAvatarProblems(parts, 'low')).toEqual([expect.stringContaining('700 kB')]);
    const heavier = part('outfit', { outfit: 5000 }, { shows: ['head', 'hair'] });
    expect(findAvatarProblems(new Map([...parts, ['robot', heavier]]), 'low')).toEqual([expect.stringMatching(/body, curls, robot has 6500 triangles/)]);
  });

  test('leaves what it holds out of its own limits, because that has some of its own', () => {
    const small = { ...texture, size: [128, 128] as const };
    const wand = { ...part('held', { held: 400 }, {}, 30), textures: [small] };
    const full = part('outfit', { outfit: 4300 }, { shows: ['head', 'hands', 'hair'] });
    const parts = new Map([['body', body], ['curls', hair], ['robot', full]]);
    expect(findAvatarProblems(new Map([...parts, ['wand', wand]]), 'low')).toEqual([]);
    const heavy = part('held', { held: 700 }, {}, 60);
    expect(findAvatarProblems(new Map([...parts, ['anvil', heavy]]), 'low')).toEqual([
      expect.stringMatching(/anvil has 700 triangles, and the limit is 500/), expect.stringContaining('anvil is 60 kB'), expect.stringContaining('anvil has a texture of 512'),
    ]);
  });

  test('has a problem with a texture that is too large or not compressed', () => {
    const odd = { ...hair, textures: [{ name: 'normal', type: 'image/png', size: [1024, 1024] as const }] };
    expect(findAvatarProblems(new Map([['curls', odd]]), 'low')).toEqual([expect.stringContaining('KTX2'), expect.stringContaining('1024 × 1024')]);
  });
});

test('a texture at half its size averages each four of its points', () => {
  const pixels = new Uint8Array(2 * 2 * 4);
  pixels.set([0, 10, 255, 255], 0);
  pixels.set([100, 10, 255, 255], 4);
  pixels.set([100, 30, 255, 255], 8);
  pixels.set([200, 30, 255, 255], 12);
  expect([...halve(pixels)]).toEqual([100, 20, 255, 255]);
});
