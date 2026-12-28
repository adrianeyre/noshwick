/** A piece of a line: plain words, a link, or words that stand out. */
export interface Piece {
  readonly words: string;
  readonly href?: string;
  readonly style?: 'strong' | 'code';
}

export type Line = readonly Piece[];

export interface Release {
  /** Such as "0.2.0 (2026-12-26)". */
  readonly title: Line;
  readonly groups: readonly { readonly title: string; readonly changes: readonly Line[] }[];
}

const PIECES = /\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;

/** Reads the Markdown within a line that semantic-release writes. Anything else stays as it is, and is never HTML. */
export function readLine(line: string): Line {
  const pieces: Piece[] = [];
  let end = 0;
  for (const match of line.matchAll(PIECES)) {
    const [all, link, href, strong, code] = match;
    if (match.index > end) pieces.push({ words: line.slice(end, match.index) });
    if (link !== undefined) pieces.push({ words: link, href: href! });
    else if (strong !== undefined) pieces.push({ words: strong, style: 'strong' });
    else pieces.push({ words: code!, style: 'code' });
    end = match.index + all.length;
  }
  if (end < line.length) pieces.push({ words: line.slice(end) });
  return pieces;
}

/**
 * Reads CHANGELOG.md, with the newest release first. A change can go on over several lines, and can have a list of its own,
 * whose items become changes too. A line that belongs to no release or group is left out.
 */
export function readChangelog(markdown: string): readonly Release[] {
  const releases: { title: string; groups: { title: string; changes: string[] }[] }[] = [];
  for (const line of markdown.split('\n')) {
    const [, marks, words] = /^(?:(#{1,3}|\s*[*-]) +)?(.+?)\s*$/.exec(line) ?? [];
    if (!words?.trim()) continue;
    const release = releases.at(-1);
    const changes = release?.groups.at(-1)?.changes;
    // semantic-release gives a release one mark if it is a major or minor one, and the file's own title has no number.
    if (marks === '#' || marks === '##') {
      if (/\d+\.\d+\.\d+/.test(words)) releases.push({ title: words, groups: [] });
    } else if (marks === '###') release?.groups.push({ title: words, changes: [] });
    else if (marks || !changes?.length) changes?.push(words.trim());
    else changes.push(`${changes.pop()} ${words.trim()}`);
  }
  return releases.map(({ title, groups }) => ({
    title: readLine(title),
    groups: groups.map((group) => ({ title: group.title, changes: group.changes.map(readLine) })),
  }));
}
