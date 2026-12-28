import { type LevelFile, parseLevel } from '@noshwick/simulation';

const FILES = import.meta.glob<object>('../../../packages/levels/worlds/*/*.json', { eager: true, import: 'default' });

/** Every Level of every World. */
export function readLevels(): { readonly world: string; readonly name: string; readonly file: LevelFile }[] {
  return Object.entries(FILES).map(([path, json]) => {
    const [world, name] = path.split('/').slice(-2) as [string, string];
    return { world, name: name.replace('.json', ''), file: parseLevel(json) };
  });
}
