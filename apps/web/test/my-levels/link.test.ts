import { createPlayerLevel, LINK_ORDER, MOST_TARGETS, MOST_THINGS, type PlayerLevel, SECOND_WORDS, FIRST_WORDS } from '@noshwick/levels/player';
import { describe, expect, test } from 'vitest';
import { openLevelFile, readLevelFile, writeLevelFile } from '../../src/my-levels/file.ts';
import { linkTo, MOST_CHARACTERS, packLevel, unpackLevel } from '../../src/my-levels/link.ts';
import { RefusedLevel } from '../../src/my-levels/received.ts';
import { readMyLevel, readShared } from '../../src/screens/address.ts';

function refusalOf(act: () => unknown): string {
  try {
    act();
    return 'none';
  } catch (error) {
    if (error instanceof RefusedLevel) return error.refusal;
    throw error;
  }
}

const SITE = { origin: 'https://noshwick.adrianeyre.co.uk', pathname: '/' };
const FULL: PlayerLevel = {
  ...createPlayerLevel('city', [5, 35]),
  timeLimit: 75,
  targets: ['bench'],
  objects: [{ kind: 'traffic cone', x: 4, z: 0, turn: 0 }, { kind: 'bench', x: -5.5, z: 3, turn: 315 }],
  walls: [{ x: 8, z: -8, length: 7, turn: 135 }],
  bombs: [{ x: -5, z: 3.5 }],
  powerUps: [{ type: 'shield', x: 0, z: -4 }],
};
/** As much as a Level can hold. An object takes the most room of all things. */
const LARGEST: PlayerLevel = {
  ...FULL,
  title: [FIRST_WORDS.length - 1, SECOND_WORDS.length - 1],
  size: 'large',
  timeLimit: 180,
  targets: LINK_ORDER.kinds.slice(-MOST_TARGETS),
  objects: Array.from({ length: MOST_THINGS }, (_, index) => ({ kind: LINK_ORDER.kinds.at(-1 - index)!, x: 22, z: -22 + index / 5 - ((index / 5) % 0.5), turn: 315 })),
  walls: [],
  bombs: [],
  powerUps: [],
};

const toText = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const toBytes = (text: string) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (each) => each.charCodeAt(0));

/** Changes the bytes of a link and then puts the right checksum on it, as somebody who has read the code could. */
function forge(level: PlayerLevel, change: (bytes: number[]) => number[]): string {
  const bytes = change([...toBytes(packLevel(level)).subarray(0, -2)]);
  let [a, b] = [1, 0];
  for (const byte of bytes) {
    a = (a + byte) % 251;
    b = (b + a) % 251;
  }
  return toText(Uint8Array.from([...bytes, b, a]));
}

describe('a link', () => {
  test('holds the whole Level, after the #', () => {
    expect(unpackLevel(packLevel(FULL))).toEqual(FULL);
    // In the same order too, so that it counts as the same Level once it is kept.
    expect(JSON.stringify(unpackLevel(packLevel(FULL)))).toBe(JSON.stringify(FULL));
    const link = new URL(linkTo(FULL, SITE));
    expect(link.origin + link.pathname + link.search).toBe('https://noshwick.adrianeyre.co.uk/');
    expect(readShared(link.hash.slice(1))).toBe(packLevel(FULL));
    expect(readMyLevel(link.hash.slice(1))).toBeNull();
  });

  test('from the first version always opens', () => {
    // Made when version 1 was new. Never change it: links like it have been sent.
    expect(unpackLevel('AQUjAS0g-BMG0WAH0LLgLw4dgKJmAtYk2Sk')).toEqual(FULL);
  });

  test('is short enough for any message, however full the Level is', () => {
    expect(unpackLevel(packLevel(LARGEST))).toEqual(LARGEST);
    expect(linkTo(LARGEST, SITE).length).toBeLessThan(800);
    expect(packLevel(LARGEST).length).toBeLessThan(MOST_CHARACTERS);
  });

  test('that has been cut short, anywhere, is refused', () => {
    const text = packLevel(FULL);
    for (let length = 0; length < text.length; length += 1) expect(refusalOf(() => unpackLevel(text.slice(0, length))), `${length} characters`).toBe('damaged');
  });

  test('that is mistyped is refused', () => {
    const text = packLevel(FULL);
    for (let index = 4; index < text.length - 1; index += 1) {
      const other = text[index] === 'A' ? 'B' : 'A';
      expect(refusalOf(() => unpackLevel(text.slice(0, index) + other + text.slice(index + 1))), `character ${index}`).toBe('damaged');
    }
    expect(refusalOf(() => unpackLevel(`${text}%20`))).toBe('damaged');
    expect(refusalOf(() => unpackLevel('<script>'))).toBe('damaged');
  });

  test('that is too long is refused before it is read', () => {
    expect(refusalOf(() => unpackLevel(`AQ${'A'.repeat(1_000_000)}`))).toBe('large');
  });

  test('from a later version says so, however long it is', () => {
    expect(refusalOf(() => unpackLevel(forge(FULL, ([, ...rest]) => [2, ...rest])))).toBe('newer');
    expect(refusalOf(() => unpackLevel(`Ag${'A'.repeat(5000)}`))).toBe('newer');
  });

  test('that somebody has forged still goes through every check', () => {
    expect(refusalOf(() => unpackLevel(forge(FULL, (bytes) => bytes)))).toBe('none');
    // After the version come the two words of the title, the World in 6 bits and the floor in 2, and then the time limit.
    for (const [index, value] of [[1, 255], [2, 255], [3, 63 * 4], [3, 3], [4, 255]] as const) {
      expect(refusalOf(() => unpackLevel(forge(FULL, (bytes) => bytes.with(index, value)))), `byte ${index} as ${value}`).toBe('damaged');
    }
    // Seven Targets.
    expect(refusalOf(() => unpackLevel(forge(FULL, (bytes) => bytes.with(5, 255))))).toBe('large');
    expect(refusalOf(() => unpackLevel(forge(FULL, (bytes) => [...bytes, 0, 0])))).toBe('damaged');
  });

  test('of any kind at all never does anything but open or be refused', () => {
    let seed = 7;
    for (let count = 0; count < 2000; count += 1) {
      const link = forge(FULL, (bytes) =>
        bytes.map((byte, index) => {
          seed = (seed * 48271) % 2147483647;
          return index > 0 && seed % 10 === 0 ? seed % 256 : byte;
        }),
      );
      expect(['none', 'damaged', 'large']).toContain(refusalOf(() => unpackLevel(link)));
    }
  });
});

describe('a file', () => {
  test('holds the whole Level, and nothing else', () => {
    expect(readLevelFile(writeLevelFile(FULL))).toEqual(FULL);
    expect(JSON.parse(writeLevelFile(FULL))).toEqual({ game: 'noshwick', playerLevel: FULL });
  });

  test.each<[string, string, string]>([
    ['hello', 'hello', 'damaged'],
    ['nothing', 'null', 'damaged'],
    ['another game', JSON.stringify({ game: 'chess', playerLevel: FULL }), 'damaged'],
    ['something of its own', JSON.stringify({ game: 'noshwick', playerLevel: { ...FULL, words: 'Hello' } }), 'damaged'],
    ['a later version', JSON.stringify({ game: 'noshwick', playerLevel: { ...FULL, version: 2 } }), 'newer'],
    ['too many things', JSON.stringify({ game: 'noshwick', playerLevel: { ...LARGEST, bombs: [{ x: 0, z: 0 }] } }), 'large'],
  ])('with %s in it is refused', (_, contents, refusal) => {
    expect(refusalOf(() => readLevelFile(contents))).toBe(refusal);
  });

  test('that is far too large is never read', async () => {
    const file = { size: 1e9, text: () => Promise.reject(new Error('It was read')) };
    await expect(openLevelFile(file)).rejects.toMatchObject({ refusal: 'large' });
  });
});
