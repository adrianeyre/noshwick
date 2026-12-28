/** Levels of detail, best first. A quality level has the same name as the best detail that it draws. */
export const DETAILS = ['high', 'medium', 'low'] as const;

export type Detail = (typeof DETAILS)[number];

/** The next level of detail down, or the same one if there is none. */
export function lowerDetail(detail: Detail): Detail {
  return DETAILS[DETAILS.indexOf(detail) + 1] ?? detail;
}

/**
 * Every level of detail that a quality level draws, best first: nearby objects use the best and distant ones the
 * rest. Each quality level includes all of the next one down, so lowering it never downloads anything.
 */
export function detailsFor(quality: Detail): readonly Detail[] {
  return DETAILS.slice(DETAILS.indexOf(quality));
}

/** The best detail for scenery, which stands beyond the edge of a Level and so is never close. */
export function sceneryDetail(quality: Detail): Detail {
  return lowerDetail(quality);
}
