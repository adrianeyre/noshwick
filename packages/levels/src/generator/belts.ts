import type { Spot } from '@noshwick/simulation';
import { putAlong } from './lines.ts';
import type { Plan } from './plan.ts';

const WIDTH = 2.4;
/** Metres over which a belt bends, which is as tight as something this wide can. */
const BEND = 3;

export interface BeltOptions {
  readonly closed?: boolean;
  /** Metres between the things that ride on it. */
  readonly every?: number;
  /** Whether it ends on another belt. */
  readonly joins?: boolean;
  /** Metres per second. */
  readonly speed?: number;
  /** Where the plate is that turns it round. Things may then leave it at either end. */
  readonly plate?: Spot | undefined;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Lays a belt, keeps clear what it needs and puts up to four of some kinds on it, of which the first two would make good Targets. */
export function layBelt(plan: Plan, path: readonly Spot[], riders: readonly string[], { closed = false, every = 2.6, joins = false, speed = 1.7, plate }: BeltOptions = {}): void {
  plan.keepLine(path, WIDTH + 0.4, { closed, corner: BEND });
  if (!closed) plan.keepRound(...path[0]!, WIDTH / 2 + 0.6);
  // Whatever leaves an open end needs somewhere to go.
  const leave = ([x, z]: Spot, [fromX, fromZ]: Spot) => {
    const long = Math.sqrt((x - fromX) * (x - fromX) + (z - fromZ) * (z - fromZ));
    plan.keepLine([[x, z], [x + ((x - fromX) / long) * 5, z + ((z - fromZ) / long) * 5]], 5);
  };
  if (!closed && !joins) leave(path.at(-1)!, path.at(-2)!);
  if (!closed && plate) leave(path[0]!, path[1]!);
  if (plate) plan.keepRound(...plate, 1.4);
  const kinds = plan.shuffle(riders).slice(0, 4);
  putAlong(plan, path, BEND, closed, kinds, every, closed ? {} : { from: plate ? 1.5 : 1.2, until: joins ? 3 : 1.5 });
  plan.want(...kinds.slice(0, 2));
  plan.mechanics.push({
    type: 'conveyor',
    path: path.map(([x, z]): [number, number] => [round(x), round(z)]),
    ...(closed ? { closed } : {}),
    speed: Math.round(speed * 10) / 10,
    ...(plate ? { switch: { x: round(plate[0]), z: round(plate[1]) } } : {}),
  });
}
