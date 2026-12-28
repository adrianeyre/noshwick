import { type LevelIndex, listModelFiles, modelFolder, readIndex } from '@noshwick/levels/worlds';
import { DETAILS, type Detail } from '@noshwick/models';

/** What one version of the site holds. offline-plugin.ts writes it into the service worker. */
export interface Site {
  /** Changes whenever any file does. */
  readonly version: string;
  /** Every file that isn't part of a World or the Avatar, by its address. A file whose address doesn't change with its contents has a checksum. */
  readonly app: Readonly<Record<string, string | null>>;
  /** The addresses of every pack of Levels, model and part of the Avatar. */
  readonly assets: readonly string[];
  /** What each Level draws. */
  readonly drawn: LevelIndex;
}

/** A file's address without the part that changes with its contents, such as "/assets/cow-low.glb". */
export function withoutHash(url: string): string {
  return url.replace(/-[\w-]{8}(?=\.\w+$)/, '');
}

function listLevel({ drawn }: Site, level: string, quality: Detail, byName: ReadonlyMap<string, string>): string[] {
  const models = listModelFiles(readIndex(drawn, level), quality).map(({ kind, detail }) => `/assets/${modelFolder(kind)}-${detail}.glb`);
  return [`/assets/${level.split('/')[0]}.levels`, ...models].flatMap((name) => byName.get(name) ?? []);
}

const nameAll = ({ assets }: Site) => new Map(assets.map((url) => [withoutHash(url), url]));

/**
 * What a new version must download so that everything on the device still works without the network: the new version of each
 * file that is there, and whatever has been added to a Level that was complete.
 */
export function listReplacements(before: Site, after: Site, held: ReadonlySet<string>): readonly string[] {
  const [old, current] = [nameAll(before), nameAll(after)];
  const wanted = new Set<string>();
  for (const [name, url] of old) {
    const next = held.has(url) ? current.get(name) : undefined;
    if (next) wanted.add(next);
  }
  for (const level of Object.keys(before.drawn.levels)) {
    if (!(level in after.drawn.levels)) continue;
    const quality = DETAILS.find((each) => {
      const files = listLevel(before, level, each, old);
      return files.length > 0 && files.every((url) => held.has(url));
    });
    if (quality) for (const url of listLevel(after, level, quality, current)) wanted.add(url);
  }
  return [...wanted].filter((url) => !held.has(url));
}
