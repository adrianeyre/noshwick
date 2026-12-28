import { expect, test } from 'vitest';
import manifest from '../package.json' with { type: 'json' };

/**
 * Packages the simulation may depend on. Before adding one, check that neither it
 * nor anything it depends on needs React, three.js or a browser (ADR-0001).
 */
const ALLOWED: readonly string[] = ['@dimforge/rapier3d-compat', 'zod'];

test('the simulation has only approved dependencies', () => {
  const fields: Record<string, unknown> = manifest;
  const dependencies = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'].flatMap((field) =>
    Object.keys(fields[field] ?? {}),
  );

  expect(dependencies.filter((name) => !ALLOWED.includes(name))).toEqual([]);
});
