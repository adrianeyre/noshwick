import type { Cosmetic } from '../cosmetics/catalogue.ts';

/** A small picture of a Cosmetic: the hole, with its colours inside, behind or around it. */
export function Swatch({ cosmetic: { slot, colours: [light, middle, dark] } }: { cosmetic: Cosmetic }) {
  const isSkin = slot === 'skin';
  return (
    <svg className="swatch" viewBox="0 0 48 48" aria-hidden="true">
      {slot === 'trail' && [[7, 40, 4, dark], [13, 33, 4.5, middle], [20, 38, 5, light], [6, 28, 3, light]].map(([x, y, r, colour]) => <circle key={x} cx={x} cy={y} r={r} fill={String(colour)} />)}
      {slot === 'rim' && [[21, dark], [19.5, middle], [17.5, light]].map(([r, colour]) => <circle key={r} cx="24" cy="24" r={r} fill={String(colour)} />)}
      <g transform={slot === 'trail' ? 'translate(9 -8)' : undefined}>
        {/* The crimps are dashes with round ends, side by side. */}
        <circle cx="24" cy="24" r="13.5" fill="none" stroke="#0c2c24" strokeWidth="6.8" strokeLinecap="round" pathLength="14" strokeDasharray="0.05 0.95" />
        <circle cx="24" cy="24" r="13.5" fill="none" stroke="#f2b34c" strokeWidth="5" strokeLinecap="round" pathLength="14" strokeDasharray="0.05 0.95" />
        <circle cx="24" cy="24" r="12.5" fill={isSkin ? light : '#2a7459'} stroke="#ffdc92" />
        <circle cx="24" cy="25.5" r="10.5" fill={isSkin ? middle : '#174a39'} />
        <circle cx="24" cy="27.5" r="8.5" fill={isSkin ? dark : '#0a1f1a'} />
      </g>
    </svg>
  );
}
