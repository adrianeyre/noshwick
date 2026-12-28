import { checkLevel, formatLevel } from '@noshwick/levels';
import { type LevelDraft, LevelError, parseLevel } from '@noshwick/simulation';
import { describe, expect, test } from 'vitest';
import { createDraft, setAt } from '../../src/drafts/draft.ts';
import { ALL_MODELS, collectWorlds, LEVEL_FILES, MODEL_SHAPES, WORLDS } from '../../src/editor/library.ts';
import { openDraft } from '../../src/editor/open.ts';

/** A Level with something in each list. */
function busy(): LevelDraft {
  return {
    ...createDraft(),
    objects: { crate: { shape: 'box', size: [1, 1, 1], material: 'wood' } },
    targets: ['crate'],
    layout: {
      width: 40,
      depth: 40,
      placements: [{ kind: 'crate', x: 0, z: 0 }, { kind: 'crate', x: 4, z: 0, turn: 90 }, { kind: 'crate', x: 1, z: 1, turn: 'random' }],
      scenery: [{ kind: 'barn', x: 0, z: -30 }],
    },
    obstacles: [{ type: 'heavy', kind: 'crate', speed: 0.5, seconds: 2 }, { type: 'bomb', x: 5, z: 5, scale: 0.5, seconds: 2 }],
    powerUps: [{ type: 'magnet', x: -5, z: 5 }],
  };
}

describe('opening and saving', () => {
  test.each([...LEVEL_FILES])('%s means the same after it is opened and saved unchanged', (_, contents) => {
    const saved = formatLevel(openDraft(contents));

    expect(parseLevel(JSON.parse(saved))).toEqual(parseLevel(JSON.parse(contents)));
    // Nothing is filled in either, so the file stays as short as it was.
    expect(JSON.parse(saved)).toEqual(JSON.parse(contents));
  });

  test('a Level with every optional part, and none of its defaults, survives too', () => {
    const level = { ...busy(), specialRules: [{ type: 'weight', limit: 2 }], mechanics: [{ type: 'wind', direction: 0, strength: 1, gust: 1, calm: 0 }] };

    expect(JSON.parse(formatLevel(openDraft(JSON.stringify(level))))).toEqual(level);
  });

  test('a Level with mistakes opens, so that they can be put right', () => {
    const level = { ...busy(), timeLimit: -5, targets: ['cow'] };

    expect(checkLevel(openDraft(JSON.stringify(level)), MODEL_SHAPES).problems.map(({ path }) => path)).toEqual([['timeLimit'], ['targets', 0]]);
  });

  test('a number that was left blank stays blank', () => {
    const level = setAt(busy(), ['timeLimit'], null);

    expect(openDraft(formatLevel(level))).toEqual(level);
  });

  test.each<[name: string, contents: string, problem: RegExp]>([
    ['something that is not JSON', '{', /^the file: is not valid JSON/],
    ['another version', JSON.stringify({ ...busy(), version: 2 }), /^version: must be 1$/],
    ['a list that is not one', JSON.stringify({ ...busy(), targets: 'crate' }), /^targets: must be a list$/],
    ['a setting that does not exist', JSON.stringify({ ...busy(), lives: 3 }), /^lives: is not part of the Level format$/],
    ['a Mechanic that does not exist', JSON.stringify({ ...busy(), mechanics: [{ type: 'magic' }] }), /^mechanics\[0\]: must be one of these types: bell, conveyor/],
    ['no layout', JSON.stringify({ ...busy(), layout: undefined }), /^layout: is missing$/],
  ])('a file with %s is refused, and says why', (_, contents, problem) => {
    expect(() => openDraft(contents)).toThrow(LevelError);
    expect(() => openDraft(contents)).toThrow(problem);
  });
});

describe('the library', () => {
  test('a World offers every kind that its Levels use', () => {
    const { objects } = JSON.parse(LEVEL_FILES.get('city/5')!) as LevelDraft;

    expect([...WORLDS.get('city')!.keys()]).toEqual(expect.arrayContaining(Object.keys(objects)));
    expect(ALL_MODELS.size).toBe(MODEL_SHAPES.size);
  });

  test('kinds are listed once, by World', () => {
    const { objects } = busy();
    const worlds = collectWorlds([{ world: 'attic', objects }, { world: 'attic', objects }, { world: 'cellar', objects: {} }]);

    expect([...worlds].map(([world, kinds]) => [world, [...kinds.keys()]])).toEqual([['attic', ['crate']], ['cellar', []]]);
  });
});
