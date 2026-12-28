/** Something wrong with a Level file, and where. */
export interface LevelProblem {
  /** The way to the field from the top of the file, such as ['layout', 'placements', 2, 'x']. Empty for the whole file. */
  readonly path: readonly (string | number)[];
  readonly message: string;
  /** Where in the Level it is, if it belongs to a place and not to one thing there. */
  readonly spot?: { readonly x: number; readonly z: number };
}

/** Writes a path as it would be in code, such as layout.placements[2].x. */
function formatPath(path: LevelProblem['path']): string {
  return path.reduce<string>((text, part) => {
    if (typeof part === 'number') return `${text}[${part}]`;
    if (!/^\w+$/.test(part)) return `${text}[${JSON.stringify(part)}]`;
    return text === '' ? part : `${text}.${part}`;
  }, '');
}

/** Says everything that is wrong with a Level file, naming each field. */
export class LevelError extends Error {
  override readonly name = 'LevelError';
  readonly problems: readonly LevelProblem[];

  constructor(problems: readonly LevelProblem[]) {
    super(problems.map(({ path, message }) => `${formatPath(path) || 'the file'}: ${message}`).join('\n'));
    this.problems = problems;
  }
}
