/** The screens besides Levels, by their address. The accessibility tests go through all of them. */
export const SCREENS = ['', 'avatar', 'album', 'shop', 'achievements', 'settings', 'credits', 'privacy', 'endless', 'courses', 'my-levels'] as const;
export type ScreenId = (typeof SCREENS)[number];

let previous: string | null = null;

const COURSE = /^course\/([1-9]\d*)$/;
export const courseAddress = (course: number): string => `course/${course}`;

/** The Course that an address shows on the Map, such as "course/12", or null for any other address. */
export function readCourse(address: string): number | null {
  const [, course] = COURSE.exec(address) ?? [];
  return course === undefined ? null : Number(course);
}

const MY_LEVEL = /^my-levels\/([a-z0-9]+)(\/edit)?$/;
export const MY_LEVELS = 'my-levels';
export const myLevelAddress = (id: string, isEditing = false): string => `${MY_LEVELS}/${id}${isEditing ? '/edit' : ''}`;

/** The Level of the player's own that an address opens, and whether to change it, or null for any other address. */
export function readMyLevel(address: string): { readonly id: string; readonly isEditing: boolean } | null {
  const [, id, edit] = MY_LEVEL.exec(address) ?? [];
  return id === undefined ? null : { id, isEditing: edit !== undefined };
}

/** What comes before a whole Level in the address that a shared link opens. */
export const SHARED = 'shared/';

/** The Level that a shared link holds, as text that nobody has read yet, or null for any other address. */
export const readShared = (address: string): string | null => (address.startsWith(SHARED) ? address.slice(SHARED.length) : null);

/** Shows another Course on the Map. It takes the place of the last one, so that the back button leaves the Map at once. */
export function showCourse(course: number): void {
  window.location.replace(`#${courseAddress(course)}`);
}

export const readAddress = (): string => window.location.hash.slice(1);

/** Follows which screen or Level is open, which is part of the page's address, so the browser's back button works. */
export function subscribeToAddress(listener: () => void): () => void {
  const follow = ({ oldURL }: HashChangeEvent) => {
    previous = new URL(oldURL).hash.slice(1);
    listener();
  };
  window.addEventListener('hashchange', follow);
  return () => window.removeEventListener('hashchange', follow);
}

/** What was open before in this visit, or null if this is the first. */
export function cameFrom(): string | null {
  return previous;
}
