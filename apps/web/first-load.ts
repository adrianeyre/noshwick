import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

/** What the host compresses. The others are compressed already. */
const COMPRESSED = /\.(html|js|css|json|svg|wasm|webmanifest)$/;
/** How many of the largest files the report shows. */
const LARGEST = 10;

/** Bytes. A smaller change is only the new address of another file inside this one. */
const WORTH_SHOWING = 50;

/** What only the host, search engines, links in messages, the home screen or an installer asks for. */
const FOR_OTHERS = /^\/(robots\.txt|sitemap\.xml|social-card\.jpg|screenshots\/.*|apple-touch-icon-.*)$/;

/** Whether a file of the built site comes with the game, and not with a World or the Avatar. */
export function isFirstLoad(url: string): boolean {
  return !/^\/assets\/.*\.(glb|levels)$/.test(url) && !FOR_OTHERS.test(url);
}

/** Bytes that each file takes on the network, by its name without the part that changes with its contents. */
export type FirstLoad = ReadonlyMap<string, number>;

/** Measures everything that a first visit downloads besides Worlds and the Avatar, which is what the service worker keeps. */
export function measureFirstLoad(folder: string): FirstLoad {
  const sizes = new Map<string, number>();
  for (const file of readdirSync(folder, { encoding: 'utf8', recursive: true, withFileTypes: true })) {
    const path = join(file.parentPath, file.name);
    const url = path.slice(join(folder).length).replaceAll('\\', '/');
    if (!file.isFile() || !isFirstLoad(url)) continue;
    const contents = readFileSync(path);
    const name = url.replace(/^\/(assets\/)?/, '').replace(/-[\w-]{8}(?=\.\w+$)/, '');
    // Some share a name.
    sizes.set(name, (sizes.get(name) ?? 0) + (COMPRESSED.test(name) ? gzipSync(contents).length : contents.length));
  }
  return sizes;
}

export const totalOf = (sizes: FirstLoad) => [...sizes.values()].reduce((sum, size) => sum + size, 0);

const megabytes = (bytes: number) => `${(bytes / 1e6).toFixed(2)} MB`;
const kilobytes = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;

/** What to say if the first load is too large. */
export function findProblem(sizes: FirstLoad, limit: number): string | undefined {
  const total = totalOf(sizes);
  return total > limit * 1e6 ? `The first load is ${megabytes(total)} compressed, and the limit is ${limit} MB` : undefined;
}

function describeChange(now: number | undefined, before: number | undefined): string {
  if (now === undefined) return 'removed';
  if (before === undefined) return 'new';
  const change = now - before;
  return Math.abs(change) < WORTH_SHOWING ? 'no change' : `${change > 0 ? '+' : '−'}${kilobytes(Math.abs(change))}`;
}

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;

/** A Markdown report of the first load, its largest files and how it has changed. Without an earlier build it shows only sizes. */
export function reportFirstLoad(now: FirstLoad, before: FirstLoad | undefined, limit: number): string {
  const compare = (name: string) => (before ? [describeChange(now.get(name), before.get(name))] : []);
  const line = (name: string) => row([`\`${name}\``, now.has(name) ? kilobytes(now.get(name)!) : '-', ...compare(name)]);
  const headings = (...names: string[]) => [row([...names, ...(before ? ['Change'] : [])]), row([...names, ...(before ? [''] : [])].map(() => '---'))];
  const largest = [...now].toSorted(([, a], [, b]) => b - a).slice(0, LARGEST);
  const sizeOfChange = (name: string) => Math.abs((now.get(name) ?? 0) - (before?.get(name) ?? 0));
  const changed = before ? [...new Set([...now.keys(), ...before.keys()])].filter((name) => sizeOfChange(name) >= WORTH_SHOWING) : [];
  return [
    '## First load',
    '',
    `${megabytes(totalOf(now))} of ${limit} MB, compressed${before ? ` (${describeChange(totalOf(now), totalOf(before))})` : ''}. It leaves out Worlds and the Avatar, which download when they are needed.`,
    '',
    '### Largest files',
    '',
    ...headings('File', 'Size'),
    ...largest.map(([name]) => line(name)),
    '',
    '### What changed',
    '',
    ...(!before
      ? ['There is no earlier build to compare with.']
      : changed.length === 0
        ? ['Nothing.']
        : [...headings('File', 'Size'), ...changed.toSorted((a, b) => sizeOfChange(b) - sizeOfChange(a)).map(line)]),
    '',
  ].join('\n');
}
