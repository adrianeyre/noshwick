import { attempt, type Memory } from '../storage.ts';

/** The event in which Chromium's browsers offer to install the game, which TypeScript doesn't know. */
interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

/**
 * How the game can be installed here: with a button, or by the player from the Share menu of an iPhone or iPad or the File
 * menu of Safari on a Mac. `unknown` is a browser that may have its own way or none, and `installed` is the installed game.
 */
export type InstallWay = 'button' | 'share' | 'dock' | 'unknown' | 'installed';

/** As much of the browser as says how it installs a game. */
export interface InstallDevice {
  readonly userAgent: string;
  readonly touchPoints: number;
  /** Whether this is the installed game already. */
  readonly isInstalled: boolean;
}

/** Finds the way for a browser that has offered nothing itself. */
export function findWay({ userAgent, touchPoints, isInstalled }: InstallDevice): InstallWay {
  if (isInstalled) return 'installed';
  // An iPad says that it is a Mac, but no Mac has a touchscreen.
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'share';
  // Every other browser on a Mac names itself as well.
  if (/Macintosh.*Version\/[\d.]+ Safari\//.test(userAgent)) return 'dock';
  return 'unknown';
}

/** Different Levels cleared before installing is suggested. By then the player likes the game, has progress to lose, and has just opened a second World. */
export const SUGGEST_AFTER = 3;
const SUGGESTED = 'noshwick.install-suggested';

function readBrowser(): InstallDevice {
  const isInstalled = ['standalone', 'fullscreen', 'minimal-ui'].some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches);
  return { userAgent: navigator.userAgent, touchPoints: navigator.maxTouchPoints, isInstalled: isInstalled || (navigator as { standalone?: boolean }).standalone === true };
}

/** Knows how the game can be installed, and suggests it once in the life of a save. */
export class Install {
  readonly #listeners = new Set<() => void>();
  readonly #device: () => InstallDevice;
  readonly #memory: () => Memory;
  #offer: InstallEvent | null = null;
  #isInstalled = false;
  /** Whether the suggestion is on the screen in this visit, once that has been decided. */
  #isSuggesting: boolean | undefined;

  constructor(device: () => InstallDevice, memory: () => Memory) {
    this.#device = device;
    this.#memory = memory;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getWay = (): InstallWay => (this.#isInstalled ? 'installed' : this.#offer ? 'button' : findWay(this.#device()));

  /** Browsers make their offer early, and only once. */
  listen(target: EventTarget): void {
    target.addEventListener('beforeinstallprompt', (event) => {
      // Without this, some would suggest it by themselves, at a moment of their own.
      event.preventDefault();
      this.#offer = event as InstallEvent;
      this.#tell();
    });
    target.addEventListener('appinstalled', () => {
      this.#isInstalled = true;
      this.dismiss();
    });
  }

  /** Opens the browser's own question. */
  async ask(): Promise<void> {
    const offer = this.#offer;
    // It can be used only once. A browser that is still willing makes another.
    this.#offer = null;
    this.dismiss();
    await offer?.prompt();
  }

  /** Whether to suggest it now. It stays until it is dismissed or the page is closed, and never comes back. */
  suggests(clears: number): boolean {
    const way = this.getWay();
    if (way === 'unknown' || way === 'installed') return false;
    if (this.#isSuggesting === undefined) {
      if (clears < SUGGEST_AFTER) return false;
      // Without a memory it would come back at every visit, so it doesn't come at all.
      this.#isSuggesting = attempt(() => this.#memory().getItem(SUGGESTED) === null && (this.#memory().setItem(SUGGESTED, 'yes'), true)) ?? false;
    }
    return this.#isSuggesting;
  }

  dismiss(): void {
    this.#isSuggesting = false;
    this.#tell();
  }

  #tell(): void {
    for (const listener of this.#listeners) listener();
  }
}

export const install = new Install(readBrowser, () => localStorage);
