import { existsSync } from 'node:fs';
import { afterEach, describe, expect, test } from 'vitest';
import { DAILY_FILE, selectVariations } from '../src/changes.ts';
import { CHALLENGES, chooseChallenge, nameChallenge } from '../src/daily.ts';
import { findChallengeFile, findVariation, readChallenge } from '../src/files.ts';

const ZONE = process.env['TZ'];
afterEach(() => {
  if (ZONE === undefined) delete process.env['TZ'];
  else process.env['TZ'] = ZONE;
});

describe('the challenge of a date', () => {
  test('is the same in every time zone', () => {
    const chosen = ['Pacific/Kiritimati', 'Europe/London', 'America/New_York', 'Pacific/Pago_Pago'].map((zone) => {
      process.env['TZ'] = zone;
      return chooseChallenge('2026-12-25');
    });
    expect(new Set(chosen).size).toBe(1);
  });

  test('goes through the whole list, one entry a day, across clock changes and leap years', () => {
    process.env['TZ'] = 'Europe/London';
    for (const [year, month, day] of [[2026, 2, 1], [2026, 9, 1], [2028, 1, 1]] as const) {
      const chosen = CHALLENGES.map((_, index) => chooseChallenge(new Date(Date.UTC(year, month, day + index)).toISOString().slice(0, 10)));
      expect(new Set(chosen).size).toBe(CHALLENGES.length);
      expect(CHALLENGES.indexOf(chosen[1]!)).toBe((CHALLENGES.indexOf(chosen[0]!) + 1) % CHALLENGES.length);
    }
  });

  test('exists however wrong the clock is', () => {
    for (const date of ['1970-01-01', '1969-12-31', '1901-05-09', '9999-12-31']) expect(CHALLENGES).toContain(chooseChallenge(date));
  });
});

// Everyone plays the same one on a date, so what is already in the list never moves to another.
test.each([
  ['2026-12-24', 'building-site/2'],
  ['2027-01-07', 'daily/supermarket-5-flower-stand-kitchen-roll'],
  ['2027-02-14', 'daily/bedroom-5-armchair-school-chair'],
])('%s keeps its challenge', (date, name) => expect(nameChallenge(chooseChallenge(date))).toBe(name));

describe('the list', () => {
  test('never has the same World two days in a row', () => {
    CHALLENGES.forEach(({ level }, index) => {
      const next = CHALLENGES[(index + 1) % CHALLENGES.length]!;
      expect(level.split('/')[0]).not.toBe(next.level.split('/')[0]);
    });
  });

  test('has no entry twice', () => {
    expect(new Set(CHALLENGES.map(nameChallenge)).size).toBe(CHALLENGES.length);
  });

  // `pnpm bot:check` proves that each can also be beaten: a Level as itself, and a variation by its name.
  test.each(CHALLENGES.map((challenge) => [nameChallenge(challenge), challenge] as const))('%s is valid, and different from its Level if it says so', (name, challenge) => {
    expect(existsSync(findChallengeFile(challenge))).toBe(true);
    const { file } = readChallenge(challenge);
    if (!challenge.changes) return;
    expect(file).toMatchObject(challenge.changes);
    expect(Object.keys(challenge.changes).filter((key) => !['targets', 'timeLimit', 'specialRules', 'seed'].includes(key))).toEqual([]);
    expect(findVariation(name)).toBe(challenge);
  });
});

describe('choosing the variations that the Bot plays again', () => {
  const [city, farmyard] = ['packages/levels/worlds/city/5.json', 'packages/levels/worlds/farmyard/2.json'];
  const variations = [{ path: 'daily/city-5-bench', file: city }, { path: 'daily/farmyard-2-fence', file: farmyard }];

  test('are those of a Level that changed', () => {
    expect(selectVariations(variations, [farmyard, 'README.md'])).toEqual([variations[1]]);
    expect(selectVariations(variations, ['README.md'])).toEqual([]);
  });

  test.each([DAILY_FILE, 'packages/simulation/src/simulation.ts'])('are all of them when %s changes', (file) => {
    expect(selectVariations(variations, [file])).toEqual(variations);
  });
});
