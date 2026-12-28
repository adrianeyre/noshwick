import { Canvas } from '@react-three/fiber';
import { type PointerEvent, type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { listBodies } from '../drafts/body.ts';
import { COLOURS, DraftScene, Line, type SceneProps } from '../drafts/DraftScene.tsx';
import { isSameItem, type ItemRef } from '../drafts/draft.ts';
import { schemaAt } from '../drafts/schema.ts';
import { groundAt, pick, pickWithin, type Point, type Size, type StageView, zoom } from '../drafts/view.ts';
import { DAYLIGHT_CANVAS } from '../models/Daylight.tsx';
import { MODEL_SHAPES } from './library.ts';
import { outlineMechanic, outlineSprinklers } from './outline.ts';
import { text } from './text.ts';

type Gesture =
  | { readonly kind: 'look'; last: Point }
  | { readonly kind: 'move'; readonly from: { x: number; z: number }; readonly id: string; moved: boolean }
  | { readonly kind: 'frame'; readonly from: Point; readonly keep: readonly ItemRef[] };

/** How far the pointer must go before a click becomes a drag, in CSS pixels. */
const DRAG_STARTS = 3;

export interface StageProps extends Pick<SceneProps, 'draft' | 'selection' | 'mistaken' | 'view'> {
  readonly container: RefObject<HTMLDivElement | null>;
  /** Whether the next click places something. */
  readonly placing: boolean;
  readonly onView: (view: StageView) => void;
  readonly onSelect: (selection: readonly ItemRef[]) => void;
  readonly onPlace: (x: number, z: number) => void;
  /** Moves the selection from where it was when the drag called `id` began. */
  readonly onDrag: (dx: number, dz: number, id: string) => void;
  readonly onDragEnd: () => void;
}

/** The Level as it will look, where things are placed, selected and moved with the pointer. */
export function Stage({ container, placing, onView, onSelect, onPlace, onDrag, onDragEnd, ...scene }: StageProps) {
  const { draft, selection, view } = scene;
  const bodies = useMemo(() => listBodies(draft, MODEL_SHAPES), [draft]);
  const mechanics = useMemo(
    () => [...(draft.mechanics ?? []).flatMap((mechanic, index) => outlineMechanic(schemaAt(['mechanics', index], draft), mechanic)), ...outlineSprinklers(draft)],
    [draft],
  );
  const gesture = useRef<Gesture | null>(null);
  const start = useRef<Point>({ x: 0, y: 0 });
  const [frame, setFrame] = useState<{ from: Point; to: Point } | null>(null);

  const measure = (event: { clientX: number; clientY: number }): { point: Point; size: Size } => {
    const { left, top, width, height } = container.current!.getBoundingClientRect();
    return { point: { x: event.clientX - left, y: event.clientY - top }, size: { width, height } };
  };

  // React listens for the wheel passively, so it can't stop the page from zooming.
  const latest = useRef({ view, onView });
  useLayoutEffect(() => {
    latest.current = { view, onView };
  });
  useEffect(() => {
    const element = container.current;
    const scroll = (event: WheelEvent) => {
      event.preventDefault();
      latest.current.onView(zoom(latest.current.view, Math.exp(event.deltaY * 0.0015)));
    };
    element?.addEventListener('wheel', scroll, { passive: false });
    return () => element?.removeEventListener('wheel', scroll);
  }, [container]);

  const press = (event: PointerEvent<HTMLDivElement>) => {
    if (gesture.current) return;
    const { point, size } = measure(event);
    start.current = point;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (event.button !== 0 || event.altKey) {
      gesture.current = { kind: 'look', last: point };
      return;
    }
    const spot = groundAt(view, size, point);
    if (placing) {
      onPlace(spot.x, spot.z);
      return;
    }
    const adds = event.shiftKey || event.ctrlKey || event.metaKey;
    const found = pick(view, size, point, bodies);
    if (!found) {
      gesture.current = { kind: 'frame', from: point, keep: adds ? selection : [] };
      return;
    }
    const isSelected = selection.some((each) => isSameItem(each, found));
    if (adds) onSelect(isSelected ? selection.filter((each) => !isSameItem(each, found)) : [...selection, found]);
    else if (!isSelected) onSelect([found]);
    if (!(adds && isSelected)) gesture.current = { kind: 'move', from: spot, id: `drag ${event.timeStamp}`, moved: false };
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (!current) return;
    const { point, size } = measure(event);
    const isDrag = Math.hypot(point.x - start.current.x, point.y - start.current.y) >= DRAG_STARTS;
    if (current.kind === 'look') {
      const before = groundAt(view, size, current.last);
      const after = groundAt(view, size, point);
      current.last = point;
      onView({ ...view, x: view.x + before.x - after.x, z: view.z + before.z - after.z });
    } else if (current.kind === 'frame') {
      if (isDrag || frame) setFrame({ from: current.from, to: point });
    } else if (current.moved || isDrag) {
      current.moved = true;
      const spot = groundAt(view, size, point);
      onDrag(spot.x - current.from.x, spot.z - current.from.z, current.id);
    }
  };

  const release = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    gesture.current = null;
    if (current?.kind === 'move' && current.moved) onDragEnd();
    if (current?.kind !== 'frame') return;
    const { size } = measure(event);
    const found = frame ? pickWithin(view, size, frame.from, frame.to, bodies) : [];
    setFrame(null);
    onSelect([...current.keep, ...found.filter((ref) => !current.keep.some((each) => isSameItem(each, ref)))]);
  };

  return (
    <div
      ref={container}
      className={placing ? 'stage placing' : 'stage'}
      role="application"
      aria-label={text.stage.label}
      // It takes the focus, so that shortcuts work once it is clicked.
      tabIndex={0}
      data-testid="stage"
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      <Canvas {...DAYLIGHT_CANVAS} frameloop="demand" dpr={[1, 2]}>
        <DraftScene {...scene} bodies={bodies} shapes={MODEL_SHAPES}>
          {mechanics.map((points, index) => (
            // They are all drawn afresh from the settings, so their places in the list are enough.
            // oxlint-disable-next-line react/no-array-index-key
            <Line key={index} points={points} colour={COLOURS.mechanic} />
          ))}
        </DraftScene>
      </Canvas>
      {frame && (
        <div
          className="frame"
          style={{
            left: Math.min(frame.from.x, frame.to.x),
            top: Math.min(frame.from.y, frame.to.y),
            width: Math.abs(frame.to.x - frame.from.x),
            height: Math.abs(frame.to.y - frame.from.y),
          }}
        />
      )}
    </div>
  );
}
