import type { KeySymbol, PowerUpType } from '@noshwick/simulation';

// Each icon is one outline on a square of 24, used both on the screen and, made solid, in the Level, so that the two
// always match. They differ in shape and never only in colour.

/** A snowflake: one arm, turned six times. */
function createSnowflake(): string {
  const side = [[1.9, 1], [4.7, 1], [6.8, 3.6], [8.3, 2.4], [7.2, 1], [10.8, 1]] as const;
  const arm = [...side, ...side.toReversed().map(([along, across]) => [along, -across] as const)];
  const points = Array.from({ length: 6 }, (_, index) => {
    const angle = (index * Math.PI) / 3;
    // Clockwise around the arm, so that the outline never crosses itself.
    return arm.toReversed().map(([along, across]) => {
      const x = 12 + along * Math.cos(angle) - across * Math.sin(angle);
      const y = 12 + along * Math.sin(angle) + across * Math.cos(angle);
      return `${x.toFixed(2)} ${y.toFixed(2)}`;
    });
  });
  return `M${points.flat().join('L')}z`;
}

export const SYMBOL_PATHS: Readonly<Record<KeySymbol, string>> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3l-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z',
  heart: 'M12 20.8C5.2 15.8 2.5 12.2 2.5 8.6 2.5 5.5 4.8 3.5 7.3 3.5c2 0 3.7 1 4.7 2.9 1-1.9 2.7-2.9 4.7-2.9 2.5 0 4.8 2 4.8 5.1 0 3.6-2.7 7.2-9.5 12.2z',
  moon: 'M15.2 2.7A9.6 9.6 0 1 0 21.3 15.4 8 8 0 0 1 15.2 2.7z',
  diamond: 'M12 1.8L19.8 12 12 22.2 4.2 12z',
  drop: 'M12 1.8c4.2 5.2 7.2 8.8 7.2 12.8a7.2 7.2 0 0 1-14.4 0C4.8 10.6 7.8 7 12 1.8z',
  bolt: 'M14 1.8L4 13.8h6.3L8.5 22.2 20 9.8h-6.8z',
};

/** Each symbol has a colour too, but nothing depends on telling them apart. */
export const SYMBOL_COLOURS: Readonly<Record<KeySymbol, string>> = {
  star: '#e8a400',
  heart: '#d6336c',
  moon: '#4263c9',
  diamond: '#0c8f8f',
  drop: '#2f86d6',
  bolt: '#8a4fd0',
};

export const POWER_UP_PATHS: Readonly<Record<PowerUpType, string>> = {
  magnet: 'M3.3 3h5.4v9.3a3.3 3.3 0 0 0 6.6 0V3h5.4v9.3a8.7 8.7 0 0 1-17.4 0z',
  freeze: createSnowflake(),
  giant: 'M1.2 12L8 5.2v4.3h8V5.2L22.8 12 16 18.8v-4.3H8v4.3z',
  shield: 'M12 1.8l8.6 3v6.7c0 5-3.5 8.7-8.6 10.7-5.1-2-8.6-5.7-8.6-10.7V4.8z',
  radar: 'M12 1.8l7.8 20L12 17.2 4.2 21.8z',
};

export const POWER_UP_COLOURS: Readonly<Record<PowerUpType, string>> = {
  magnet: '#e23b4e',
  freeze: '#2f9fe0',
  giant: '#2fa84f',
  shield: '#8a5fe0',
  radar: '#f08a1c',
};

/** A kettlebell, whose handle has a hole in it. */
export const WEIGHT_PATH = 'M8.1 8.6a4.7 4.7 0 1 1 7.8 0h1.7l3.2 12.6H3.2L6.4 8.6zM12 3.7a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z';
/** A flame with a smaller one inside it. */
export const FLAME_PATH = 'M12.6 1.6c.6 4-1.1 5.6-3 7.8-.5-1-.7-1.9-.6-3.1C6 8.8 4.3 11.7 4.3 14.8a7.7 7.7 0 0 0 15.4 0c0-5-3.3-9.4-7.1-13.2zM12 20.3a3.5 3.5 0 0 1-3.5-3.5c0-2 1.5-3.2 3.1-5.4 1.9 1.6 3.9 3.4 3.9 5.4A3.5 3.5 0 0 1 12 20.3z';
/** A crate that hangs from the hook of a crane. */
export const LOAD_PATH = 'M10.8 1.5h2.4v4.3l6.9 5.4v1.4h.4v9.6h-17v-9.6h.4v-1.4l6.9-5.4zM12 7.9l-5.6 4.4h11.2z';
/** Two eyes that peek out from under an edge, for furniture that hides something. */
export const HIDING_PATH =
  'M2 4.2h20v4.2H2zM7.3 10.4c2.4 0 4.2 2.3 4.2 5.2s-1.8 5.2-4.2 5.2-4.2-2.3-4.2-5.2 1.8-5.2 4.2-5.2zM16.7 10.4c2.4 0 4.2 2.3 4.2 5.2s-1.8 5.2-4.2 5.2-4.2-2.3-4.2-5.2 1.8-5.2 4.2-5.2zM8 13.2a1.9 2.3 0 1 0 0 4.6 1.9 2.3 0 0 0 0-4.6zM16 13.2a1.9 2.3 0 1 0 0 4.6 1.9 2.3 0 0 0 0-4.6z';
export const BOMB_PATH = 'M10 8a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM13.6 6.7l3.7 3.7 2-2-3.7-3.7zM18.2 4.8l2.6-2.6 1 1-2.6 2.6z';
