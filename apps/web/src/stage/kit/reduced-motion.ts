import { createContext, useContext } from 'react';
import { useStillness } from '../../stillness.ts';

/** True inside a stage that shows its still, so that its parts leave out their movement as well. */
export const StillContext = createContext(false);

/** Whether to leave out movement. The kit asks the browser, but here the player's own setting decides. */
export function useReducedMotion(): boolean {
  const still = useContext(StillContext);
  const isAsked = useStillness();
  return still || isAsked;
}
