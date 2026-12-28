import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK } from '../src/avatar/appearance.ts';
import { COSMETICS } from '../src/cosmetics/catalogue.ts';
import { ALBUM_KINDS } from '../src/progress/album.ts';
import type { Change, ProgressState } from '../src/progress/store.ts';
import { NEW_SAVE, readSave, type Save } from '../src/progress/save.ts';
import { isUnlockKey, Unlocked } from '../src/unlocked.ts';

function open(save: Save = NEW_SAVE, isOn = true) {
  const kept = { save };
  const progress = {
    getState: (): ProgressState => ({ phase: 'ready', save: kept.save, isKept: true }),
    change: (change: Change) => {
      const { save: next, rewards } = change(kept.save);
      kept.save = next;
      return rewards;
    },
  };
  return { kept, unlocked: new Unlocked(isOn, () => progress) };
}

const LAVA: Save = { ...NEW_SAVE, cosmetics: { owned: ['lava', 'halo'], worn: { skin: 'lava', trail: null, rim: null } } };

describe('unlocking everything', () => {
  it('gives everything while it is on, and leaves the save alone', () => {
    const { kept, unlocked } = open(NEW_SAVE, false);
    expect(unlocked.read()).toBe(NEW_SAVE);
    unlocked.toggle();
    expect(unlocked.read()!.cosmetics.owned).toHaveLength(COSMETICS.length);
    expect(unlocked.read()!.avatar.bought).toContain('viking');
    expect(unlocked.read()!.album).toHaveLength(ALBUM_KINDS.size);
    unlocked.toggle();
    expect(unlocked.read()).toBe(NEW_SAVE);
    expect(kept.save).toBe(NEW_SAVE);
  });

  it('only tries a Cosmetic that the player does not own', () => {
    const { kept, unlocked } = open(LAVA);
    unlocked.wear('skin', 'night-sky');
    expect(unlocked.read()!.cosmetics.worn.skin).toBe('night-sky');
    unlocked.wear('skin', null);
    expect(unlocked.read()!.cosmetics.worn.skin).toBeNull();
    expect(kept.save).toBe(LAVA);
    unlocked.toggle();
    expect(unlocked.read()!.cosmetics.worn.skin).toBe('lava');
  });

  it('keeps the choice of a Cosmetic that the player owns', () => {
    const { kept, unlocked } = open(LAVA);
    unlocked.wear('rim', 'petals');
    unlocked.wear('rim', 'halo');
    expect(unlocked.read()!.cosmetics.worn.rim).toBe('halo');
    expect(kept.save.cosmetics.worn.rim).toBe('halo');
    unlocked.wear('rim', null);
    expect(kept.save.cosmetics.worn.rim).toBeNull();
  });

  it('only tries an Outfit that the player does not own, and saves the rest of the look', () => {
    const { kept, unlocked } = open();
    unlocked.dress({ ...DEFAULT_LOOK, hair: 'bald', outfit: 'viking', colours: 'moss' });
    expect(unlocked.read()!.avatar.look).toMatchObject({ hair: 'bald', outfit: 'viking', colours: 'moss' });
    expect(kept.save.avatar).toEqual({ look: { ...DEFAULT_LOOK, hair: 'bald' }, bought: [] });
    expect(readSave(kept.save)).toEqual(kept.save);
    unlocked.dress({ ...DEFAULT_LOOK, outfit: 'knight', colours: DEFAULT_LOOK.colours });
    expect(unlocked.read()!.avatar.look.outfit).toBe('knight');
    expect(kept.save.avatar.look.outfit).toBe('knight');
  });

  it('gives nothing that is not owned while it is off', () => {
    const { kept, unlocked } = open(NEW_SAVE, false);
    unlocked.wear('skin', 'lava');
    unlocked.dress({ ...DEFAULT_LOOK, outfit: 'viking', colours: 'moss' });
    expect(kept.save).toBe(NEW_SAVE);
    expect(unlocked.read()).toBe(NEW_SAVE);
  });
});

describe('the key that unlocks everything', () => {
  const press = { code: 'Backquote', key: '~', shiftKey: true, ctrlKey: false, metaKey: false, altKey: false, repeat: false };

  it('is Shift and `, whatever the keyboard types with them', () => {
    expect(isUnlockKey(press)).toBe(true);
    expect(isUnlockKey({ ...press, key: '¬' })).toBe(true);
    expect(isUnlockKey({ ...press, code: 'IntlBackslash' })).toBe(true);
  });

  it('is nothing else, and counts once however long it is held', () => {
    expect(isUnlockKey({ ...press, shiftKey: false, key: '`' })).toBe(false);
    expect(isUnlockKey({ ...press, repeat: true })).toBe(false);
    expect(isUnlockKey({ ...press, metaKey: true })).toBe(false);
    expect(isUnlockKey({ ...press, code: 'IntlBackslash', key: '|' })).toBe(false);
  });
});
