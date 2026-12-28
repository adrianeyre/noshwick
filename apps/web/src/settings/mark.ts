import { prefersStillness, subscribeToStillness } from '../stillness.ts';
import { settings } from './settings.ts';

/** Keeps the page marked with the settings that style.css depends on. */
export function markSettings(): void {
  const { dataset } = document.documentElement;
  const mark = () => {
    dataset['motion'] = prefersStillness() ? 'reduced' : 'full';
    dataset['hand'] = settings.get().leftHanded ? 'left' : 'right';
  };
  mark();
  subscribeToStillness(mark);
}
