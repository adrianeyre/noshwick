import type { Detail } from '@noshwick/models';

/** What the browser says about a device. It leaves out whatever it doesn't know. */
export interface Device {
  /** Whether it is used mainly by touch, like a phone or tablet. */
  readonly touch: boolean;
  /** Physical pixels down the screen. */
  readonly pixels: number;
  /** Gigabytes, rounded down by the browser and never more than 8. */
  readonly memory: number | undefined;
  readonly cores: number | undefined;
  /** The name of what draws the graphics. */
  readonly graphics: string;
}

/** Fewest pixels down the screen on which high detail can be told from medium in the closest view. */
export const PIXELS_FOR_HIGH = 850;

/** The processor draws everything on a computer without a graphics chip, which is very slow. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** The quality level to start with on a device. Its frame rate then shows whether that was too high. */
export function chooseQuality({ touch, pixels, memory = 8, cores = 8, graphics }: Device): Detail {
  if (SOFTWARE.test(graphics) || memory <= 2 || cores <= 2) return 'low';
  if (touch || memory <= 4 || cores <= 4 || pixels < PIXELS_FOR_HIGH) return 'medium';
  return 'high';
}

/** Frames per second below which a quality level is too high. The aims are 60 on a desktop and 30 on a phone. */
const SLOW: Readonly<Record<Detail, number>> = { high: 45, medium: 27, low: 0 };
/** Seconds at first in which slow frames don't count, because loading causes them. */
const SETTLING = 3;
/** Seconds over which each frame rate is measured, and how many more slow measurements than others are too many. */
const MEASURE = 1;
const PATIENCE = 5;
/** Seconds. One longer frame means that the page was in the background, and two in a row that the device is very slow. */
const LONGEST_FRAME = 1;

/** Notices when the frame rate stays low. A short stutter is not enough. */
export class FrameWatch {
  #settling = SETTLING;
  #seconds = 0;
  #frames = 0;
  #slow = 0;
  #wasLong = false;

  /** Counts one frame. Returns whether the quality is too high for the device. */
  isTooSlow(seconds: number, quality: Detail): boolean {
    const wasLong = this.#wasLong;
    this.#wasLong = seconds > LONGEST_FRAME;
    if (this.#wasLong && !wasLong) return false;
    if (this.#settling > 0) {
      this.#settling -= seconds;
      return false;
    }
    this.#seconds += seconds;
    this.#frames += 1;
    if (this.#seconds < MEASURE) return false;
    const isSlow = this.#frames / this.#seconds < SLOW[quality];
    this.#seconds = 0;
    this.#frames = 0;
    this.#slow = Math.max(0, this.#slow + (isSlow ? 1 : -1));
    return this.#slow >= PATIENCE;
  }
}
