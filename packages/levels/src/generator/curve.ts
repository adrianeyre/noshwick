import { MOST_TIERS } from '@noshwick/simulation';

/** Levels in a World once every Course is made. */
export const COURSES = 100;
/** Every tenth Course is a Finale Course, in which each World's Landmark falls. */
const BLOCK = 10;
/** The largest Level, the longest time limit and the most objects that any Course may have. */
export const LARGEST = { width: 80, depth: 66 } as const;
export const LONGEST = 180;
export const MOST_OBJECTS = 300;

/** What is known of a designed Level. The Courses between two of them lie between what those have. */
export interface Measure {
  readonly width: number;
  readonly depth: number;
  readonly timeLimit: number;
}

/** What a Course asks of every Level in it. */
export interface Step extends Measure {
  readonly course: number;
  readonly isFinale: boolean;
  readonly tiers: number;
  /** Objects to aim for. Walls, bombs and Power-ups come on top. */
  readonly objects: number;
  /** The share of the time that the Bot should have left. The lower it is, the harder the Level. */
  readonly timeLeft: number;
}

const between = (from: number, to: number, share: number) => from + (to - from) * share;

/** How far a Course has come through its block of ten, from 0 for the first to 1 for the Finale. A Finale is a step up of its own. */
const SHARES = [0, 0.09, 0.17, 0.24, 0.31, 0.38, 0.44, 0.5, 0.6, 1] as const;
/** The Bot's share of time left in the first ten Courses, which is what it is in the designed Levels, and between them. */
const TIME_LEFT = [0.7, 0.57, 0.5, 0.45, 0.4, 0.37, 0.35, 0.33, 0.3, 0.36] as const;
const OBJECTS = [63, 86, 98, 110, 121, 132, 142, 152, 164, 211] as const;
const TIERS = [3, 3, 3, 4, 4, 4, 5, 5, 5, 6] as const;

/** The nearest measures of a World on both sides of a Course, and how far the Course is from the one to the other. */
function around(designed: ReadonlyMap<number, Measure>, course: number): readonly [Measure, Measure, number] {
  const numbers = [...designed.keys()].toSorted((a, b) => a - b);
  const before = numbers.findLast((number) => number <= course);
  const after = numbers.find((number) => number >= course);
  if (before === undefined || after === undefined) throw new RangeError(`There is no designed Level on both sides of Course ${course}`);
  return [designed.get(before)!, designed.get(after)!, before === after ? 0 : (course - before) / (after - before)];
}

/**
 * What a Course asks of a Level, given the World's designed Levels. In the first ten Courses it lies between the
 * designed Levels on both sides. Each later block of ten starts larger than the block before it did, and smaller than
 * the last Finale, and climbs to a Finale that is a little larger and longer than the last. No Course is smaller than the
 * one ten before it, which matters where a designed Level is larger than the curve.
 */
export function planCourse(course: number, designed: ReadonlyMap<number, Measure>): Step {
  if (!Number.isInteger(course) || course < 1 || course > COURSES) throw new RangeError(`There is no Course ${course}. They go from 1 to ${COURSES}`);
  const place = (course - 1) % BLOCK;
  const block = (course - 1 - place) / BLOCK;
  const isFinale = place === BLOCK - 1;
  if (block === 0) {
    const [before, after, share] = around(designed, course);
    // A Finale is much larger than the Course before it, which stays nearer to the designed Level 8.
    const grown = place === BLOCK - 2 ? share * 0.6 : share;
    const side = (key: 'width' | 'depth') => Math.round(between(before[key], after[key], grown));
    return {
      course,
      isFinale,
      width: side('width'),
      depth: side('depth'),
      timeLimit: Math.round(between(before.timeLimit, after.timeLimit, share) / 5) * 5,
      tiers: TIERS[place]!,
      objects: OBJECTS[place]!,
      timeLeft: TIME_LEFT[place]!,
    };
  }

  const [first] = around(designed, 1);
  const [finale] = around(designed, BLOCK);
  // From 0 for the first block to 1 for the last.
  const far = block / (COURSES / BLOCK - 1);
  const share = SHARES[place]!;
  const side = (key: 'width' | 'depth') => {
    const largest = between(finale[key], LARGEST[key], far);
    const smallest = between(first[key], largest, 0.12 + 0.4 * far);
    return Math.round(between(smallest, largest, share));
  };
  const own = { width: side('width'), depth: side('depth') };
  const { width, depth } = planCourse(course - BLOCK, designed);
  return {
    course,
    isFinale,
    ...(own.width * own.depth < width * depth ? { width, depth } : own),
    timeLimit: Math.round(between(between(100, 135, far), between(155, LONGEST, far), share) / 5) * 5,
    tiers: isFinale ? MOST_TIERS : place < 3 ? 4 : 5,
    objects: Math.round(between(between(105, 175, far), between(215, 280, far), share)),
    timeLeft: isFinale ? between(0.35, 0.28, far) : between(between(0.48, 0.38, far), between(0.29, 0.22, far), place / (BLOCK - 2)),
  };
}
