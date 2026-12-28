// The two files that a release changes. Uses only Node's own modules, because publish.ts runs beside a token that can write.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Its version is the one that the site's footer shows. */
export const MANIFEST = 'apps/web/package.json';
export const CHANGELOG = 'CHANGELOG.md';

export const readVersion = (manifest: string): string => (JSON.parse(manifest) as { version: string }).version;

/** A manifest with another version, and everything else as it was. */
export function withVersion(manifest: string, version: string): string {
  const updated = manifest.replace(`"version": ${JSON.stringify(readVersion(manifest))}`, `"version": ${JSON.stringify(version)}`);
  if (readVersion(updated) !== version) throw new Error(`The version in ${MANIFEST} could not be set`);
  return updated;
}

/** A changelog with the notes of a new release above those of the earlier ones. */
export function withNotes(changelog: string, notes: string): string {
  const title = /^# .*\n+/.exec(changelog)?.[0] ?? '';
  return `${title}${notes.trim()}\n\n${changelog.slice(title.length).trim()}\n`;
}

/** Writes a release into the files of a clone. The earlier changelog is given, because the clone's may be older. */
export function writeRelease(root: string, changelog: string, { version, notes }: { readonly version: string; readonly notes: string }): void {
  const manifest = join(root, MANIFEST);
  writeFileSync(manifest, withVersion(readFileSync(manifest, 'utf8'), version));
  writeFileSync(join(root, CHANGELOG), notes ? withNotes(changelog, notes) : changelog);
}
