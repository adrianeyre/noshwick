import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { NodeIO } from '@gltf-transform/core';
import limits from '../limits.json' with { type: 'json' };
import { findFileProblems, listModels, PACKAGE, readRecord } from '../src/check.ts';
import { compressModel } from '../src/compress.ts';
import { DETAILS } from '../src/details.ts';
import { createIO, inspectModel } from '../src/inspect.ts';

const USAGE = `Usage: pnpm models:build [<name>...]

Builds the named models, or all of them, from packages/models/models into packages/models/built.
Needs Blender 5.3. If it isn't on your PATH, set BLENDER to its location.`;

/** Returns whether the model was built and is within its limits. */
async function buildModel(io: NodeIO, name: string): Promise<boolean> {
  console.log(name);
  const parsed = readRecord(name);
  if ('problems' in parsed) {
    for (const problem of parsed.problems) console.error(`  ${problem}`);
    return false;
  }
  const { record } = parsed;
  const work = mkdtempSync(join(tmpdir(), 'noshwick-model-'));
  try {
    const job = {
      source: join(PACKAGE, 'models', name, record.build),
      output: work,
      height: record.collision.size[1],
      limits: limits[record.category],
    };
    const blender = process.env['BLENDER'] ?? 'blender';
    const script = join(PACKAGE, 'blender/build.py');
    const args = ['--background', '--factory-startup', '--python-exit-code', '1', '--python', script, '--', JSON.stringify(job)];
    const run = spawnSync(blender, args, { encoding: 'utf8', maxBuffer: 1e9 });
    if (run.error) throw new Error(`Blender could not start. ${USAGE}`, { cause: run.error });
    if (run.status !== 0) {
      console.error(`${run.stdout}\n${run.stderr}`);
      return false;
    }

    // Written only once every level has worked, so a failed build never leaves a mixture.
    const files = [];
    for (const detail of DETAILS) {
      // oxlint-disable-next-line no-await-in-loop -- the encoder needs a lot of memory
      files.push({ detail, file: await compressModel(io, work, detail) });
    }
    const folder = join(PACKAGE, 'built', name);
    mkdirSync(folder, { recursive: true });
    let passed = true;
    for (const { detail, file } of files) {
      writeFileSync(join(folder, `${detail}.glb`), file);
      // oxlint-disable-next-line no-await-in-loop
      const facts = await inspectModel(io, file);
      console.log(`  ${detail}: ${facts.triangles} triangles, ${Math.round(facts.kilobytes)} kB`);
      for (const problem of findFileProblems(facts, record, detail)) {
        console.error(`    ${problem}`);
        passed = false;
      }
    }
    return passed;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const names = process.argv.slice(2);
const known = listModels();
const unknown = names.filter((name) => !known.includes(name));
if (unknown.length > 0) {
  console.error(`${names.includes('--help') ? '' : `There is no model called ${unknown.join(' or ')}.\n\n`}${USAGE}`);
  process.exitCode = 1;
} else {
  const io = await createIO();
  for (const name of names.length > 0 ? names : known) {
    // oxlint-disable-next-line no-await-in-loop -- Blender already uses the whole computer
    if (!(await buildModel(io, name))) process.exitCode = 1;
  }
}
