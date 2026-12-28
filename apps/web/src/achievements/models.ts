const PREFIX = 'achievement ';

/** The kind of an achievement's model, which is in the folder "achievement-first-bite" for "first-bite". */
export function modelOf(id: string): string {
  return PREFIX + id.replaceAll('-', ' ');
}

/** Whether a kind of model is an achievement, and so never stands in a Level. */
export function isAchievement(kind: string): boolean {
  return kind.startsWith(PREFIX);
}
