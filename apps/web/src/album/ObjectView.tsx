import type { Detail } from '@noshwick/models';
import { type PointerEvent, type ReactNode, useCallback, useRef, useState } from 'react';
import { Dialog } from '../Dialog.tsx';
import { fillingZoom, ModelScene } from '../models/ModelScene.tsx';
import { quality } from '../quality/quality.ts';
import { text } from '../text.ts';

const words = text.album;
/** Degrees that it turns for each pixel dragged. */
const TURN = 0.6;

interface ObjectViewProps {
  readonly kind: string;
  readonly title?: string;
  readonly detail?: Detail;
  /** The level of detail that a picture was made from, so it is on the device. */
  readonly pictured?: Detail;
  /** Degrees that it is turned at first. */
  readonly start?: number;
  /** Shows it without its colours. */
  readonly isDull?: boolean;
  readonly children?: ReactNode;
  readonly onClose: () => void;
}

/** Shows an object from the Album, or an achievement, in 3D, for the player to turn. */
export function ObjectView({ kind, title = text.object(kind), detail: best = quality.getLevel(), pictured = 'low', start = 20, isDull = false, children, onClose }: ObjectViewProps) {
  const [turn, setTurn] = useState(start);
  const [detail, setDetail] = useState<Detail>(best);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const from = useRef<number | null>(null);
  const onLoad = useCallback(() => setStatus('ready'), []);
  const onError = useCallback(
    (error: unknown) => {
      console.error(error);
      if (detail === pictured) setStatus('failed');
      else setDetail(pictured);
    },
    [detail, pictured],
  );
  const drag = (event: PointerEvent) => {
    if (from.current === null) return;
    const moved = event.clientX - from.current;
    from.current = event.clientX;
    setTurn((current) => (current + moved * TURN + 360) % 360);
  };
  const letGo = () => {
    from.current = null;
  };

  return (
    <Dialog title={title} onDismiss={onClose} wide>
      {children}
      <div
        className={isDull ? 'picture-3d turnable dull' : 'picture-3d turnable'}
        data-status={status}
        onPointerDown={(event) => {
          from.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      >
        <ModelScene view={{ kind, detail, turn, tilt: 18, zoom: fillingZoom(kind), showShape: false }} onLoad={onLoad} onError={onError} />
        {status !== 'ready' && <p role="status">{status === 'failed' ? words.missing : text.loading}</p>}
      </div>
      <label className="setting">
        {words.turn}
        <input type="range" min={0} max={360} value={Math.round(turn)} onChange={({ target }) => setTurn(target.valueAsNumber)} />
      </label>
      <div className="buttons">
        <button type="button" onClick={onClose}>
          {words.close}
        </button>
      </div>
    </Dialog>
  );
}
