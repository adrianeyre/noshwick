import { type AvatarLook, canWear, OUTFIT_NAMES } from './avatar/appearance.ts';
import { listCosmetics } from './cosmetics/catalogue.ts';
import { ALBUM_KINDS } from './progress/album.ts';
import { COURSES } from './progress/campaign.ts';
import { dress, wear } from './progress/changes.ts';
import type { Save, Slot } from './progress/save.ts';
import { getProgress, type Progress } from './progress/store.ts';
import { settings } from './settings/settings.ts';

export interface UnlockedState {
  readonly isOn: boolean;
  /** Cosmetics that are only tried, because the player doesn't own them. Null is a slot that was emptied after that. */
  readonly worn: Readonly<Partial<Record<Slot, string | null>>>;
  /** An Outfit that is only tried. */
  readonly outfit: Pick<AvatarLook, 'outfit' | 'colours' | 'headwear'> | null;
}

const OFF: UnlockedState = { isOn: false, worn: {}, outfit: null };

/** What the player has while everything is unlocked. It is only for showing, and must never be stored. */
export function unlock(save: Save, { isOn, worn, outfit }: UnlockedState): Save {
  if (!isOn) return save;
  return {
    ...save,
    album: [...new Set([...save.album, ...ALBUM_KINDS])],
    cosmetics: { owned: listCosmetics(COURSES).map(({ id }) => id), worn: { ...save.cosmetics.worn, ...worn } },
    avatar: { look: { ...save.avatar.look, ...outfit }, bought: OUTFIT_NAMES },
  };
}

/**
 * Opens every Level, World, Cosmetic, Outfit and page of the Album, to review and test them. The save never says so:
 * whatever the player doesn't own is only tried, and goes when this is turned off or the page closes.
 */
export class Unlocked {
  readonly #progress: () => Pick<Progress, 'getState' | 'change'>;
  readonly #listeners = new Set<() => void>();
  #state: UnlockedState;

  constructor(isOn = false, progress: () => Pick<Progress, 'getState' | 'change'> = getProgress) {
    this.#progress = progress;
    this.#state = { ...OFF, isOn };
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getState = (): UnlockedState => this.#state;

  toggle(): void {
    this.#set({ ...OFF, isOn: !this.#state.isOn });
  }

  /** The player's progress with whatever is unlocked, or null while it can't be read. */
  read(): Save | null {
    const state = this.#progress().getState();
    return state.phase === 'ready' ? unlock(state.save, this.#state) : null;
  }

  /** Puts a Cosmetic on, or empties a slot. */
  wear(slot: Slot, id: string | null): void {
    const progress = this.#progress();
    const state = progress.getState();
    if (state.phase !== 'ready') return;
    const { [slot]: tried, ...others } = this.#state.worn;
    const isTried = id === null ? tried !== undefined : !state.save.cosmetics.owned.includes(id);
    if (this.#state.isOn && isTried) {
      this.#set({ ...this.#state, worn: { ...others, [slot]: id } });
      return;
    }
    if (tried !== undefined) this.#set({ ...this.#state, worn: others });
    progress.change((save) => wear(save, slot, id));
  }

  /** Saves how the Avatar looks, apart from an Outfit that is only tried. */
  dress(look: AvatarLook): void {
    const progress = this.#progress();
    const state = progress.getState();
    if (state.phase !== 'ready') return;
    const { outfit, colours, headwear } = look;
    if (this.#state.isOn && !canWear(outfit, state.save.avatar.bought)) {
      this.#set({ ...this.#state, outfit: { outfit, colours, headwear } });
      progress.change((save) => {
        const own = save.avatar.look;
        return dress(save, { ...look, outfit: own.outfit, colours: own.colours, headwear: own.headwear });
      });
      return;
    }
    if (this.#state.outfit) this.#set({ ...this.#state, outfit: null });
    progress.change((save) => dress(save, look));
  }

  #set(state: UnlockedState): void {
    this.#state = state;
    for (const listener of this.#listeners) listener();
  }
}

/** Adding "?unlocked" to the address turns it on from the start. */
export const unlocked = new Unlocked(new URLSearchParams(globalThis.location?.search).has('unlocked'));

type Key = Pick<KeyboardEvent, 'code' | 'key' | 'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey' | 'repeat'>;

/** Whether a key press is Shift and `. That key is next to Z on some Apple keyboards, where browsers may name it otherwise. */
export function isUnlockKey({ code, key, shiftKey, ctrlKey, metaKey, altKey, repeat }: Key): boolean {
  if (!shiftKey || ctrlKey || metaKey || altKey || repeat) return false;
  return code === 'Backquote' || (code === 'IntlBackslash' && key === '~');
}

function press(event: KeyboardEvent): void {
  if (settings.get().shortcuts && isUnlockKey(event)) unlocked.toggle();
}

/** Lets Shift and ` turn it on and off, until the returned function is called. */
export function listenForUnlock(): () => void {
  window.addEventListener('keydown', press);
  return () => window.removeEventListener('keydown', press);
}
