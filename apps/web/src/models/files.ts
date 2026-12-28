import type { Detail } from '@noshwick/models';

// Vite copies every finished model into the site as a separate file, which is downloaded only when it is needed. The
// address of each contains a hash of its contents, so a changed file never has the address of the one it replaces.
const MODELS = import.meta.glob<string>('../../../../packages/models/built/*/*.glb', { eager: true, query: '?url', import: 'default' });
const AVATAR = import.meta.glob<string>('../../../../packages/models/avatar/built/*/*.glb', { eager: true, query: '?url', import: 'default' });

/** A file that the site holds. */
export interface SiteFile {
  readonly url: string;
  /** Where it is in the repository. */
  readonly path: string;
}

function find(files: Readonly<Record<string, string>>, path: string): SiteFile | undefined {
  const url = files[`../../../../${path}`];
  return url === undefined ? undefined : { url, path };
}

/** The file of a kind's model. A folder is named after its kind, with hyphens for spaces. */
export function findModelFile(kind: string, detail: Detail): SiteFile | undefined {
  return find(MODELS, `packages/models/built/${kind.replaceAll(' ', '-')}/${detail}.glb`);
}

/** The file of a part of the Avatar, such as "body" or "wizard". */
export function findAvatarFile(part: string, detail: Detail): SiteFile | undefined {
  return find(AVATAR, `packages/models/avatar/built/${part}/${detail}.glb`);
}

/** The name of every part of the Avatar. */
export const AVATAR_PARTS: readonly string[] = [...new Set(Object.keys(AVATAR).map((path) => path.split('/').at(-2)!))];

export const MODEL_URLS: readonly string[] = [...Object.values(MODELS), ...Object.values(AVATAR)];
