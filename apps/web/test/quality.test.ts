import { describe, expect, test, vi } from 'vitest';
import { chooseQuality, type Device, FrameWatch, PIXELS_FOR_HIGH } from '../src/quality/choose.ts';
import { Quality } from '../src/quality/quality.ts';

const DESKTOP: Device = { touch: false, pixels: 1440, memory: 8, cores: 12, graphics: 'ANGLE (Apple, Apple M2)' };

describe('the quality level for a device', () => {
  test.each([
    ['a desktop', {}, 'high'],
    ['a browser that says little', { memory: undefined, cores: undefined, graphics: '' }, 'high'],
    ['a Galaxy A54', { touch: true, pixels: 2340, memory: 8, cores: 8, graphics: 'Mali-G68' }, 'medium'],
    ['an iPhone 12', { touch: true, pixels: 2532, memory: undefined, cores: 4, graphics: 'Apple GPU' }, 'medium'],
    ['a phone with little memory', { touch: true, memory: 2 }, 'low'],
    ['a laptop with little memory', { memory: 4 }, 'medium'],
    ['a screen too small to show high detail', { pixels: PIXELS_FOR_HIGH - 1 }, 'medium'],
    ['a computer without a graphics chip', { graphics: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)' }, 'low'],
    ['Linux without a graphics chip', { graphics: 'llvmpipe (LLVM 19.1.1, 256 bits)' }, 'low'],
  ] as const)('is right for %s', (_, changes, level) => {
    expect(chooseQuality({ ...DESKTOP, ...changes })).toBe(level);
  });
});

/** Plays at a frame rate until the quality is found to be too high. Returns after how many seconds, or null. */
function play(watch: FrameWatch, fps: number, seconds: number, level: 'high' | 'medium' | 'low'): number | null {
  for (let frame = 1; frame <= fps * seconds; frame += 1) if (watch.isTooSlow(1 / fps, level)) return frame / fps;
  return null;
}

describe('the frame rate', () => {
  test('is too low once it has stayed so for several seconds', () => {
    const after = play(new FrameWatch(), 30, 60, 'high');
    expect(after).toBeGreaterThan(5);
    expect(after).toBeLessThan(12);
    expect(play(new FrameWatch(), 20, 60, 'medium')).not.toBeNull();
  });

  test('is measured against what each level is for', () => {
    expect(play(new FrameWatch(), 60, 60, 'high')).toBeNull();
    expect(play(new FrameWatch(), 30, 60, 'medium')).toBeNull();
    expect(play(new FrameWatch(), 5, 60, 'low')).toBeNull();
  });

  test('may stutter for a moment', () => {
    const watch = new FrameWatch();
    for (let time = 0; time < 10; time += 1) {
      expect(play(watch, 60, 6, 'high')).toBeNull();
      expect(play(watch, 20, 3, 'high')).toBeNull();
    }
  });

  test('says nothing when the player comes back to the page after a while', () => {
    const watch = new FrameWatch();
    for (let visit = 0; visit < 100; visit += 1) {
      expect(watch.isTooSlow(30, 'high')).toBe(false);
      expect(play(watch, 60, 2, 'high')).toBeNull();
    }
  });

  test('is too low when every frame takes longer than a second', () => {
    expect(play(new FrameWatch(), 0.5, 60, 'high')).not.toBeNull();
    expect(play(new FrameWatch(), 0.5, 60, 'medium')).not.toBeNull();
  });
});

function createMemory(contents: Record<string, string> = {}) {
  const kept = new Map(Object.entries(contents));
  return {
    kept,
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  };
}

describe('the choice of quality', () => {
  test('is the game\'s until the player makes it, and is remembered', () => {
    const memory = createMemory();
    const quality = new Quality(() => DESKTOP, () => memory);
    expect([quality.getChoice(), quality.getLevel()]).toEqual(['automatic', 'high']);
    const listener = vi.fn();
    quality.subscribe(listener);

    quality.choose('low');

    expect(listener).toHaveBeenCalledTimes(1);
    expect([quality.getChoice(), quality.getLevel()]).toEqual(['low', 'low']);
    expect(new Quality(() => DESKTOP, () => memory).getLevel()).toBe('low');
  });

  test('goes down a level at a time when the device is too slow, and stays there at the next visit', () => {
    const memory = createMemory();
    const quality = new Quality(() => DESKTOP, () => memory);
    quality.lower();
    expect(quality.getLevel()).toBe('medium');
    expect(new Quality(() => DESKTOP, () => memory).getLevel()).toBe('medium');
    quality.lower();
    quality.lower();
    expect(quality.getLevel()).toBe('low');

    // Asking for automatic again starts afresh.
    quality.choose('automatic');
    expect(quality.getLevel()).toBe('high');
    expect(new Quality(() => DESKTOP, () => memory).getLevel()).toBe('high');
  });

  test('is never overruled once the player has made it', () => {
    const quality = new Quality(() => ({ ...DESKTOP, touch: true }), createMemory);
    quality.choose('high');
    quality.lower();
    expect(quality.getLevel()).toBe('high');
  });

  test('never starts higher than the device allows because of what was remembered', () => {
    const memory = createMemory({ 'noshwick.quality.lowered': 'medium' });
    expect(new Quality(() => ({ ...DESKTOP, memory: 2 }), () => memory).getLevel()).toBe('low');
  });

  test('works where storage is blocked', () => {
    const quality = new Quality(() => DESKTOP, () => {
      throw new DOMException('blocked', 'SecurityError');
    });
    quality.choose('medium');
    expect(quality.getLevel()).toBe('medium');
  });
});
