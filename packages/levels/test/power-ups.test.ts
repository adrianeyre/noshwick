import { expect, test } from 'vitest';
import { findLevelFiles, readLevel } from '../src/files.ts';
import { REGIONS } from '../src/map.ts';

const EVERYDAY = REGIONS.everyday.map((name) => `/worlds/${name.replaceAll(' ', '-')}/`);
const LEVELS = findLevelFiles().filter((file) => EVERYDAY.some((world) => file.includes(world))).map((file) => readLevel(file));

// Issue 156: a player who missed one the first time meets it again.
test.each(['magnet', 'freeze', 'giant', 'shield', 'radar'] as const)("%s is in at least two of the Everyday Region's 1,000 Levels", (type) => {
  expect(LEVELS).toHaveLength(1000);
  expect(LEVELS.filter(({ level }) => level.powerUps?.some((each) => each.type === type)).length).toBeGreaterThanOrEqual(2);
});
