import { describe, expect, test } from 'vitest';
import { actFor, gestureAt, lengthOf, poseOf } from '../src/avatar/acts.ts';
import { BURST, Confetti, confettiAt } from '../src/avatar/confetti.ts';
import { isFinale } from '../src/progress/campaign.ts';

describe('what the Avatar does about a result', () => {
  const [clear, best, finale, failure] = [[1, false], [3, false], [1, true], [0, false]].map(([stars, last]) => actFor({ stars: Number(stars), isFinale: Boolean(last) })) as [ReturnType<typeof actFor>, ReturnType<typeof actFor>, ReturnType<typeof actFor>, ReturnType<typeof actFor>];

  test('it celebrates a clear, and more for 3 Stars or a Finale', () => {
    expect(clear.confetti).toBe(false);
    expect(best.confetti).toBe(true);
    expect(lengthOf(best)).toBeGreaterThan(lengthOf(clear));
    expect(finale).toBe(best);
  });

  test('a failure ends on a smile, in a Finale too', () => {
    expect(gestureAt(failure, 0)).toBe('disappointed');
    expect(poseOf(failure)).toBe('happy');
    expect(failure.confetti).toBe(false);
    expect(actFor({ stars: 0, isFinale: true })).toBe(failure);
  });

  test('every act comes to an end', () => {
    for (const act of [clear, best, failure]) {
      expect(gestureAt(act, lengthOf(act) - 0.01)).toBe(poseOf(act));
      expect(gestureAt(act, lengthOf(act))).toBeNull();
    }
  });
});

test('only a Level of a Course whose number is a multiple of ten is a Finale', () => {
  expect(isFinale('city/10')).toBe(true);
  expect(isFinale('city/8')).toBe(false);
  expect(isFinale('city/1')).toBe(false);
  expect(isFinale('examples/first-steps')).toBe(false);
});

describe('confetti', () => {
  test('goes up, comes down again and stays near', () => {
    for (let index = 0; index < 110; index += 1) {
      expect(Math.hypot(...confettiAt(index, 0))).toBe(0);
      const heights = Array.from({ length: 27 }, (_, step) => confettiAt(index, (step * BURST) / 26)[1]);
      const top = Math.max(...heights);
      expect(top).toBeGreaterThan(0.8);
      expect(heights.at(-1)).toBeLessThan(top);
      const [x, , z] = confettiAt(index, BURST);
      expect(Math.hypot(x, z)).toBeLessThan(2.5);
    }
  });

  test('is hidden until it is thrown', () => {
    const confetti = new Confetti();
    expect(confetti.mesh.visible).toBe(false);
    confetti.show(0.5, 1, 0);
    expect(confetti.mesh.visible).toBe(true);
    confetti.show(null, 1, 0);
    expect(confetti.mesh.visible).toBe(false);
    confetti.dispose();
  });
});
