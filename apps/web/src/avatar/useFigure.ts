import type { Detail } from '@noshwick/models';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import type { AvatarLook } from './appearance.ts';
import { AvatarFigure } from './figure.ts';
import { loadAvatar } from './load.ts';

/** Milliseconds that a look may take before a simpler version of it is shown. */
const PATIENCE = 300;

export type FigureStatus =
  | { readonly phase: 'drawn'; readonly look: AvatarLook; readonly detail: Detail; readonly triangles: number }
  | { readonly phase: 'missing'; readonly error: unknown };

/**
 * An Avatar with a look, inside a Canvas. Until all of its detail has been downloaded it is drawn with less, if
 * `sooner` is given, and the look before it stays until there is something to take its place.
 */
export function useFigure(look: AvatarLook, detail: Detail, sooner: Detail | null, onStatus: (status: FigureStatus) => void): AvatarFigure | null {
  const renderer = useThree(({ gl }) => gl);
  const [figure, setFigure] = useState<AvatarFigure | null>(null);
  const hasDrawnRef = useRef(false);
  const tellRef = useRef(onStatus);
  useEffect(() => {
    tellRef.current = onStatus;
  }, [onStatus]);

  useEffect(() => {
    let wanted = true;
    let best = false;
    let shown = false;
    const show = async (each: Detail) => {
      const parts = await loadAvatar(renderer, look, each);
      // The full one may have come first.
      if (!wanted || best) return;
      best = each === detail;
      shown = true;
      const made = new AvatarFigure(parts, look);
      hasDrawnRef.current = true;
      setFigure(made);
      tellRef.current({ phase: 'drawn', look, detail: each, triangles: made.triangles });
    };
    const simple = sooner === null || sooner === detail ? null : sooner;
    let simpler: Promise<unknown> = Promise.resolve();
    const timer = simple === null ? undefined : setTimeout(() => (simpler = show(simple).catch(() => {})), hasDrawnRef.current ? PATIENCE : 0);
    show(detail).catch(async (error: unknown) => {
      if (simple !== null && !shown) {
        clearTimeout(timer);
        await Promise.all([simpler, wanted && !shown ? show(simple).catch(() => {}) : undefined]);
      }
      if (wanted && !shown) tellRef.current({ phase: 'missing', error });
    });
    return () => {
      wanted = false;
      clearTimeout(timer);
    };
  }, [renderer, look, detail, sooner]);

  // Each is thrown away once another has taken its place.
  useEffect(() => () => figure?.dispose(), [figure]);
  return figure;
}
