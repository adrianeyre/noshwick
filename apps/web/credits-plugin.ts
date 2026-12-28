import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type ModelCredit, readModelCredits } from '@noshwick/models/credits';
import type { Plugin } from 'vite';
import kept from './credits.json' with { type: 'json' };

const NAME = 'virtual:credits';
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SOUNDS = fileURLToPath(new URL('../../docs/sounds.md', import.meta.url));

export interface LibraryCredit {
  readonly name: string;
  /** Not known for one that comes inside another. */
  readonly version: string | null;
  /** The library that it comes inside. */
  readonly inside: string | null;
  readonly source: string;
  readonly licence: string;
  /** Where the words of its licence are in the list of texts, because many share the same ones. */
  readonly text: number;
}

export interface SoundCredit {
  readonly name: string;
  /** Null if it was made for the game. */
  readonly source: string | null;
}

export interface TypefaceCredit {
  readonly name: string;
  readonly source: string;
  readonly author: string;
  readonly licence: string;
  /** Where the words of its licence are in the list of texts. */
  readonly text: number;
}

export interface Credits {
  readonly models: readonly ModelCredit[];
  readonly sounds: readonly SoundCredit[];
  readonly typefaces: readonly TypefaceCredit[];
  readonly libraries: readonly LibraryCredit[];
  readonly texts: readonly string[];
}

/** Reads the table of sounds, in which each was either made for the game or links to the CC0 work that it is. */
export function readSounds(markdown: string): SoundCredit[] {
  return [...markdown.matchAll(/^\| `([^`]+)` \|.*\| ([^|]+) \|$/gm)].map(([, name, origin]) => {
    if (origin === 'Made for Noshwick') return { name: name!, source: null };
    const source = /https:\/\/[^\s)]+/.exec(origin!)?.[0];
    if (!source) throw new Error(`docs/sounds.md: ${name}: must be made for Noshwick, or link to where it came from`);
    return { name: name!, source };
  });
}

interface Manifest {
  readonly name: string;
  readonly version: string;
  readonly license?: string;
  readonly homepage?: string;
  readonly repository?: string | { readonly url: string };
  readonly dependencies?: Readonly<Record<string, string>>;
}

/** The page of a library's source code, whichever way its manifest gives it. */
export function toSource({ name, repository, homepage }: Pick<Manifest, 'name' | 'repository' | 'homepage'>): string {
  const given = (typeof repository === 'string' ? repository : repository?.url) ?? homepage;
  const page = given?.replace(/^git\+/, '').replace(/^(git|ssh|http):\/\/(git@)?/, 'https://').replace(/\.git$/, '').replace(/^([\w-]+\/[\w.-]+)$/, 'https://github.com/$1');
  if (!page?.startsWith('https://')) throw new Error(`${name} doesn't say where its source is`);
  return page;
}

/** Finds an installed package as Node does, from the folder of the one that needs it. */
function findPackage(name: string, from: string): string {
  for (let folder = from; ; folder = dirname(folder)) {
    const path = join(folder, 'node_modules', name);
    if (existsSync(join(path, 'package.json'))) return realpathSync(path);
    if (folder === dirname(folder)) throw new Error(`${name} is not installed. Run pnpm install`);
  }
}

/** Types are gone once the game is built. */
const isOnlyTypes = (name: string) => name.startsWith('@types/') || name === 'csstype';
const isOurs = (name: string) => name.startsWith('@noshwick/');

/** Every typeface, every library that the game needs while it runs, and every one that those need. */
function readLicensed(): { readonly libraries: readonly LibraryCredit[]; readonly typefaces: readonly TypefaceCredit[]; readonly texts: readonly string[] } {
  const texts: string[] = [];
  const addText = (contents: string) => {
    const words = contents.trim();
    if (!texts.includes(words)) texts.push(words);
    return texts.indexOf(words);
  };
  const readKept = (file: string) => readFileSync(join(HERE, 'licences', file), 'utf8');
  const found = new Map<string, LibraryCredit>();
  const visited = new Set<string>();
  const visit = (folder: string) => {
    if (visited.has(folder)) return;
    visited.add(folder);
    const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as Manifest;
    const { name, version, license, dependencies = {} } = manifest;
    if (!isOurs(name)) {
      const file = readdirSync(folder).find((each) => /^licen[cs]e/i.test(each));
      const missing = (kept.missingLicences as Readonly<Record<string, string>>)[name];
      if (!license || !(file || missing)) throw new Error(`${name} has no licence. Add its text to licences/ and credits.json`);
      found.set(`${name}@${version}`, { name, version, inside: null, source: toSource(manifest), licence: license, text: addText(file ? readFileSync(join(folder, file), 'utf8') : readKept(missing!)) });
    }
    for (const each of Object.keys(dependencies)) if (!isOnlyTypes(each)) visit(findPackage(each, folder));
  };
  visit(HERE.replace(/\/$/, ''));
  const inside = kept.insideLibraries.map(({ name, inside: outer, source, licence, text }) => ({ name, version: null, inside: outer, source, licence, text: addText(readKept(text)) }));
  // Code that was copied into this repo, so no manifest names it.
  const copied = kept.copiedCode.map(({ name, source, licence, text }) => ({ name, version: null, inside: null, source, licence, text: addText(readKept(text)) }));
  const typefaces = kept.typefaces.map((typeface) => ({ ...typeface, text: addText(readKept(typeface.text)) }));
  return { typefaces, libraries: [...found.values(), ...inside, ...copied].toSorted((a, b) => a.name.localeCompare(b.name, 'en')), texts };
}

export function readCredits(): Credits {
  return { models: readModelCredits(), sounds: readSounds(readFileSync(SOUNDS, 'utf8')), ...readLicensed() };
}

/** Lists what is in the built game without being in the credits, from the paths of the files that it was made from. */
export function findUncredited(paths: Iterable<string>, { libraries }: Pick<Credits, 'libraries'>): string[] {
  const credited = new Set(libraries.map(({ name }) => name));
  const missing = new Set<string>();
  for (const path of paths) {
    const [, name, file = ''] = /.*\/node_modules\/((?:@[^/]+\/)?[^/]+)\/([^?]*)/.exec(path.replaceAll('\\', '/')) ?? [];
    if (!name) continue;
    if (!credited.has(name)) missing.add(name);
    if (name === 'three' && file.startsWith('examples/jsm/libs/') && !kept.insideLibraries.some((each) => each.inside === name && file.startsWith(each.file))) missing.add(`${name}/${file}`);
  }
  return [...missing];
}

/** Gives the app the recorded source and licence of everything in it, and stops a build that has something without them. */
export default function credits(): Plugin {
  return {
    name: 'noshwick-credits',
    resolveId: (id) => (id === NAME ? `\0${NAME}` : undefined),
    load: (id) => (id === `\0${NAME}` ? `export default JSON.parse(${JSON.stringify(JSON.stringify(readCredits()))});` : undefined),
    generateBundle(_, bundle) {
      const files = Object.values(bundle);
      const paths = files.flatMap((file) => (file.type === 'chunk' ? file.moduleIds.filter((id) => (file.modules[id]?.renderedLength ?? 0) > 0) : file.originalFileNames));
      const missing = findUncredited(paths, readCredits());
      if (missing.length > 0) this.error(`These have no credits. Add them to credits.json: ${missing.join(', ')}`);
      const typefaces = files.filter(({ fileName }) => /\.(woff2?|ttf|otf)$/.test(fileName));
      if (typefaces.length > kept.typefaces.length) this.error(`Every typeface needs a record in credits.json: ${typefaces.map(({ fileName }) => fileName).join(', ')}`);
    },
  };
}
