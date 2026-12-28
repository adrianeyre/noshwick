import * as rapier from '@dimforge/rapier3d-compat';

/** The physics engine, once it is ready to use. */
export type Physics = typeof rapier;

export const TICKS_PER_SECOND = 60;
/** Seconds in one step. */
export const STEP = 1 / TICKS_PER_SECOND;

let loading: Promise<Physics> | undefined;

/**
 * Prepares the physics engine. Every call shares one start: a second start before the first has finished would give the
 * engine new memory, and break whatever already uses the old.
 */
export function loadPhysics(): Promise<Physics> {
  loading ??= rapier.init().then(
    () => rapier,
    (error: unknown) => {
      // Lets a failed start be tried again.
      loading = undefined;
      throw error;
    },
  );
  return loading;
}

/** Converts seconds to whole steps, so that nothing timed depends on adding up fractions. */
export function toTicks(seconds: number): number {
  return Math.round(seconds * TICKS_PER_SECOND);
}
