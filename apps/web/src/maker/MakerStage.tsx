import type { ModelShapes } from '@noshwick/levels';
import { CATALOGUE, GRID } from '@noshwick/levels/player';
import type { LevelDraft } from '@noshwick/simulation';
import { Canvas } from '@react-three/fiber';
import { type KeyboardEvent, type PointerEvent, type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { listBodies } from '../drafts/body.ts';
import { COLOURS, DraftScene, type GroundLine, Line } from '../drafts/DraftScene.tsx';
import { isSameItem, type ItemRef, readItem } from '../drafts/draft.ts';
import { groundAt, pick, type Point, type Size, type StageView, zoom } from '../drafts/view.ts';
import { DAYLIGHT_CANVAS } from '../models/Daylight.tsx';
import { text } from '../text.ts';
import type { Spot } from './arrange.ts';
import { pan, pinch } from './gestures.ts';

const words = text.maker;
const SHAPES: ModelShapes = new Map(Object.entries(CATALOGUE.kinds));

/** How far a pointer must go before a tap becomes a drag, in CSS pixels. A finger is never quite still. */
const DRAG_STARTS = { mouse: 3, touch: 9 };
/** How far beside a thing a finger may land and still mean it. */
const NEARLY = 16;
const RING = Array.from({ length: 33 }, (_, index) => [Math.cos((index / 16) * Math.PI), Math.sin((index / 16) * Math.PI)] as const);

type Gesture =
  | { readonly type: 'press'; readonly hit: ItemRef | undefined; readonly isMouse: boolean; readonly mayDrag: boolean }
  | { readonly type: 'pan'; last: Point }
  | { readonly type: 'drag'; readonly ref: ItemRef; readonly from: Spot; readonly start: Spot; readonly id: string }
  | { readonly type: 'pinch'; last: readonly [Point, Point] }
  /** Fingers that are still down after two of them have zoomed. */
  | { readonly type: 'over' };

export interface MakerStageProps {
  readonly container: RefObject<HTMLDivElement | null>;
  readonly draft: LevelDraft;
  readonly selected: ItemRef | undefined;
  /** Things with something wrong. */
  readonly mistaken: readonly ItemRef[];
  readonly view: StageView;
  readonly isPlacing: boolean;
  /** Where the keyboard is on the ground. */
  readonly marker: Spot;
  readonly onSize: (size: Size) => void;
  readonly onView: (view: StageView) => void;
  /** The ground has been tapped, with something chosen to place there or not. */
  readonly onTap: (spot: Spot) => void;
  readonly onSelect: (ref: ItemRef) => void;
  readonly onDrag: (ref: ItemRef, to: Spot, step: string) => void;
  readonly onDragEnd: () => void;
  readonly onKey: (event: KeyboardEvent) => void;
}

/** The Level as it will look, where things are placed and moved by touch, with a mouse or with the keyboard. */
export function MakerStage({ container, draft, selected, mistaken, view, isPlacing, marker, onSize, onView, onTap, onSelect, onDrag, onDragEnd, onKey }: MakerStageProps) {
  const bodies = useMemo(() => listBodies(draft, SHAPES), [draft]);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const start = useRef<Point>({ x: 0, y: 0 });
  // Only the keyboard needs the marker, so a tap takes it away.
  const [hasMarker, setHasMarker] = useState(false);
  const latest = useRef({ view, onView, onSize });
  useLayoutEffect(() => {
    latest.current = { view, onView, onSize };
  });

  /** Several moves can come before React draws the first, and each goes on from the last. */
  const look = (change: (from: StageView) => StageView) => {
    latest.current.view = change(latest.current.view);
    onView(latest.current.view);
  };

  const measure = (event: { clientX: number; clientY: number }): { point: Point; size: Size } => {
    const { left, top, width, height } = container.current!.getBoundingClientRect();
    return { point: { x: event.clientX - left, y: event.clientY - top }, size: { width, height } };
  };

  useEffect(() => {
    const element = container.current!;
    // React listens for the wheel passively, so it can't stop the page from zooming.
    const scroll = (event: WheelEvent) => {
      event.preventDefault();
      latest.current.onView(zoom(latest.current.view, Math.exp(event.deltaY * 0.0015)));
    };
    element.addEventListener('wheel', scroll, { passive: false });
    const observer = new ResizeObserver(() => latest.current.onSize({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => {
      element.removeEventListener('wheel', scroll);
      observer.disconnect();
    };
  }, [container]);

  /** What is at a point, or for a finger just beside it. */
  const find = (size: Size, point: Point, isMouse: boolean): ItemRef | undefined => {
    const around = isMouse ? [] : Array.from({ length: 8 }, (_, index) => ({ x: point.x + NEARLY * Math.cos((index * Math.PI) / 4), y: point.y + NEARLY * Math.sin((index * Math.PI) / 4) }));
    // What is selected comes first, so that it can be dragged out from among others.
    const near = [point, ...around].map((each) => pick(view, size, each, bodies)).filter((ref) => ref !== undefined);
    return near.find((ref) => selected && isSameItem(ref, selected)) ?? near[0];
  };

  const press = (event: PointerEvent<HTMLDivElement>) => {
    const { point, size } = measure(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, point);
    setHasMarker(false);
    const [first, second, ...others] = [...pointers.current.values()];
    if (second) {
      if (gesture.current?.type === 'drag') onDragEnd();
      gesture.current = others.length > 0 ? { type: 'over' } : { type: 'pinch', last: [first!, second] };
      return;
    }
    start.current = point;
    const isMouse = event.pointerType === 'mouse';
    if (event.button !== 0) {
      gesture.current = { type: 'pan', last: point };
      return;
    }
    const hit = find(size, point, isMouse);
    const isSelected = hit !== undefined && selected !== undefined && isSameItem(hit, selected);
    gesture.current = { type: 'press', hit, isMouse, mayDrag: hit !== undefined && (isSelected || (isMouse && !isPlacing)) };
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const { point, size } = measure(event);
    pointers.current.set(event.pointerId, point);
    const current = gesture.current;
    if (current?.type === 'pinch') {
      const [first, second] = [...pointers.current.values()];
      if (!first || !second) return;
      const { last } = current;
      look((from) => pinch(from, size, last, [first, second]));
      current.last = [first, second];
    } else if (current?.type === 'press') {
      if (Math.hypot(point.x - start.current.x, point.y - start.current.y) < DRAG_STARTS[current.isMouse ? 'mouse' : 'touch']) return;
      const item = current.mayDrag && current.hit ? readItem(draft, current.hit) : undefined;
      if (item && current.hit) {
        if (!selected || !isSameItem(current.hit, selected)) onSelect(current.hit);
        gesture.current = { type: 'drag', ref: current.hit, from: { x: item.x, z: item.z }, start: groundAt(view, size, start.current), id: `drag ${event.timeStamp}` };
      } else gesture.current = { type: 'pan', last: start.current };
      move(event);
    } else if (current?.type === 'pan') {
      const { last } = current;
      look((from) => pan(from, size, last, point));
      current.last = point;
    } else if (current?.type === 'drag') {
      const spot = groundAt(view, size, point);
      onDrag(current.ref, { x: current.from.x + spot.x - current.start.x, z: current.from.z + spot.z - current.start.z }, current.id);
    }
  };

  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(event.pointerId)) return;
    const current = gesture.current;
    gesture.current = pointers.current.size > 0 ? { type: 'over' } : null;
    if (current?.type === 'drag') onDragEnd();
    if (current?.type !== 'press' || event.type === 'pointercancel') return;
    const { point, size } = measure(event);
    if (current.hit && !isPlacing) onSelect(current.hit);
    else onTap(groundAt(view, size, point));
  };

  const ring = useMemo((): GroundLine => RING.map(([x, z]) => [marker.x + x * GRID, marker.z + z * GRID]), [marker]);
  const cross = useMemo((): readonly GroundLine[] => [[[marker.x - 1, marker.z], [marker.x + 1, marker.z]], [[marker.x, marker.z - 1], [marker.x, marker.z + 1]]], [marker]);

  return (
    <div
      ref={container}
      className={isPlacing ? 'floor placing' : 'floor'}
      role="application"
      aria-label={words.stage}
      aria-describedby="about-stage"
      // Everything that a finger does here can be done with keys once it has the focus.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-testid="floor"
      data-view={JSON.stringify(view)}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (!event.metaKey && !event.ctrlKey && event.key !== 'Tab') setHasMarker(true);
        onKey(event);
      }}
      onFocus={({ currentTarget }) => setHasMarker(currentTarget.matches(':focus-visible'))}
      onBlur={() => setHasMarker(false)}
    >
      <Canvas {...DAYLIGHT_CANVAS} frameloop="demand" dpr={[1, 2]}>
        <DraftScene draft={draft} bodies={bodies} selection={selected ? [selected] : []} mistaken={mistaken} view={view} shapes={SHAPES} detail="low" keep dressed>
          {hasMarker && <Line points={ring} colour={COLOURS.selected} />}
          {hasMarker && cross.map((points) => <Line key={points.join()} points={points} colour={COLOURS.selected} />)}
        </DraftScene>
      </Canvas>
      <p id="about-stage" hidden>
        {words.stageAbout}
      </p>
    </div>
  );
}
