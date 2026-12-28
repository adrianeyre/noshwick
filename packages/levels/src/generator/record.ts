import { createHash } from 'node:crypto';

/** Where a generated Level came from, and what its file held when the generator wrote it. */
export interface Origin {
  readonly pattern: string;
  readonly seed: number;
  readonly hash: string;
}

/** Every generated Level by its path within `worlds/`, such as "city/3". It is kept in `generated.json`. */
export type Origins = Readonly<{ [level: string]: Origin }>;

export function hashOf(text: string): string {
  // Git may check files out with other line ends, which is nobody's change.
  return createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex').slice(0, 16);
}

/** What the generator may do with the file of a Level. Only what it wrote itself, and nobody has touched since, is its to replace. */
export function stateOf(text: string | null, origin: Origin | undefined): 'missing' | 'generated' | 'edited' | 'designed' {
  if (text === null) return 'missing';
  if (!origin) return 'designed';
  return origin.hash === hashOf(text) ? 'generated' : 'edited';
}

/** Writes the record with the Levels in the order of their names and then their numbers, so that a change to one Level changes one line. */
export function formatRecord(record: Origins): string {
  const inOrder = Object.entries(record).toSorted(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }));
  return `{\n${inOrder.map(([level, origin]) => `  ${JSON.stringify(level)}: ${JSON.stringify(origin).replaceAll('":', '": ').replaceAll(',"', ', "')}`).join(',\n')}\n}\n`;
}
