import { findMassProblems, findRouteProblems, LevelError, loadLevel, parseLevel, type LevelFile, type LevelProblem, type LevelSpec } from '@noshwick/simulation';

/** The shape that physics must use for each kind that has a model. */
export type ModelShapes = ReadonlyMap<string, { readonly shape: string; readonly size: readonly number[] }>;

export interface CheckedLevel {
  /** Empty if the Level passes every check except the Bot. */
  readonly problems: readonly LevelProblem[];
  /** Both are missing if the Level is so wrong that it can't be played at all. */
  readonly file?: LevelFile;
  readonly level?: LevelSpec;
}

/** Finds kinds whose shape differs from their model's, and scenery and people without a model to draw. */
function findModelProblems({ objects, layout, mechanics }: LevelFile, models: ModelShapes): LevelProblem[] {
  const shapes = Object.entries(objects).flatMap(([kind, { shape, size }]) => {
    const model = models.get(kind);
    if (!model || (model.shape === shape && model.size.every((side, axis) => side === size[axis]))) return [];
    return [{ path: ['objects', kind], message: `differs from its model, which is a ${model.shape} of ${model.size.join(' × ')} m` }];
  });
  const scenery = layout.scenery.flatMap(({ kind }, index) =>
    models.has(kind) ? [] : [{ path: ['layout', 'scenery', index, 'kind'], message: `"${kind}" has no model, which scenery needs` }],
  );
  const people = mechanics.flatMap((mechanic, index) =>
    mechanic.type !== 'bell'
      ? []
      : mechanic.people.flatMap((kind, place) =>
          models.has(kind) ? [] : [{ path: ['mechanics', index, 'people', place], message: `"${kind}" has no model, which people need` }],
        ),
  );
  return [...shapes, ...scenery, ...people];
}

/** Puts the contents of a Level file through every check except the Bot. CI and the editor both use this. */
export function checkLevel(json: unknown, models: ModelShapes): CheckedLevel {
  try {
    const file = parseLevel(json);
    const level = loadLevel(file);
    const mass = findMassProblems(level);
    // Too little mass would leave a route unfinished too, so that is said only once.
    const route = mass.length === 0 ? findRouteProblems(level) : [];
    return { problems: [...mass, ...route, ...findModelProblems(file, models)], file, level };
  } catch (error) {
    if (!(error instanceof LevelError)) throw error;
    return { problems: error.problems };
  }
}
