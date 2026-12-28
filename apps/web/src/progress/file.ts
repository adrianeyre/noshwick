import { readSave, type Save, SaveError } from './save.ts';

const GAME = 'noshwick';
/** Far more than any save needs, with as many Levels as a player can make. A larger file is something else, and reading it could stop the page. */
const MOST_BYTES = 3_000_000;

/**
 * A number that changes with any change to a text, by the cyrb53 method. It finds damage and edits by hand. It can't
 * stop somebody who reads this code, and doesn't need to, because progress matters to nobody else.
 */
export function checksum(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16);
}

export interface SaveFile {
  readonly save: Save;
  /** The Levels that the player has made, which are not part of the save and haven't been checked yet. */
  readonly myLevels: readonly unknown[];
}

/** The contents of a file that holds a save. Older versions of the game read it too, and leave out the player's Levels. */
export function writeFile(save: Save, myLevels: readonly object[] = []): string {
  const file = JSON.stringify({ game: GAME, checksum: checksum(JSON.stringify(save)), save }, null, 2);
  if (myLevels.length === 0) return `${file}\n`;
  const list = JSON.stringify(myLevels);
  // Without spaces, because there can be many.
  return `${file.slice(0, -2)},\n  "myLevels": { "checksum": "${checksum(list)}", "list": ${list} }\n}\n`;
}

/** Reads a file that `writeFile` made, in this version of the game or an earlier one. It throws a SaveError for anything else. */
export function readFile(contents: string): SaveFile {
  let file: unknown;
  try {
    file = JSON.parse(contents);
  } catch {
    throw new SaveError('damaged', 'The file is not JSON');
  }
  const { game, checksum: expected, save, myLevels } = (file ?? {}) as Partial<Record<'game' | 'checksum' | 'save' | 'myLevels', unknown>>;
  if (game !== GAME || save === undefined) throw new SaveError('damaged', 'The file is not a Noshwick save');
  if (expected !== checksum(JSON.stringify(save))) throw new SaveError('damaged', 'The file has been changed since it was exported');
  const { checksum: expectedLevels, list = [] } = (myLevels ?? {}) as { checksum?: unknown; list?: unknown };
  if (myLevels !== undefined && (!Array.isArray(list) || expectedLevels !== checksum(JSON.stringify(list)))) throw new SaveError('damaged', 'The Levels in the file have been changed since it was exported');
  return { save: readSave(save), myLevels: list as readonly unknown[] };
}

export async function openFile(file: File): Promise<SaveFile> {
  if (file.size > MOST_BYTES) throw new SaveError('damaged', 'The file is too large to be a save');
  return readFile(await file.text());
}

/** Gives the player a file to keep. */
export function download(name: string, contents: string): void {
  const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Safari still needs the address for a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
