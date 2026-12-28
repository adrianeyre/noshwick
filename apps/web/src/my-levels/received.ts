import { MOST_THINGS, PLAYER_LEVEL_VERSION, type PlayerLevel, readPlayerLevel } from '@noshwick/levels/player';

/** Why a link or a file can't be opened, each of which has a message for the player. */
export type Refusal = 'damaged' | 'large' | 'newer';

export class RefusedLevel extends Error {
  readonly refusal: Refusal;

  constructor(refusal: Refusal, message: string) {
    super(message);
    this.refusal = refusal;
  }
}

/** Reads a Level that came from somebody else, who may have written anything. Throws a RefusedLevel unless it is a whole Player Level within the limits. */
export function readReceived(json: unknown): PlayerLevel {
  const { version, objects, walls, bombs, powerUps } = (json ?? {}) as Partial<Record<keyof PlayerLevel, unknown>>;
  if (typeof version === 'number' && Number.isInteger(version) && version > PLAYER_LEVEL_VERSION) throw new RefusedLevel('newer', `The Level has version ${version}`);
  const things = [objects, walls, bombs, powerUps].reduce<number>((total, list) => total + (Array.isArray(list) ? list.length : 0), 0);
  if (things > MOST_THINGS) throw new RefusedLevel('large', `The Level has ${things} things in it`);
  const { level, problems } = readPlayerLevel(json);
  if (!level) throw new RefusedLevel('damaged', `The Level can't be read: ${problems.map(({ path, message }) => `${path.join('.')} ${message}`).join(', ')}`);
  return level;
}
