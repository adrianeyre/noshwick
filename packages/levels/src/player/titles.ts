/**
 * A title is two numbers, one place in each of these lists, so that nobody can write anything of their own in a
 * link. Players' Levels and links keep the numbers: words are only ever added at the end, and never moved or removed.
 * The tests go through every pair for anything that shouldn't be in a children's game.
 */
export const FIRST_WORDS = [
  'Big', 'Bouncy', 'Brave', 'Breezy', 'Bright', 'Busy', 'Cheerful', 'Clever', 'Cosy', 'Curious',
  'Dizzy', 'Early', 'Fancy', 'Friendly', 'Giant', 'Giggly', 'Golden', 'Grand', 'Happy', 'Hidden',
  'Jolly', 'Little', 'Lucky', 'Magic', 'Merry', 'Mighty', 'Mini', 'Musical', 'Mysterious', 'Perfect',
  'Playful', 'Puzzling', 'Quick', 'Quiet', 'Secret', 'Shiny', 'Silly', 'Sleepy', 'Sparkling', 'Speedy',
  'Splendid', 'Sunny', 'Super', 'Tidy', 'Tiny', 'Topsy-turvy', 'Wacky', 'Whizzy', 'Windy', 'Wobbly',
] as const;

export const SECOND_WORDS = [
  'Adventure', 'Afternoon', 'Challenge', 'Clear-out', 'Collection', 'Corner', 'Dash', 'Day out', 'Discovery', 'Expedition',
  'Feast', 'Festival', 'Gathering', 'Holiday', 'Island', 'Journey', 'Jumble', 'Lunch', 'Market', 'Maze',
  'Mission', 'Morning', 'Muddle', 'Museum', 'Parade', 'Party', 'Picnic', 'Playground', 'Puzzle', 'Quest',
  'Rush', 'Scramble', 'Show', 'Snack', 'Square', 'Street', 'Supper', 'Surprise', 'Tour', 'Town',
  'Trail', 'Treasure', 'Voyage', 'Tumble', 'Village', 'Wander', 'Weekend', 'Whirl', 'World', 'Yard',
] as const;

/** A place in the list of first words, and one in the list of second words. */
export type Title = readonly [first: number, second: number];

/** The words of a title, such as "Busy Morning". */
export function readTitle([first, second]: Title): string {
  return `${FIRST_WORDS[first] ?? FIRST_WORDS[0]} ${SECOND_WORDS[second] ?? SECOND_WORDS[0]}`;
}

/** A title chosen by `random`, which returns a number from 0 up to 1. */
export function chooseTitle(random: () => number = Math.random): Title {
  return [Math.floor(random() * FIRST_WORDS.length), Math.floor(random() * SECOND_WORDS.length)];
}
