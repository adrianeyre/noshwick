import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BUILT = fileURLToPath(new URL('../dist', import.meta.url));
const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json',
};
const sha = (contents: Buffer | string) => createHash('sha256').update(contents).digest('hex');

export interface Site {
  readonly url: string;
  /** The addresses of a model and a pack of Levels before and after the new version. */
  readonly changed: { readonly before: readonly string[]; readonly after: readonly string[] };
  /** Replaces the site with its next version, as a deployment does. Files that only the old one had are gone. */
  deploy(): void;
  close(): Promise<void>;
}

/** Serves the built app, and then a version of it with other code, another commit, another chicken and other Levels in the Farmyard. */
export async function serveSite(): Promise<Site> {
  const page = readFileSync(join(BUILT, 'index.html'), 'utf8');
  const worker = readFileSync(join(BUILT, 'sw.js'), 'utf8');
  const code = /index-[\w-]{8}\.js/.exec(page)![0];
  const chicken = /(?<=\/)chicken-low-[\w-]{8}\.glb/.exec(worker)![0];
  const pack = /farmyard-[\w-]{8}\.levels/.exec(worker)![0];
  // It is part of the version that the page shows.
  const commit = /(?<=\d \()[0-9a-f]{7}(?=\))/.exec(readFileSync(join(BUILT, 'assets', code), 'utf8'))![0];
  // Vite names code after its contents, so when one file changes, so does the name of every file that mentions it.
  const next = new Map(readdirSync(join(BUILT, 'assets')).filter((name) => name.endsWith('.js') || name === chicken || name === pack).map((name) => [name, name.replace(/[\w-]{8}(?=\.\w+$)/, (hash) => [...hash].toReversed().join(''))]));
  const renamed = new Map([...next].map(([before, after]) => [after, before]));
  const update = (text: string) => [...next].reduce((all, [before, after]) => all.replaceAll(before, after), text).replaceAll(commit, 'fffffff');
  let isNext = false;

  const read = (path: string): Buffer | undefined => {
    const name = path.split('/').at(-1)!;
    if (isNext && next.has(name)) return undefined;
    const file = join(BUILT, path.replace(name, (isNext && renamed.get(name)) || name));
    if (!file.startsWith(BUILT) || !existsSync(file)) return undefined;
    const contents = readFileSync(file);
    if (!isNext || !/\.(html|js)$/.test(path)) return contents;
    const updated = update(contents.toString());
    return Buffer.from(path === '/sw.js' ? updated.replace(sha(page), sha(update(page))).replace(/(version:\s*["'`])[0-9a-f]{16}/, `$1${'f'.repeat(16)}`) : updated);
  };

  const server = createServer(({ url = '/' }, response) => {
    const { pathname } = new URL(url, 'http://localhost');
    const path = pathname === '/' ? '/index.html' : pathname;
    const contents = read(path);
    if (!contents) response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    else response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }).end(contents);
  });
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}`,
    changed: { before: [chicken, pack].map((name) => `/assets/${name}`), after: [chicken, pack].map((name) => `/assets/${next.get(name)!}`) },
    deploy: () => {
      isNext = true;
    },
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}
