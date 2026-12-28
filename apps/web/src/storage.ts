/** Where something small is kept between visits. */
export type Memory = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Tries something that the browser may refuse. Storage can be blocked, and whatever is chosen then lasts until the page is closed. */
export function attempt<Result>(act: () => Result): Result | undefined {
  try {
    return act();
  } catch {
    return undefined;
  }
}
