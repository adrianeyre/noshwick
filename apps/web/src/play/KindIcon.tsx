import { useId } from 'react';
import { SYMBOL_COLOURS, SYMBOL_PATHS } from './icons.ts';
import type { Look } from './looks.ts';

/** The width and height of an icon's drawing area, and the space that the object may fill. */
const SIDE = 48;
const FILL = 40;

/** Marks that tell materials apart without colour, matching the patterns on the objects. */
function Pattern({ id, material }: { id: string; material: Look['material'] }) {
  return (
    <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
      {material === 'wood' && <path d="M0 5h10" />}
      {material === 'soft' && <path d="M5 0v10" />}
      {material === 'metal' && <circle cx="5" cy="5" r="0.9" />}
      {material === 'stone' && <path d="M1 3h3M6 8h3" />}
    </pattern>
  );
}

/** A small picture of a kind of object: its model, or else its shape and proportions with the pattern of its material. */
export function KindIcon({ look: { shape, size, material, colour, symbol, picture } }: { look: Look }) {
  const id = useId();
  if (picture) return <img className="icon" src={picture} alt="" />;
  if (symbol) {
    return (
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d={SYMBOL_PATHS[symbol]} fill={SYMBOL_COLOURS[symbol]} />
      </svg>
    );
  }
  const [width, height, depth] = size;
  // A box shows its front, with its top and side drawn back at a slant.
  const slant = shape === 'box' ? 0.35 * depth : shape === 'cylinder' ? 0.3 * width : 0;
  const scale = FILL / Math.max(width + (shape === 'box' ? slant : 0), height + slant, 0.35 * FILL * 0.01);
  const w = Math.max(6, width * scale);
  const h = Math.max(6, height * scale);
  const s = slant * scale;
  const left = (SIDE - w - (shape === 'box' ? s : 0)) / 2;
  const top = (SIDE - h - s) / 2 + s;
  const front = shape === 'box' ? `M${left} ${top}h${w}v${h}h${-w}z` : '';
  const ry = s / 2;
  const tube = `M${left} ${top - ry}v${h}a${w / 2} ${ry} 0 0 0 ${w} 0v${-h}`;
  const body = shape === 'cylinder' ? tube : front;

  return (
    <svg className="icon" viewBox={`0 0 ${SIDE} ${SIDE}`} aria-hidden="true">
      <defs>
        <Pattern id={id} material={material} />
      </defs>
      {shape === 'sphere' ? (
        <>
          <circle cx={SIDE / 2} cy={SIDE / 2} r={FILL / 2} fill={colour} />
          <circle cx={SIDE / 2} cy={SIDE / 2} r={FILL / 2} fill={`url(#${id})`} />
        </>
      ) : (
        <>
          <path d={body} fill={colour} />
          <path d={body} fill={`url(#${id})`} />
        </>
      )}
      {shape === 'box' && (
        <>
          <path className="lit" d={`M${left} ${top}l${s} ${-s}h${w}l${-s} ${s}z`} fill={colour} />
          <path className="shaded" d={`M${left + w} ${top}l${s} ${-s}v${h}l${-s} ${s}z`} fill={colour} />
        </>
      )}
      {shape === 'cylinder' && <ellipse className="lit" cx={SIDE / 2} cy={top - ry} rx={w / 2} ry={ry} fill={colour} />}
    </svg>
  );
}
