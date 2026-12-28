/** The part of the browser's storage manager that this uses. */
export type StorageManagerLike = Pick<StorageManager, 'persist' | 'persisted'>;

/**
 * Asks the browser to keep the save even when the device runs low on space. Some browsers ask the player, so this
 * waits until there is progress to lose and asks at most once in each visit.
 */
export class Protection {
  readonly #manager: () => StorageManagerLike | undefined;
  #asked = false;

  constructor(manager: () => StorageManagerLike | undefined) {
    this.#manager = manager;
  }

  async ask(): Promise<void> {
    const manager = this.#manager();
    if (this.#asked || !manager?.persist) return;
    this.#asked = true;
    try {
      if (!(await manager.persisted())) await manager.persist();
    } catch {
      // The save then has the same protection as any other site's.
    }
  }
}

export const protection = new Protection(() => navigator.storage as StorageManager | undefined);
