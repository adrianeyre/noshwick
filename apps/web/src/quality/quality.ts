import { type Detail, DETAILS, lowerDetail } from '@noshwick/models';
import { attempt, type Memory } from '../storage.ts';
import { chooseQuality, type Device } from './choose.ts';

/** What the player asked for: a quality level, or to leave it to the game. */
export type QualityChoice = 'automatic' | Detail;
export const QUALITY_CHOICES: readonly QualityChoice[] = ['automatic', ...DETAILS];

const CHOICE = 'noshwick.quality';
/** The level that the game lowered itself to, so that the next visit doesn't begin with slow frames again. */
const LOWERED = 'noshwick.quality.lowered';

/** How much detail to draw. It never reaches the simulation, so it can't change what happens in a Level (ADR-0001). */
export class Quality {
  readonly #listeners = new Set<() => void>();
  readonly #readDevice: () => Device;
  readonly #memory: () => Memory;
  #choice: QualityChoice;
  #automatic: Detail | undefined;

  constructor(device: () => Device, memory: () => Memory) {
    this.#readDevice = device;
    this.#memory = memory;
    const stored = attempt(() => memory().getItem(CHOICE));
    this.#choice = QUALITY_CHOICES.find((choice) => choice === stored) ?? 'automatic';
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getChoice = (): QualityChoice => this.#choice;

  /** The quality level to draw at. */
  readonly getLevel = (): Detail => {
    if (this.#choice !== 'automatic') return this.#choice;
    if (!this.#automatic) {
      const best = chooseQuality(this.#readDevice());
      const lowered = attempt(() => this.#memory().getItem(LOWERED));
      this.#automatic = DETAILS.slice(DETAILS.indexOf(best)).find((level) => level === lowered) ?? best;
    }
    return this.#automatic;
  };

  /** Follows the player. Choosing automatic also forgets that the game had lowered it. */
  choose(choice: QualityChoice): void {
    this.#choice = choice;
    if (choice === 'automatic') {
      this.#automatic = undefined;
      attempt(() => this.#memory().removeItem(LOWERED));
    }
    attempt(() => this.#memory().setItem(CHOICE, choice));
    this.#tell();
  }

  /** Goes down one level because the device is too slow, unless the player chose the level. */
  lower(): void {
    if (this.#choice !== 'automatic') return;
    const level = this.getLevel();
    const next = lowerDetail(level);
    if (next === level) return;
    this.#automatic = next;
    attempt(() => this.#memory().setItem(LOWERED, next));
    this.#tell();
  }

  #tell(): void {
    for (const listener of this.#listeners) listener();
  }
}

/** Asks for the name of the graphics chip. Browsers that keep it private give a general one. */
function readGraphics(): string {
  const context = document.createElement('canvas').getContext('webgl');
  if (!context) return '';
  const facts = context.getExtension('WEBGL_debug_renderer_info');
  const name: unknown = context.getParameter(facts ? facts.UNMASKED_RENDERER_WEBGL : context.RENDERER);
  // Browsers allow only a few contexts at once.
  context.getExtension('WEBGL_lose_context')?.loseContext();
  return String(name);
}

function readDevice(): Device {
  const { deviceMemory, hardwareConcurrency } = navigator as Navigator & { deviceMemory?: number };
  return {
    touch: window.matchMedia('(pointer: coarse)').matches,
    pixels: window.screen.height * window.devicePixelRatio,
    memory: deviceMemory,
    cores: hardwareConcurrency || undefined,
    graphics: readGraphics(),
  };
}

export const quality = new Quality(readDevice, () => localStorage);
