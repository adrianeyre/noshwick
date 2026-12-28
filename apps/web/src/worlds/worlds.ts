import { type Detail, detailsFor, sceneryDetail } from '@noshwick/models';
import { type DrawnKinds, listModelFiles, readIndex } from '@noshwick/levels/worlds';
import { bytes, index, packs } from 'virtual:worlds';
import { modelOf } from '../achievements/models.ts';
import { type AvatarLook, avatarParts } from '../avatar/appearance.ts';
import { readPlayersLook } from '../avatar/player.ts';
import { LEVELS, type LevelEntry } from '../levels.ts';
import { AVATAR_PARTS, findAvatarFile, findModelFile, MODEL_URLS, type SiteFile } from '../models/files.ts';
import { ACHIEVEMENTS } from '../progress/achievements.ts';
import { ORDER } from '../progress/campaign.ts';

/** A file to download. */
export interface NeededFile {
  readonly url: string;
  readonly bytes: number;
  /** Whether a Level can open without it. */
  readonly optional?: boolean;
  /** Whether a Level can't be played without it. The others only make it look better, and the simplest version of each model is enough. */
  readonly basic?: boolean;
}

/** The Level that a new player starts with. */
export const FIRST_LEVEL = LEVELS[0]!.id;

/** The World that a Level belongs to, by which a download is named. An example is not part of one, so it has its own name. */
export function worldOf({ id, group }: Pick<LevelEntry, 'id' | 'group'>): string {
  return group === 'examples' ? id : group;
}

function sized(file: SiteFile | undefined): readonly NeededFile[] {
  return file ? [{ url: file.url, bytes: bytes[file.path] ?? 0 }] : [];
}

function listModels(kinds: DrawnKinds, quality: Detail): readonly NeededFile[] {
  return listModelFiles(kinds, quality).flatMap(({ kind, detail }) => sized(findModelFile(kind, detail)).map((file) => ({ ...file, ...(detail === 'low' && { basic: true }) })));
}

function listPack({ group, pack }: LevelEntry): NeededFile {
  return { url: pack, bytes: packs[group]?.bytes ?? 0, basic: true };
}

/** Every file that a Level needs at a quality level: the Levels of its World, everything that this one draws, and the Avatar. */
export function listFiles(level: LevelEntry, quality: Detail, look: AvatarLook = readPlayersLook()): readonly NeededFile[] {
  const avatar = avatarParts(look).flatMap(({ name }) => sized(findAvatarFile(name, sceneryDetail(quality))).map((file) => ({ ...file, optional: true })));
  if (level.kinds) return [...listModels(level.kinds, quality), ...avatar];
  return [listPack(level), ...listModels(readIndex(index, level.id), quality), ...avatar];
}

/** Everything that can be played or looked at without a connection at a quality level: every Level, every part of the Avatar and every achievement. */
export function listEverything(quality: Detail): readonly NeededFile[] {
  const levels = ORDER.flatMap((level) => [listPack(level), ...listModels(readIndex(index, level.id), quality)]);
  const avatar = AVATAR_PARTS.flatMap((part) => detailsFor(quality).flatMap((detail) => sized(findAvatarFile(part, detail))));
  // Their cards show these, and one that is opened makes do with the same.
  const achievements = ACHIEVEMENTS.flatMap(({ id }) => sized(findModelFile(modelOf(id), quality === 'low' ? 'low' : 'medium')));
  return [...new Map([...levels, ...avatar, ...achievements].map((file) => [file.url, file])).values()];
}

/** Whether a Level can be played with only the files that are on the device. */
export function isPlayable(level: LevelEntry, present: ReadonlySet<string>): boolean {
  return listFiles(level, 'low').every(({ url, basic }) => !basic || present.has(url));
}

/** The Levels that can be played with only the files that are on the device. */
export function findPlayable(present: ReadonlySet<string>): ReadonlySet<string> {
  return new Set(LEVELS.filter((level) => isPlayable(level, present)).map(({ id }) => id));
}

/** The address of every pack of Levels and every model in this version of the site. */
export const CURRENT_URLS: ReadonlySet<string> = new Set([...Object.values(packs).map(({ url }) => url), ...MODEL_URLS]);
