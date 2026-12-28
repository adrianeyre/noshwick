import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { NodeIO } from '@gltf-transform/core';
import { checkAvatar, compressPart, inspectPart, listParts, readPartRecord } from '../src/avatar-parts.ts';
import { PACKAGE } from '../src/check.ts';
import { DETAILS } from '../src/details.ts';
import { createIO } from '../src/inspect.ts';

const USAGE = `Usage: pnpm avatar:build [<part>...]

Builds the named parts of the Avatar, or all of them, from packages/models/avatar/parts into packages/models/avatar/built.
Needs Blender 5.3. If it isn't on your PATH, set BLENDER to its location.`;

/** Returns whether the part was built. */
async function buildPart(io: NodeIO, name: string): Promise<boolean> {
  console.log(name);
  const parsed = readPartRecord(name, PACKAGE);
  if ('problems' in parsed) {
    for (const problem of parsed.problems) console.error(`  ${problem}`);
    return false;
  }
  const work = mkdtempSync(join(tmpdir(), 'noshwick-avatar-'));
  try {
    const job = { source: join(PACKAGE, 'avatar/parts', name, 'part.py'), output: work };
    const args = ['--background', '--factory-startup', '--python-exit-code', '1', '--python', join(PACKAGE, 'avatar/blender/build.py'), '--', JSON.stringify(job)];
    const run = spawnSync(process.env['BLENDER'] ?? 'blender', args, { encoding: 'utf8', maxBuffer: 1e9 });
    if (run.error) throw new Error(`Blender could not start. ${USAGE}`, { cause: run.error });
    if (run.status !== 0) {
      console.error(`${run.stdout}\n${run.stderr}`);
      return false;
    }
    // Written only once every level has worked, so a failed build never leaves a mixture.
    const files = [];
    for (const detail of DETAILS) {
      // oxlint-disable-next-line no-await-in-loop -- the encoder needs a lot of memory
      files.push({ detail, file: await compressPart(io, work, detail) });
    }
    const folder = join(PACKAGE, 'avatar/built', name);
    mkdirSync(folder, { recursive: true });
    for (const { detail, file } of files) {
      writeFileSync(join(folder, `${detail}.glb`), file);
      // oxlint-disable-next-line no-await-in-loop
      const facts = await inspectPart(io, file, parsed.record.kind);
      const triangles = Object.entries(facts.meshes).map(([mesh, count]) => `${mesh} ${count}`);
      console.log(`  ${detail}: ${Math.round(facts.kilobytes)} kB, triangles: ${triangles.join(', ')}`);
    }
    return true;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const names = process.argv.slice(2);
const known = listParts(PACKAGE);
const unknown = names.filter((name) => !known.includes(name));
if (unknown.length > 0) {
  console.error(`${names.includes('--help') ? '' : `There is no part called ${unknown.join(' or ')}.\n\n`}${USAGE}`);
  process.exitCode = 1;
} else {
  const io = await createIO();
  for (const name of names.length > 0 ? names : known) {
    // oxlint-disable-next-line no-await-in-loop -- Blender already uses the whole computer
    if (!(await buildPart(io, name))) process.exitCode = 1;
  }
  const problems = await checkAvatar(io, PACKAGE);
  for (const problem of problems) console.error(problem);
  if (problems.length > 0) process.exitCode = 1;
}
