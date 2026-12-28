import { attempt, type Memory } from '../storage.ts';

/** Whether to leave out movement: as the player's device says, or as they chose for this game. */
export const MOTION_CHOICES = ['device', 'reduced', 'full'] as const;
export type MotionChoice = (typeof MOTION_CHOICES)[number];

/** How far the hole goes for the same drag, where 1 is what the game was designed with. */
export const SENSITIVITY = { least: 0.5, most: 2, step: 0.1 } as const;

export interface SettingValues {
  readonly sound: boolean;
  /** Kept apart from the other sounds, because many players want only one of them. */
  readonly music: boolean;
  readonly haptics: boolean;
  readonly sensitivity: number;
  readonly leftHanded: boolean;
  readonly relaxed: boolean;
  readonly motion: MotionChoice;
  /** Whether letters and symbols do anything by themselves, which WCAG 2.1.4 asks to be able to turn off. */
  readonly shortcuts: boolean;
}

export const DEFAULTS: SettingValues = {
  sound: true, music: true, haptics: true, sensitivity: 1, leftHanded: false, relaxed: false, motion: 'device', shortcuts: true,
};

const STORED = 'noshwick.settings';
/** Where the sound was kept before there were other settings. */
const MUTED = 'noshwick.muted';

/** Rounds to a whole step within the limits, so that sums such as 0.1 + 0.2 never show. */
export function toSensitivity(value: number): number {
  const { least, most } = SENSITIVITY;
  return Math.round(Math.min(most, Math.max(least, value)) * 10) / 10;
}

/** Reads each setting by itself, so that one that makes no sense doesn't lose the others. */
function readSettings(contents: string | null | undefined, wasMuted: boolean): SettingValues {
  const first = { ...DEFAULTS, sound: !wasMuted };
  const parsed: unknown = contents ? attempt(() => JSON.parse(contents)) : undefined;
  if (typeof parsed !== 'object' || parsed === null) return first;
  const stored = parsed as Partial<Record<keyof SettingValues, unknown>>;
  const toggle = (name: 'sound' | 'music' | 'haptics' | 'leftHanded' | 'relaxed' | 'shortcuts') => (typeof stored[name] === 'boolean' ? stored[name] : first[name]);
  return {
    sound: toggle('sound'),
    music: toggle('music'),
    haptics: toggle('haptics'),
    sensitivity: typeof stored.sensitivity === 'number' && Number.isFinite(stored.sensitivity) ? toSensitivity(stored.sensitivity) : first.sensitivity,
    leftHanded: toggle('leftHanded'),
    relaxed: toggle('relaxed'),
    motion: MOTION_CHOICES.find((choice) => choice === stored.motion) ?? first.motion,
    shortcuts: toggle('shortcuts'),
  };
}

/**
 * How the player wants the game to be on this device. It isn't part of their progress, because another device can
 * need something else. The graphics quality is kept by quality.ts, which can also change it by itself.
 */
export class Settings {
  readonly #listeners = new Set<() => void>();
  readonly #memory: () => Memory;
  #values: SettingValues;

  constructor(memory: () => Memory) {
    this.#memory = memory;
    this.#values = this.#read();
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** The same object until something changes. */
  readonly get = (): SettingValues => this.#values;

  change(changes: Partial<SettingValues>): void {
    this.#values = { ...this.#values, ...changes };
    attempt(() => this.#memory().setItem(STORED, JSON.stringify(this.#values)));
    this.#tell();
  }

  /** Follows a change that was made in another tab. */
  readonly refresh = ({ key }: { readonly key: string | null }): void => {
    // The key is null when everything was deleted.
    if (key !== STORED && key !== null) return;
    this.#values = this.#read();
    this.#tell();
  };

  #read(): SettingValues {
    const read = (key: string) => attempt(() => this.#memory().getItem(key));
    return readSettings(read(STORED), read(MUTED) === 'true');
  }

  #tell(): void {
    for (const listener of this.#listeners) listener();
  }
}

export const settings = new Settings(() => localStorage);
if (typeof window !== 'undefined') window.addEventListener('storage', settings.refresh);
