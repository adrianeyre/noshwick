import type { CSSProperties } from 'react';
import { SYMBOL_PATHS } from '../play/icons.ts';
import holePicture from './hole.svg';
import { pictureOfObject } from './pictures.ts';

/** How high the mouth of the hole is for its width. */
export const FLATNESS = 0.74;
/** Half the width of the mouth at which the picture of the hole is drawn. It is only ever made smaller, which keeps it sharp. */
const DRAWN = 128;

interface HoleProps {
  /** The middle of the mouth. */
  readonly x: number;
  readonly y: number;
  /** Half the width of the mouth. */
  readonly r: number;
}

/** Nosh, the hole. */
export function Hole({ x, y, r }: HoleProps) {
  return <img className="st-hole" src={holePicture} alt="" width="372" height="320" style={{ left: x - 186, top: y - 144, scale: String(r / DRAWN) }} />;
}

interface ThingProps extends HoleProps {
  readonly kind: string;
  /** How much room it has. It stands in the middle of the bottom. */
  readonly width: number;
  readonly height: number;
  /** How much of it has gone down, from 0 to 1. */
  readonly sunk: number;
  readonly delay?: number;
}

/** An object that stands at the middle of a mouth, and goes down in it without coming out below. */
export function Thing({ kind, x, y, r, width, height, sunk, delay = 0 }: ThingProps) {
  const low = r * FLATNESS;
  const half = Math.max(r, width / 2);
  const style = {
    left: x - half,
    top: y - height * 1.4,
    width: half * 2,
    height: height * 1.4 + low,
    '--low': `${low}px`,
    '--down': `${sunk * (height + low)}px`,
    '--delay': `${delay}ms`,
  } as CSSProperties;
  return (
    <span className="st-thing" data-sunk={sunk > 0 || undefined} style={style}>
      <i style={{ width: width * 0.86, height: width * 0.24, bottom: low * 0.7 - width * 0.1 }} />
      <img src={pictureOfObject(kind)} alt="" style={{ width, height, bottom: low * 0.7 }} />
    </span>
  );
}

export function Star({ isEarned }: { isEarned: boolean }) {
  return (
    <svg className="st-star" viewBox="0 0 24 24" data-earned={isEarned || undefined}>
      <path d={SYMBOL_PATHS.star} />
    </svg>
  );
}

export function Tick() {
  return (
    <svg className="st-tick" viewBox="0 0 24 24">
      <path d="M4 13l5 5L20 6" />
    </svg>
  );
}
