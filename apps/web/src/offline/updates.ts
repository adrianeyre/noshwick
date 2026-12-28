import { ADOPT, APP_CACHE } from './caches.ts';

/** Milliseconds between looks for a new version while the game stays open, as it can for days once it is installed. */
const LOOK_AGAIN = 60 * 60_000;
/** Milliseconds that a player who can't go on without the new version waits for it. */
const PATIENCE = 20_000;

function whenInstalled(worker: ServiceWorker): Promise<boolean> {
  return new Promise((resolve) => {
    const look = () => {
      if (worker.state === 'installing') return;
      worker.removeEventListener('statechange', look);
      resolve(worker.state !== 'redundant');
    };
    worker.addEventListener('statechange', look);
    setTimeout(() => resolve(false), PATIENCE);
    look();
  });
}

/** Keeps the game on the device, and says when a new version is ready. Only the player decides when to change to it. */
export class Updates {
  readonly #listeners = new Set<() => void>();
  #registration: ServiceWorkerRegistration | undefined;
  #isReady = false;
  #isAdopting = false;
  #looked = 0;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Whether a new version is on the device and waits for the player. */
  readonly isReady = (): boolean => this.#isReady;

  /** Starts once the page has loaded, so that it never holds up the first visit. */
  start(): void {
    if (!('serviceWorker' in navigator)) return;
    if (document.readyState === 'complete') void this.#register();
    else window.addEventListener('load', () => void this.#register(), { once: true });
  }

  /** Changes to the new version, which reloads the page. */
  adopt(): void {
    this.#isAdopting = true;
    const waiting = this.#registration?.waiting;
    // Without one, another tab has already changed to it.
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a service worker takes none
    if (waiting) waiting.postMessage(ADOPT);
    else window.location.reload();
  }

  /** Gets the new version now, for a page that is too old to go on. */
  async renew(): Promise<void> {
    await this.#registration?.update().catch(() => {});
    const next = this.#registration?.waiting ?? this.#registration?.installing;
    if (next && (await whenInstalled(next))) {
      this.adopt();
      return;
    }
    // Otherwise the old version would open again, so the page comes from the network this time.
    await this.#registration?.unregister().catch(() => false);
    window.location.reload();
  }

  /** Whether no newer version has begun to arrive. An older page must not delete what a newer one has downloaded. */
  async isNewest(): Promise<boolean> {
    if (!('caches' in globalThis)) return true;
    const newest = (await caches.keys()).findLast((name) => name.startsWith(APP_CACHE));
    const code = document.querySelector<HTMLScriptElement>('script[type=module][src]')?.src;
    return !newest || !code || (await (await caches.open(newest)).match(code, { ignoreVary: true })) !== undefined;
  }

  async #register(): Promise<void> {
    const { serviceWorker } = navigator;
    let wasControlled = serviceWorker.controller !== null;
    serviceWorker.addEventListener('controllerchange', () => {
      if (this.#isAdopting) window.location.reload();
      // Another tab has changed to a new version. The first version of all takes over without a word.
      else if (wasControlled) this.#show();
      wasControlled = true;
    });
    let registration: ServiceWorkerRegistration | undefined;
    try {
      registration = await serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    } catch (error) {
      // The game then needs the network to open, as in a private window.
      console.warn(error);
    }
    if (!registration) return;
    this.#registration = registration;
    this.#looked = Date.now();
    this.#follow(registration);
    registration.addEventListener('updatefound', () => this.#follow(registration));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || Date.now() - this.#looked < LOOK_AGAIN) return;
      this.#looked = Date.now();
      void registration.update().catch(() => {});
    });
  }

  #follow({ waiting, installing, active }: ServiceWorkerRegistration): void {
    // The first version of all waits for a moment too.
    if (waiting && active) this.#show();
    installing?.addEventListener('statechange', () => {
      if (installing.state === 'installed' && active) this.#show();
    });
  }

  #show(): void {
    this.#isReady = true;
    for (const listener of this.#listeners) listener();
  }
}

export const updates = new Updates();
