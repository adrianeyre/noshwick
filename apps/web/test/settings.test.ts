import { describe, expect, test, vi } from 'vitest';
import { DEFAULTS, Settings, toSensitivity } from '../src/settings/settings.ts';

function createMemory(contents: Record<string, string> = {}) {
  const kept = new Map(Object.entries(contents));
  return {
    kept,
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  };
}

const CHANGED = { sound: false, music: false, haptics: false, sensitivity: 1.4, leftHanded: true, relaxed: true, motion: 'reduced', shortcuts: false } as const;

describe('settings', () => {
  test('start as designed, and are remembered once changed', () => {
    const memory = createMemory();
    const settings = new Settings(() => memory);
    expect(settings.get()).toEqual(DEFAULTS);
    const listener = vi.fn();
    settings.subscribe(listener);

    settings.change({ music: false });
    expect(settings.get()).toEqual({ ...DEFAULTS, music: false });
    expect(listener).toHaveBeenCalledTimes(1);

    settings.change(CHANGED);
    expect(new Settings(() => memory).get()).toEqual(CHANGED);
  });

  test('keep the sound off for a player who turned it off before there were settings', () => {
    const memory = createMemory({ 'noshwick.muted': 'true' });
    const settings = new Settings(() => memory);
    expect(settings.get().sound).toBe(false);

    settings.change({ sound: true });
    expect(new Settings(() => memory).get().sound).toBe(true);
  });

  test.each([
    ['nothing that can be read', '{', DEFAULTS],
    ['something else', '[1]', DEFAULTS],
    ['null', 'null', DEFAULTS],
    ['some that make no sense', JSON.stringify({ ...CHANGED, sound: 'loud', sensitivity: 'fast', motion: 'wild' }), { ...CHANGED, sound: true, sensitivity: 1, motion: 'device' }],
    ['a sensitivity that is too high', JSON.stringify({ sensitivity: 50 }), { ...DEFAULTS, sensitivity: 2 }],
    ['one from a later version', JSON.stringify({ relaxed: true, weather: 'sunny' }), { ...DEFAULTS, relaxed: true }],
  ])('are usable when the browser holds %s', (_, stored, expected) => {
    expect(new Settings(() => createMemory({ 'noshwick.settings': stored })).get()).toEqual(expected);
  });

  test('follow a change in another tab', () => {
    const memory = createMemory();
    const [here, there] = [new Settings(() => memory), new Settings(() => memory)];
    there.change({ leftHanded: true });
    here.refresh({ key: 'something else' });
    expect(here.get().leftHanded).toBe(false);
    here.refresh({ key: 'noshwick.settings' });
    expect(here.get().leftHanded).toBe(true);
  });

  test('work where storage is blocked', () => {
    const settings = new Settings(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    settings.change({ leftHanded: true });
    expect(settings.get().leftHanded).toBe(true);
  });
});

test('the sensitivity stays on whole steps within its limits', () => {
  expect([0, 0.5, 0.1 + 0.2 + 0.4, 1.0999999, 2, 9].map(toSensitivity)).toEqual([0.5, 0.5, 0.7, 1.1, 2, 2]);
});
