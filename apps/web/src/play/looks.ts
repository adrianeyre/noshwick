import { chooseSymbols, type KeySymbol, type LevelFile, type Material, type Shape, type Vec3 } from '@noshwick/simulation';

/** How a kind of object is drawn, in the Level and as an icon, unless it has a model of its own. */
export interface Look {
  readonly kind: string;
  readonly shape: Shape;
  readonly size: Vec3;
  readonly material: Material;
  readonly colour: string;
  readonly isTarget: boolean;
  /** For a key, the symbol that it shares with its gate. */
  readonly symbol?: KeySymbol;
  /** The address of a picture of its model, once that has loaded. */
  readonly picture?: string;
}

const COLOURS: Readonly<Record<Material, readonly string[]>> = {
  wood: ['#d9975b', '#b5713f', '#e6b87a', '#99603a'],
  metal: ['#7fa8c9', '#9aa7b8', '#5f8fa8', '#b9c6d3'],
  stone: ['#b9b0a6', '#93908f', '#cfc3ae'],
  plastic: ['#ef5b6b', '#8f6bd9', '#2fa7b5', '#f58a3c'],
  soft: ['#ff9447', '#f4cf57', '#f28bab', '#c7a0e6'],
};

/** The look of every kind in a Level. Kinds of the same material get different colours while there are enough. */
export function chooseLooks({ objects, targets }: Pick<LevelFile, 'objects' | 'targets'>): readonly Look[] {
  const used = new Map<Material, number>();
  return Object.entries(objects).map(([kind, { shape, size, material }]) => {
    const count = used.get(material) ?? 0;
    used.set(material, count + 1);
    const colours = COLOURS[material];
    return { kind, shape, size, material, colour: colours[count % colours.length]!, isTarget: targets.includes(kind) };
  });
}

/** The look of every kind in a whole Level, whose keys look like keys. */
export function looksOf(level: LevelFile): readonly Look[] {
  const symbols = chooseSymbols(level.obstacles);
  return chooseLooks(level).map((look) => {
    const symbol = symbols.get(look.kind);
    return symbol ? { ...look, symbol } : look;
  });
}
