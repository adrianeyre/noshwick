import { expect, test } from 'vitest';
import { FrameLog } from '../src/play/frame-log.ts';

function play(log: FrameLog, fps: number, seconds: number): void {
  for (let frame = 0; frame < fps * seconds; frame += 1) log.add(1 / fps);
}

test('has nothing to say before a second has been played', () => {
  const log = new FrameLog();
  play(log, 60, 0.5);
  expect(log.summarise()).toBeUndefined();
});

test('gives the average, the worst second and how many were too slow', () => {
  const log = new FrameLog();
  // These lengths add up exactly, so that no frame counts towards the next second.
  play(log, 64, 6);
  play(log, 32, 2);
  play(log, 16, 2);
  expect(log.summarise()).toEqual({ seconds: 10, average: 48, lowest: 16, slow: 2 });
});

test('does not call a steady 30 too slow because a timer is not exact', () => {
  const log = new FrameLog();
  play(log, 29.8, 5);
  expect(log.summarise()?.slow).toBe(0);
});
