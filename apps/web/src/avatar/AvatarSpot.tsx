import type { Detail } from '@noshwick/models';
import { Component, lazy, type ReactNode, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { quality } from '../quality/quality.ts';
import { savesData } from '../worlds/next.ts';
import type { StageProps } from './AvatarStage.tsx';
import type { FigureStatus } from './useFigure.ts';

// What draws in 3D is a large download, so nothing waits for it.
const AvatarStage = lazy(async () => ({ default: (await import('./AvatarStage.tsx')).AvatarStage }));
/** Milliseconds that the Map gives everything else before it starts on the Avatar. */
const LATEST = 1500;

/** The Avatar is only for show, so whatever goes wrong with it, such as a device without WebGL, stays in here. */
class Boundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    console.error(error);
    this.props.onError();
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Waits until the page has nothing else to do. */
function useIdle(waits: boolean): boolean {
  const [idle, setIdle] = useState(!waits);
  useEffect(() => {
    if (idle) return;
    if (!('requestIdleCallback' in window)) {
      const timer = setTimeout(() => setIdle(true), LATEST / 3);
      return () => clearTimeout(timer);
    }
    const request = requestIdleCallback(() => setIdle(true), { timeout: LATEST });
    return () => cancelIdleCallback(request);
  }, [idle]);
  return idle;
}

interface Props extends Omit<StageProps, 'detail' | 'active' | 'onStatus'> {
  /** What it shows, for anyone who can't see it, or before it is there. */
  readonly label: string;
  /** Leaves the network and the processor to everything else first. */
  readonly waits?: boolean;
  /** Told whether there is an Avatar to see. */
  readonly onDrawn?: (drawn: boolean) => void;
}

type Shown = 'loading' | 'missing' | Detail;

/** A place on a screen for the player's Avatar. Until it has been downloaded, an outline stands there. */
export function AvatarSpot({ label, waits = false, onDrawn, ...stage }: Props) {
  const spot = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<Shown>('loading');
  const [active, setActive] = useState(true);
  const idle = useIdle(waits);
  const level = useSyncExternalStore(quality.subscribe, quality.getLevel);
  const [saves] = useState(savesData);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setActive(entry?.isIntersecting ?? true));
    observer.observe(spot.current!);
    return () => observer.disconnect();
  }, []);

  const onStatus = useCallback(
    (status: FigureStatus) => {
      if (status.phase === 'missing') console.error(status.error);
      setShown(status.phase === 'drawn' ? status.detail : 'missing');
      onDrawn?.(status.phase === 'drawn');
    },
    [onDrawn],
  );
  const onBroken = useCallback(() => {
    setShown('missing');
    onDrawn?.(false);
  }, [onDrawn]);
  return (
    // Tests and reviewers can tell from the page what is drawn.
    <div className="avatar-spot" role="img" aria-label={label} ref={spot} data-avatar={shown}>
      {(shown === 'loading' || shown === 'missing') && (
        <svg viewBox="0 0 48 64" aria-hidden="true">
          <path d="M24 6a12 12 0 0 0-7 21.700C11 30 8 35 8 42v16h32V42c0-7-3-12-9-14.300A12 12 0 0 0 24 6z" />
        </svg>
      )}
      {idle && (
        <Boundary onError={onBroken}>
          <Suspense>
            <AvatarStage {...stage} detail={saves ? 'low' : level} active={active} onStatus={onStatus} />
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
