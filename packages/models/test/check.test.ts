import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { checkModels, findFileProblems, PACKAGE } from '../src/check.ts';
import type { ModelFacts } from '../src/inspect.ts';
import { parseRecord, type ModelRecord } from '../src/record.ts';

const RECORD = {
  category: 'small',
  build: 'model.py',
  collision: { shape: 'box', size: [1, 1, 1] },
  source: 'model.py',
  author: 'Someone',
  licence: 'original',
};

function read(changes: object): string[] {
  const parsed = parseRecord({ ...RECORD, ...changes });
  return 'problems' in parsed ? parsed.problems : [];
}

describe('a record', () => {
  test('passes when it is complete', () => {
    expect(read({})).toEqual([]);
  });

  test('may say how the model moves by itself, in a way that the game knows', () => {
    expect(read({ idle: 'sway' })).toEqual([]);
    expect(read({ idle: 'dance' })).toEqual([expect.stringContaining('model.json: idle: ')]);
  });

  test.each(['collision', 'source', 'author', 'licence'])('fails without its %s', (field) => {
    expect(read({ [field]: undefined })).toEqual([expect.stringContaining(`model.json: ${field}: `)]);
  });

  test('fails with a licence that is not allowed', () => {
    expect(read({ licence: 'CC-BY-4.0', source: 'https://example.com/cow' })).toEqual([expect.stringContaining('licence')]);
  });

  test('needs the address that CC0 work came from', () => {
    expect(read({ licence: 'CC0-1.0', source: 'the internet' })).toEqual([expect.stringContaining('source')]);
    expect(read({ licence: 'CC0-1.0', source: 'https://example.com/cow' })).toEqual([]);
    expect(read({ includes: [{ name: 'bark', author: 'Someone', licence: 'CC0-1.0', source: 'bark.png' }] })).toEqual([
      expect.stringContaining('includes.0.source'),
    ]);
  });

  test('needs a round collision shape to be round', () => {
    expect(read({ collision: { shape: 'sphere', size: [1, 1, 2] } })).toEqual([expect.stringContaining('collision.size')]);
    expect(read({ collision: { shape: 'cylinder', size: [1, 3, 1] } })).toEqual([]);
  });
});

describe('a finished file', () => {
  const record = { ...RECORD, includes: [] } as unknown as ModelRecord;
  const facts: ModelFacts = {
    kilobytes: 100,
    triangles: 1000,
    textures: [{ name: 'colour', type: 'image/ktx2', size: [256, 256] }],
    min: [-0.5, -0.5, -0.5],
    max: [0.5, 0.5, 0.5],
  };

  test('passes at its limits and fails above them', () => {
    expect(findFileProblems(facts, record, 'low')).toEqual([]);
    expect(findFileProblems({ ...facts, triangles: 1001 }, record, 'low')).toEqual([expect.stringContaining('triangles')]);
    expect(findFileProblems({ ...facts, kilobytes: 100.1 }, record, 'low')).toEqual([expect.stringContaining('101 kB')]);
    const large = [{ name: 'colour', type: 'image/ktx2', size: [512, 512] as const }];
    expect(findFileProblems({ ...facts, textures: large }, record, 'low')).toEqual([expect.stringContaining('512 × 512')]);
  });

  test('needs compressed textures', () => {
    const png = [{ name: 'colour', type: 'image/png', size: [256, 256] as const }];
    expect(findFileProblems({ ...facts, textures: png }, record, 'low')).toEqual([expect.stringContaining('KTX2')]);
  });

  test('must match its collision shape', () => {
    expect(findFileProblems({ ...facts, max: [0.5, 0.8, 0.5] }, record, 'low')).toEqual([expect.stringContaining('along y')]);
    expect(findFileProblems({ ...facts, min: [-0.3, -0.5, -0.5] }, record, 'low')).toEqual([expect.stringContaining('along x')]);
  });
});

describe('the whole set', () => {
  let root: string;
  const record = () => join(root, 'models/pumpkin/model.json');

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'noshwick-check-'));
    for (const folder of ['models', 'built']) cpSync(join(PACKAGE, folder, 'pumpkin'), join(root, folder, 'pumpkin'), { recursive: true });
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  test('passes when everything is there', async () => {
    expect(await checkModels(root)).toEqual([]);
  });

  test('fails when a finished model has no record', async () => {
    rmSync(join(root, 'models/pumpkin'), { recursive: true });
    expect(await checkModels(root)).toEqual([expect.stringMatching(/^pumpkin: model.json: is missing/)]);
  });

  test('fails when a level of detail or the source is missing', async () => {
    rmSync(join(root, 'built/pumpkin/medium.glb'));
    rmSync(join(root, 'models/pumpkin/model.py'));
    expect(await checkModels(root)).toEqual(['pumpkin: model.py: is missing', expect.stringContaining('medium.glb: is missing')]);
  });

  test('fails when a finished part of the Avatar has no record', async () => {
    cpSync(join(PACKAGE, 'avatar/built/wizard'), join(root, 'avatar/built/wizard'), { recursive: true });
    expect(await checkModels(root)).toEqual([expect.stringMatching(/^Avatar: wizard: model.json: is missing/)]);
  });

  test('fails when an object in the small category is too long for it', async () => {
    const json = JSON.parse(readFileSync(record(), 'utf8'));
    writeFileSync(record(), JSON.stringify({ ...json, collision: { shape: 'sphere', size: [1.3, 1.3, 1.3] } }));
    expect(await checkModels(root)).toEqual([expect.stringContaining('longest side')]);
  });
});
