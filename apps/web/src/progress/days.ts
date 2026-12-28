const two = (value: number) => String(value).padStart(2, '0');

/** The date where the player is, such as "2026-12-24". */
export function toLocalDate(now: Date): string {
  return `${String(now.getFullYear()).padStart(4, '0')}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/**
 * The Cosmetic that each number of Days Played gives. They can also be bought before then, and the milestone then gives
 * their price in Coins instead.
 */
export const MILESTONES: readonly { readonly days: number; readonly cosmetic: string }[] = [
  { days: 3, cosmetic: 'crumbs' },
  { days: 7, cosmetic: 'petals' },
  { days: 14, cosmetic: 'paw-prints' },
  { days: 30, cosmetic: 'night-sky' },
];
