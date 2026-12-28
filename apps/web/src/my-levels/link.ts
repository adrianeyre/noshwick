import { FLOOR_SIZES, FLOORS, GRID, LINK_ORDER, MOST_TARGETS, MOST_THINGS, PLAYER_LEVEL_VERSION, type PlayerLevel, POWER_UP_TYPES, TIME, TURN } from '@noshwick/levels/player';
import { SHARED } from '../screens/address.ts';
import { readReceived, RefusedLevel } from './received.ts';

// A Player Level as the text at the end of a link. Each number takes only as many bits as it needs, so that the longest
// link still fits in a message. The first byte is the version, and the last two are a checksum.

/** Bits of each number. Changing one, or the order, needs a new version. */
const BITS = { world: 6, size: 2, time: 8, word: 8, kind: 10, targets: 3, things: 8, powerUp: 3, place: 7, turn: 3, length: 5 } as const;

/** Longer than any Level that is within the limits, and nothing longer is read at all. A test makes the longest. */
export const MOST_CHARACTERS = 1000;

class BitWriter {
  #bits = '';

  write(value: number, bits: number): void {
    this.#bits += value.toString(2).padStart(bits, '0');
  }

  finish(): Uint8Array {
    return Uint8Array.from(this.#bits.match(/.{1,8}/g) ?? [], (byte) => Number.parseInt(byte.padEnd(8, '0'), 2));
  }
}

class BitReader {
  #bits: string;

  constructor(bytes: Uint8Array) {
    this.#bits = Array.from(bytes, (byte) => byte.toString(2).padStart(8, '0')).join('');
  }

  read(bits: number): number {
    if (this.#bits.length < bits) throw new RefusedLevel('damaged', 'The link ends too soon');
    const value = Number.parseInt(this.#bits.slice(0, bits), 2);
    this.#bits = this.#bits.slice(bits);
    return value;
  }

  /** Whether only the rest of the last byte is left. */
  get isDone(): boolean {
    return this.#bits.length < 8;
  }
}

/** A number from 0 to 65,535 that shows whether a link has been cut short or mistyped. Anybody can work it out, so it proves nothing about who made it. */
function checksum(bytes: Uint8Array): number {
  let [a, b] = [1, 0];
  for (const byte of bytes) {
    a = (a + byte) % 251;
    b = (b + a) % 251;
  }
  return b * 256 + a;
}

const toText = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

function toBytes(text: string): Uint8Array {
  if (!/^[\w-]+$/.test(text)) throw new RefusedLevel('damaged', 'The link has characters that no link has');
  try {
    return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (character) => character.charCodeAt(0));
  } catch {
    throw new RefusedLevel('damaged', 'The link has been cut short');
  }
}

const EDGE = FLOORS.large / 2;
const KIND_PLACES: ReadonlyMap<string, number> = new Map(LINK_ORDER.kinds.map((kind, index) => [kind, index]));

interface Spot {
  readonly x: number;
  readonly z: number;
}

function writeLevel(level: PlayerLevel): Uint8Array {
  const bits = new BitWriter();
  const kind = (name: string) => bits.write(KIND_PLACES.get(name)!, BITS.kind);
  const turn = (degrees: number) => bits.write(degrees / TURN, BITS.turn);
  const spot = ({ x, z }: Spot) => {
    bits.write((x + EDGE) / GRID, BITS.place);
    bits.write((z + EDGE) / GRID, BITS.place);
  };
  const list = <Item,>(items: readonly Item[], write: (item: Item) => void) => {
    bits.write(items.length, BITS.things);
    items.forEach(write);
  };
  bits.write(PLAYER_LEVEL_VERSION, 8);
  for (const word of level.title) bits.write(word, BITS.word);
  bits.write(LINK_ORDER.worlds.indexOf(level.world), BITS.world);
  bits.write(FLOOR_SIZES.indexOf(level.size), BITS.size);
  bits.write(level.timeLimit - TIME.least, BITS.time);
  bits.write(level.targets.length, BITS.targets);
  for (const target of level.targets) kind(target);
  list(level.objects, (object) => {
    kind(object.kind);
    spot(object);
    turn(object.turn);
  });
  list(level.walls, (wall) => {
    spot(wall);
    bits.write(wall.length, BITS.length);
    turn(wall.turn);
  });
  list(level.bombs, spot);
  list(level.powerUps, (item) => {
    bits.write(POWER_UP_TYPES.indexOf(item.type), BITS.powerUp);
    spot(item);
  });
  return bits.finish();
}

/** Reads a list, whose length is checked before anything in it is read. */
function readMany<Item>(bits: BitReader, size: number, most: number, read: () => Item): Item[] {
  const count = bits.read(size);
  if (count > most) throw new RefusedLevel('large', `The link has ${count} of something, and the most is ${most}`);
  return Array.from({ length: count }, read);
}

/** Reads version 1. It must stay as it is for as long as there may be links of that version. */
function readFirstVersion(bits: BitReader): unknown {
  const spot = (): Spot => ({ x: bits.read(BITS.place) * GRID - EDGE, z: bits.read(BITS.place) * GRID - EDGE });
  const kind = () => LINK_ORDER.kinds[bits.read(BITS.kind)];
  const turn = () => bits.read(BITS.turn) * TURN;
  // Properties are read in the order in which they are written here, which is also that of the Level maker.
  return {
    version: 1,
    title: [bits.read(BITS.word), bits.read(BITS.word)],
    world: LINK_ORDER.worlds[bits.read(BITS.world)],
    size: FLOOR_SIZES[bits.read(BITS.size)],
    timeLimit: bits.read(BITS.time) + TIME.least,
    targets: readMany(bits, BITS.targets, MOST_TARGETS, kind),
    objects: readMany(bits, BITS.things, MOST_THINGS, () => ({ kind: kind(), ...spot(), turn: turn() })),
    walls: readMany(bits, BITS.things, MOST_THINGS, () => ({ ...spot(), length: bits.read(BITS.length), turn: turn() })),
    bombs: readMany(bits, BITS.things, MOST_THINGS, spot),
    powerUps: readMany(bits, BITS.things, MOST_THINGS, () => ({ type: POWER_UP_TYPES[bits.read(BITS.powerUp)], ...spot() })),
  };
}

/** How each version of a link is read. Every version stays here, and `readReceived` then turns an older Level into the current one. */
const READERS: Readonly<Record<number, (bits: BitReader) => unknown>> = { 1: readFirstVersion };

/** The text that stands for a Player Level in a link. */
export function packLevel(level: PlayerLevel): string {
  const bytes = writeLevel(level);
  const sum = checksum(bytes);
  return toText(Uint8Array.from([...bytes, Math.floor(sum / 256), sum % 256]));
}

/** Reads the text from a link. It throws a RefusedLevel unless the text is a whole Player Level within the limits. */
export function unpackLevel(text: string): PlayerLevel {
  // The version comes first, because a later one may be longer than anything that this one knows.
  const [version = 0] = toBytes(text.slice(0, 4));
  if (version > PLAYER_LEVEL_VERSION) throw new RefusedLevel('newer', `The link has version ${version}`);
  if (text.length > MOST_CHARACTERS) throw new RefusedLevel('large', `The link has ${text.length} characters`);
  const bytes = toBytes(text);
  const [contents, end] = [bytes.subarray(0, -2), bytes.subarray(-2)];
  const read = READERS[version];
  if (!read || contents.length < 2 || checksum(contents) !== end[0]! * 256 + end[1]!) throw new RefusedLevel('damaged', 'The link is broken or has been cut short');
  const bits = new BitReader(contents.subarray(1));
  const level = readReceived(read(bits));
  if (!bits.isDone) throw new RefusedLevel('damaged', 'The link has more in it than a Level');
  return level;
}

/** The address that opens a Player Level on this site. */
export function linkTo(level: PlayerLevel, site: Pick<Location, 'origin' | 'pathname'> = window.location): string {
  return `${site.origin}${site.pathname}#${SHARED}${packLevel(level)}`;
}
