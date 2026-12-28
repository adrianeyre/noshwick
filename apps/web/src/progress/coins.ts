/** What earns Coins, and how many. Prices are beside what they buy, in cosmetics/catalogue.ts and avatar/appearance.ts. */
export const COINS = {
  /** The first clear of a Level, which comes with its 1st Star. */
  firstClear: 20,
  /** Each of the 2nd and 3rd Stars, the first time that a Level gives it. */
  star: 10,
  achievement: 25,
  /** The first clear of the Daily Challenge on each date. */
  dailyChallenge: 20,
} as const;
