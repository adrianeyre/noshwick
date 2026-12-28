/** Where the save is kept. Contents are whatever was stored, which may be broken or from another version. */
export interface SaveDatabase {
  /** Returns undefined for a new player. */
  read(): Promise<unknown>;
  /**
   * Replaces what is stored with what `change` makes of it, as one step that either happens as a whole or not at all.
   * If `change` throws, nothing is stored.
   */
  update<Result>(change: (stored: unknown) => Result): Promise<Result>;
  /** Stores something new and keeps what was there under another name. */
  replace(save: unknown): Promise<void>;
}

const NAME = 'noshwick';
const STORE = 'saves';
const KEY = 'progress';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);
    request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE));
    request.addEventListener('error', () => reject(request.error));
    request.addEventListener('success', () => {
      // Lets a later version of the game, in another tab, change the database.
      request.result.addEventListener('versionchange', () => request.result.close());
      resolve(request.result);
    });
  });
}

/** Keeps the save in IndexedDB. A transaction that the browser can't finish, because the page closes, leaves no trace. */
export class BrowserDatabase implements SaveDatabase {
  #opened: Promise<IDBDatabase> | undefined;

  async read(): Promise<unknown> {
    let found: unknown;
    await this.#run('readonly', (store) => {
      const request = store.get(KEY);
      request.addEventListener('success', () => (found = request.result));
    });
    return found;
  }

  async update<Result>(change: (stored: unknown) => Result): Promise<Result> {
    let outcome: { readonly result: Result } | { readonly error: unknown } | undefined;
    const finished = this.#run('readwrite', (store) => {
      const request = store.get(KEY);
      request.addEventListener('success', () => {
        try {
          const result = change(request.result);
          outcome = { result };
          store.put(result, KEY);
          // Without this, the browser first asks the page whether there is more, which it can't if the page has just closed.
          store.transaction.commit();
        } catch (error) {
          outcome = { error };
          store.transaction.abort();
        }
      });
    });
    await finished.catch((error: unknown) => {
      // The reason that it was called off is more useful than that it was.
      throw outcome && 'error' in outcome ? outcome.error : error;
    });
    return (outcome as { readonly result: Result }).result;
  }

  async replace(save: unknown): Promise<void> {
    await this.#run('readwrite', (store) => {
      const request = store.get(KEY);
      request.addEventListener('success', () => {
        if (request.result !== undefined) store.put(request.result, `set aside ${new Date().toISOString()}`);
        store.put(save, KEY);
      });
    });
  }

  /** Starts a transaction, opening the database again if the browser has closed it, as phones do to a page in the background. */
  async #begin(mode: IDBTransactionMode): Promise<IDBTransaction> {
    // Strict waits until it is really on the disk, which matters more here than speed.
    const begin = async () => (await (this.#opened ??= openDatabase())).transaction(STORE, mode, { durability: 'strict' });
    try {
      return await begin();
    } catch {
      this.#opened = undefined;
      return begin();
    }
  }

  async #run(mode: IDBTransactionMode, act: (store: IDBObjectStore) => void): Promise<void> {
    const transaction = await this.#begin(mode);
    await new Promise<void>((resolve, reject) => {
      transaction.addEventListener('complete', () => resolve());
      transaction.addEventListener('abort', () => reject(transaction.error ?? new Error('The save was called off')));
      act(transaction.objectStore(STORE));
    });
  }
}
