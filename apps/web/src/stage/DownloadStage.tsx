import type { CSSProperties } from 'react';
import { Hole, Thing } from './Pieces.tsx';
import { SCENES } from './worlds.ts';
import './stage.css';

const WIDTH = 320;
const STOPS = [0.32, 0.6, 0.93] as const;

/** The hole goes through things of the World as fast as the World arrives. `part` is how much of it is here, from 0 to 1. */
export function DownloadStage({ world, part }: { world: string; part: number }) {
  const { small, middle, large, ground } = SCENES[world] ?? SCENES['city']!;
  const eaten = STOPS.filter((stop) => part >= stop).length;
  const places = [
    { kind: small, width: 40, height: 42 },
    { kind: middle, width: 66, height: 68 },
    { kind: large, width: 104, height: 104 },
  ] as const;
  return (
    <div className="download-stage" aria-hidden="true" style={{ '--light': ground[0], '--dark': ground[1] } as CSSProperties}>
      <div style={{ width: WIDTH }}>
        <span className="st-roller" style={{ translate: `${24 + Math.min(1, part / STOPS[2]) * (WIDTH * 0.8 - 24)}px 0` }}>
          <Hole x={0} y={112} r={[24, 36, 56, 60][eaten]!} />
        </span>
        {places.map(({ kind, width, height }, index) => (
          <Thing key={kind} kind={kind} x={24 + (STOPS[index]! / STOPS[2]) * (WIDTH * 0.8 - 24)} y={112} r={[24, 36, 56][index]!} width={width} height={height} sunk={eaten > index ? 1 : 0} />
        ))}
      </div>
    </div>
  );
}
