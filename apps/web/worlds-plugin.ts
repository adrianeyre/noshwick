import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readAssets } from '@noshwick/levels/assets';
import { packWorlds } from '@noshwick/levels/pack';
import { indexLevels, nameLevel } from '@noshwick/levels/worlds';
import type { Plugin } from 'vite';

const NAME = 'virtual:worlds';
const LEVELS = fileURLToPath(new URL('../../packages/levels/', import.meta.url));
/** Where `pnpm dev` serves the packs, which it makes again each time so that an edited Level is never an old one. */
const SERVED = /^\/levels\/([\w-]+)\.levels$/;

/**
 * Packs each World's Levels into one file, and tells the app what each Level draws and how large every file is. It can
 * then download a Level and show how far it has got, without reading it first. The Album lists what is in each World in
 * the same way.
 */
export default function worlds(): Plugin {
  let isBuild = false;
  return {
    name: 'noshwick-worlds',
    configResolved: ({ command }) => {
      isBuild = command === 'build';
    },
    configureServer({ middlewares, watcher, moduleGraph, ws }) {
      middlewares.use((request, response, next) => {
        const world = SERVED.exec(new URL(request.url ?? '/', 'http://localhost').pathname)?.[1];
        const pack = world === undefined ? undefined : packWorlds(readAssets().levels).get(world);
        if (!pack) next();
        else response.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' }).end(pack);
      });
      const folders = ['worlds', 'examples'].map((folder) => join(LEVELS, folder));
      watcher.add(folders);
      watcher.on('all', (_, file) => {
        const module = moduleGraph.getModuleById(`\0${NAME}`);
        if (!module || !file.endsWith('.json') || !folders.some((folder) => file.startsWith(folder))) return;
        moduleGraph.invalidateModule(module);
        ws.send({ type: 'full-reload' });
      });
    },
    resolveId: (id) => (id === NAME ? `\0${NAME}` : undefined),
    load(id) {
      if (id !== `\0${NAME}`) return undefined;
      const { bytes, levels } = readAssets();
      const packs = [...packWorlds(levels)].map(([world, source]) => {
        const url = isBuild ? `import.meta.ROLLUP_FILE_URL_${this.emitFile({ type: 'asset', name: `${world}.levels`, source })}` : JSON.stringify(`/levels/${world}.levels`);
        return `${JSON.stringify(world)}: { url: ${url}, bytes: ${source.length} }`;
      });
      const paths = [...levels.keys()];
      const inWorlds = Map.groupBy(paths.filter((path) => path.includes('/worlds/')), (path) => path.split('/').at(-2)!);
      const swallowable = Object.fromEntries([...inWorlds].map(([world, own]) => [world, [...new Set(own.flatMap((path) => Object.keys(levels.get(path)!.objects)))].toSorted()]));
      const models = Object.fromEntries([...bytes].filter(([path]) => path.endsWith('.glb')));
      return [
        `export const packs = { ${packs.join(', ')} };`,
        `export const paths = ${JSON.stringify(paths)};`,
        `export const index = ${JSON.stringify(indexLevels(new Map([...levels].map(([path, level]) => [nameLevel(path), level]))))};`,
        `export const bytes = ${JSON.stringify(models)};`,
        `export const swallowable = ${JSON.stringify(swallowable)};`,
      ].join('\n');
    },
  };
}
