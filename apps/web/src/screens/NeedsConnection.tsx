import { text } from '../text.ts';

/** Says that a Level is not on the device, so that it can't be opened now. */
export function NeedsConnection() {
  return (
    <span className="offline">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 17.7 9 4.8 4.8 0 0 1 17.5 18.5zM4 3l17 18" />
      </svg>
      {text.map.needsConnection}
    </span>
  );
}
