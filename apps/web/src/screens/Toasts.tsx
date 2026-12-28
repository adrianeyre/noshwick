import { type ReactNode, useEffect, useState } from 'react';
import type { Reward } from '../progress/changes.ts';
import { getProgress } from '../progress/store.ts';
import { text } from '../text.ts';
import { unlocked } from '../unlocked.ts';

/** Milliseconds for which a message stays. */
const STAY = 5000;

let count = 0;

interface Toast {
  readonly key: number;
  readonly type: Reward['type'] | 'unlocked';
  readonly message: ReactNode;
}

function describe(reward: Reward): ReactNode {
  return (
    <>
      {text.rewards.describe(reward)} {reward.coins > 0 && <strong>{text.rewards.coins(reward.coins)}</strong>}
    </>
  );
}

/**
 * Says for a moment what the player has just achieved, or that everything was unlocked. It never takes the focus, stops
 * the game or gets in the way of a drag, and what earns Coins at the end of a Level is in the results as well.
 */
export function Toasts() {
  const [shown, setShown] = useState<readonly Toast[]>([]);
  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const show = (news: readonly Toast[]) => {
      if (news.length === 0) return;
      // Only the last word on whether everything is unlocked is true.
      const isStale = ({ type }: Toast) => type === 'unlocked' && news.some((each) => each.type === type);
      setShown((current) => [...current.filter((each) => !isStale(each)), ...news]);
      const timer = setTimeout(() => {
        timers.delete(timer);
        setShown((current) => current.filter((each) => !news.includes(each)));
      }, STAY);
      timers.add(timer);
    };
    const stopRewards = getProgress().onReward((rewards) =>
      show(rewards.filter(({ type }) => type === 'achievement' || type === 'milestone' || type === 'course').map((reward) => ({ key: (count += 1), type: reward.type, message: describe(reward) }))),
    );
    let { isOn } = unlocked.getState();
    const stopUnlocked = unlocked.subscribe(() => {
      if (unlocked.getState().isOn === isOn) return;
      isOn = !isOn;
      show([{ key: (count += 1), type: 'unlocked', message: isOn ? text.unlocked.on : text.unlocked.off }]);
    });
    return () => {
      stopRewards();
      stopUnlocked();
      for (const timer of timers) clearTimeout(timer);
    };
  }, []);
  // It is always there, because screen readers announce only what changes in it.
  return (
    <div className="toasts" role="status" data-testid="toasts">
      {shown.map(({ key, message }) => (
        <p key={key}>{message}</p>
      ))}
    </div>
  );
}
