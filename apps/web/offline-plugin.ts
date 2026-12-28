import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readAssets } from '@noshwick/levels/assets';
import { indexLevels, nameLevel } from '@noshwick/levels/worlds';
import { build, type Plugin } from 'vite';
import { isFirstLoad } from './first-load.ts';
import type { Site } from './service-worker/site.ts';

const WORKER = fileURLToPath(new URL('./service-worker/worker.ts', import.meta.url));
/** Browsers look for a new version at this address, so it must never change. */
const FILE = 'sw.js';

const hash = (contents: string | Buffer) => createHash('sha256').update(contents).digest('hex');

/** Lists what a built site holds. */
export function describeSite(folder: string): Site {
  const files = readdirSync(folder, { encoding: 'utf8', recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map(({ parentPath, name }) => join(parentPath, name).slice(folder.length).replaceAll('\\', '/'))
    .filter((url) => url !== `/${FILE}`)
    .toSorted();
  const app = Object.fromEntries(files.filter(isFirstLoad).map((url) => [url, url.startsWith('/assets/') ? null : hash(readFileSync(folder + url))]));
  const assets = files.filter((url) => /^\/assets\/.*\.(glb|levels)$/.test(url));
  const levels = [...readAssets().levels].filter(([path]) => path.includes('/worlds/'));
  const drawn = indexLevels(new Map(levels.map(([path, level]) => [nameLevel(path), level])));
  const contents = { app, assets, drawn };
  return { version: hash(JSON.stringify(contents)).slice(0, 16), ...contents };
}

/** Builds the service worker once everything else is there, because it holds the list of it. */
export default function offline(): Plugin {
  let folder = '';
  return {
    name: 'noshwick-offline',
    // The Level editor is never part of the site.
    apply: ({ build: { outDir } = {} }, { command }) => command === 'build' && outDir !== 'dist-editor',
    configResolved: ({ build: { outDir }, root }) => {
      folder = join(root, outDir);
    },
    writeBundle: {
      order: 'post',
      sequential: true,
      async handler() {
        const result = await build({
          configFile: false,
          logLevel: 'warn',
          publicDir: false,
          define: { NOSHWICK_SITE: JSON.stringify(describeSite(folder)) },
          // Not every browser takes a service worker that is a module.
          build: { write: false, rolldownOptions: { input: WORKER, output: { format: 'iife' } } },
        });
        const [output] = Array.isArray(result) ? result : [result];
        if (!output || !('output' in output)) throw new Error('The service worker was not built');
        writeFileSync(join(folder, FILE), output.output[0].code);
      },
    },
  };
}
