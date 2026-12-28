import { useSyncExternalStore } from 'react';
import { text } from '../text.ts';
import { quality, QUALITY_CHOICES, type QualityChoice } from './quality.ts';

/** Lets the player choose how much detail to draw. */
export function QualitySelect() {
  const choice = useSyncExternalStore(quality.subscribe, quality.getChoice);
  const level = useSyncExternalStore(quality.subscribe, quality.getLevel);
  return (
    <label className="setting">
      {text.quality.label}
      <select value={choice} onChange={({ target }) => quality.choose(target.value as QualityChoice)}>
        {QUALITY_CHOICES.map((each) => (
          <option key={each} value={each}>
            {each === 'automatic' ? text.quality.automatic(choice === 'automatic' ? level : undefined) : text.quality.levels[each]}
          </option>
        ))}
      </select>
    </label>
  );
}
