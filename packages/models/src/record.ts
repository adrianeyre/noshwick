import { z } from 'zod';

const length = z.number().positive();

/** Where something came from. CC0 is the only licence allowed for work by others (ADR-0004). */
const origin = {
  /** The file in this folder, or the page it was downloaded from. */
  source: z.string().min(1),
  author: z.string().min(1),
  licence: z.enum(['original', 'CC0-1.0']),
};

const credits = {
  ...origin,
  /** Other people's work used inside it, such as a texture. */
  includes: z.array(z.strictObject({ name: z.string().min(1), ...origin })).default([]),
};

/** Finds CC0 work that doesn't say where it was downloaded from. */
function checkSources(record: z.infer<z.ZodObject<typeof credits>>, context: z.RefinementCtx): void {
  for (const [index, { source, licence }] of [record, ...record.includes].entries()) {
    const path = index === 0 ? ['source'] : ['includes', index - 1, 'source'];
    if (licence === 'CC0-1.0' && !source.startsWith('https://')) {
      context.addIssue({ code: 'custom', path, message: 'must be the https address that the CC0 work came from' });
    }
  }
}

/** Swaying like a plant in the wind, trembling like an engine, breathing, pecking at the ground, walking on two legs, playground movements, a rotor that turns at the top, quivering like jelly, rocking on curved runners, beckoning with a raised paw, and swimming round a pond. */
const IDLES = ['sway', 'rumble', 'breathe', 'peck', 'walk', 'swing', 'spin', 'rotor', 'jiggle', 'rock', 'beckon', 'swim'] as const;
export type Idle = (typeof IDLES)[number];

const recordSchema = z
  .strictObject({
    /** Which size limits apply. */
    category: z.enum(['small', 'large', 'landmark', 'avatar']),
    /** The file that builds it. */
    build: z.enum(['model.py', 'model.blend']),
    /** What physics uses instead of the visible shape, in the same form as an object in a Level file. */
    collision: z.strictObject({
      shape: z.enum(['box', 'sphere', 'cylinder']),
      /** Full width, height and depth in metres. */
      size: z.tuple([length, length, length]),
    }),
    /** How it moves by itself while it stands. This is only drawn. Nothing unless given. */
    idle: z.enum(IDLES).optional(),
    ...credits,
  })
  .superRefine((record, context) => {
    const { shape, size } = record.collision;
    const round = shape === 'sphere' ? new Set(size).size === 1 : shape !== 'cylinder' || size[0] === size[2];
    if (!round) context.addIssue({ code: 'custom', path: ['collision', 'size'], message: `is not round, as a ${shape} must be` });
    checkSources(record, context);
  });

/** What one of the Avatar's files holds. Every Avatar has one body and at most one of each of the others. */
export const KINDS = ['body', 'hair', 'beard', 'glasses', 'hearing', 'outfit', 'held'] as const;
export type PartKind = (typeof KINDS)[number];

const partSchema = z.strictObject({ kind: z.enum(KINDS), ...credits }).superRefine(checkSources);

/** The facts about a part of the Avatar that its files can't show: avatar/parts/<name>/model.json. */
export type PartRecord = z.infer<typeof partSchema>;

/** The facts about a model that its files can't show: models/<name>/model.json. */
export type ModelRecord = z.infer<typeof recordSchema>;

/** Checks a record. Returns a list of problems instead if it has any. */
export function parseRecord(json: unknown): { record: ModelRecord } | { problems: string[] } {
  return parseWith(recordSchema, json);
}

export function parsePartRecord(json: unknown): { record: PartRecord } | { problems: string[] } {
  return parseWith(partSchema, json);
}

function parseWith<T>(schema: z.ZodType<T>, json: unknown): { record: T } | { problems: string[] } {
  const result = schema.safeParse(json);
  if (result.success) return { record: result.data };
  return { problems: result.error.issues.map(({ path, message }) => `model.json: ${path.join('.') || 'the file'}: ${message}`) };
}
