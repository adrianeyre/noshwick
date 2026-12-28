import { roundCorners, type ConveyorSettings, type Spot } from '@noshwick/simulation';
import type { readLevel } from '../src/files.ts';

export const beltsOf = ({ file }: Pick<ReturnType<typeof readLevel>, 'file'>) => file.mechanics.filter((mechanic): mechanic is ConveyorSettings => mechanic.type === 'conveyor');

/** Whether the middle of something lies on a belt. */
export function isOn({ path, corner, closed, width }: ConveyorSettings, [x, z]: Spot): boolean {
  const line = roundCorners(path, corner, closed);
  return line.some(([fromX, fromZ], index) => {
    const next = line[index + 1] ?? (closed ? line[0] : undefined);
    if (!next) return false;
    const [dx, dz] = [next[0] - fromX, next[1] - fromZ];
    const share = Math.min(1, Math.max(0, ((x - fromX) * dx + (z - fromZ) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - fromX - dx * share, z - fromZ - dz * share) < width / 2;
  });
}
