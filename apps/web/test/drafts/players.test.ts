import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, type Rolldown } from 'vite';
import { expect, test } from 'vitest';

const DRAFTS = fileURLToPath(new URL('../../src/drafts/', import.meta.url));

/** Every file that would be downloaded with the code in src/drafts, whether at once or later. */
async function bundleDrafts(): Promise<readonly string[]> {
  const input = readdirSync(DRAFTS).map((file) => `${DRAFTS}${file}`);
  const result = await build({
    configFile: false,
    logLevel: 'error',
    build: { write: false, minify: false, rolldownOptions: { input, preserveEntrySignatures: 'strict' } },
  });
  return (result as Rolldown.RolldownOutput).output.flatMap((file) => (file.type === 'chunk' ? file.moduleIds : [])).map((id) => id.replaceAll('\\', '/'));
}

test('what the Level maker shares with the Level editor brings no Level file and nothing of the editor', { timeout: 60_000 }, async () => {
  const files = await bundleDrafts();

  expect(files.some((file) => file.endsWith('/src/drafts/draft.ts'))).toBe(true);
  expect(files.filter((file) => /\/src\/editor\/|\/packages\/levels\/(worlds|examples)\//.test(file))).toEqual([]);
});
