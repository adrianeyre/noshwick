import { expect, test } from 'vitest';
import { checkModels, listModels } from '../src/check.ts';

test('every model has its record, its finished files and stays within its limits', async () => {
  expect(listModels()).not.toEqual([]);
  expect(await checkModels()).toEqual([]);
}, 60_000);
