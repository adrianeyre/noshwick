/** Whether there is a connection, as far as anyone can tell. A phone can say that it is online when nothing arrives. */
export class Connection {
  readonly #listeners = new Set<() => void>();
  #isLost = false;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    window.addEventListener('online', this.#change);
    window.addEventListener('offline', this.#change);
    return () => {
      this.#listeners.delete(listener);
      if (this.#listeners.size > 0) return;
      window.removeEventListener('online', this.#change);
      window.removeEventListener('offline', this.#change);
    };
  };

  readonly isOffline = (): boolean => this.#isLost || !navigator.onLine;

  /** Takes note of whether something could be downloaded. */
  report(arrived: boolean): void {
    if (this.#isLost === !arrived) return;
    this.#isLost = !arrived;
    this.#tell();
  }

  /** The device knows better than an earlier failure. */
  readonly #change = () => {
    this.#isLost = false;
    this.#tell();
  };

  #tell(): void {
    for (const listener of this.#listeners) listener();
  }
}

export const connection = new Connection();
