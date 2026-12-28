import { z } from 'zod';
import { bell } from './bell.ts';
import { conveyor } from './conveyor.ts';
import { crane } from './crane.ts';
import { current } from './current.ts';
import { flee } from './flee.ts';
import { haunt } from './haunt.ts';
import { heat } from './heat.ts';
import { hide } from './hide.ts';
import { ice } from './ice.ts';
import type { LevelSize, Mechanic, RunningMechanic } from './mechanic.ts';
import { sprinkler } from './sprinkler.ts';
import { tide } from './tide.ts';
import { topple } from './topple.ts';
import { traffic } from './traffic.ts';
import { waves } from './waves.ts';
import { wind } from './wind.ts';

/** Every Mechanic that a Level file can use. To add one, write its module and list it in both places here. */
const MECHANICS = { bell, conveyor, crane, current, flee, haunt, heat, hide, ice, sprinkler, tide, topple, traffic, waves, wind };
export const mechanicSettings = z.discriminatedUnion('type', [bell.settings, conveyor.settings, crane.settings, current.settings, flee.settings, haunt.settings, heat.settings, hide.settings, ice.settings, sprinkler.settings, tide.settings, topple.settings, traffic.settings, waves.settings, wind.settings]);

/** One Mechanic switched on in a Level, with its settings. */
export type MechanicSettings = z.output<typeof mechanicSettings>;

/** A Mechanic with everything that was left out filled in, or null while its settings are unfinished. */
export function finishMechanic(draft: unknown): MechanicSettings | null {
  return mechanicSettings.safeParse(draft).data ?? null;
}

export function startMechanic(settings: MechanicSettings, random: () => number, all: readonly MechanicSettings[], size: LevelSize): RunningMechanic {
  // The settings' type picks the Mechanic that they were validated for, which TypeScript can't follow.
  const mechanic = MECHANICS[settings.type] as unknown as Mechanic<z.ZodType<MechanicSettings>>;
  return mechanic.start(settings, random, all, size);
}
