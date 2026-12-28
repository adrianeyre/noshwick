import { describeLevelFile, type LevelProblem } from '@noshwick/simulation';

/** The parts of JSON Schema that the Level format uses, with the hints that its definitions give the editor. */
export interface Schema {
  readonly type?: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';
  readonly const?: unknown;
  readonly enum?: readonly string[];
  readonly default?: unknown;
  readonly examples?: readonly unknown[];
  readonly title?: string;
  readonly description?: string;
  /** Set to "kind" on text that names one of the Level's own objects. */
  readonly refers?: string;
  readonly minimum?: number;
  readonly maximum?: number;
  readonly exclusiveMinimum?: number;
  readonly exclusiveMaximum?: number;
  readonly prefixItems?: readonly Schema[];
  readonly items?: Schema | false;
  readonly minItems?: number;
  readonly maxItems?: number;
  readonly properties?: Readonly<Record<string, Schema>>;
  readonly required?: readonly string[];
  readonly propertyNames?: Schema;
  readonly additionalProperties?: Schema | false;
  readonly minProperties?: number;
  readonly oneOf?: readonly Schema[];
  readonly anyOf?: readonly Schema[];
}

export type Path = LevelProblem['path'];
export type Values = Readonly<Record<string, unknown>>;

/** The whole Level format. Every form in the Level editor is made from it, so a new setting or Mechanic needs no new form. */
export const LEVEL_SCHEMA = describeLevelFile() as Schema;

export const isValues = (value: unknown): value is Values => typeof value === 'object' && value !== null && !Array.isArray(value);

/** The kinds of thing that a list can hold, such as each Mechanic, by the `type` that tells them apart. */
export function variantsOf(schema: Schema): ReadonlyMap<string, Schema> {
  return new Map((schema.oneOf ?? []).map((variant) => [String(variant.properties?.['type']?.const), variant]));
}

/** The definition that applies to a value: for a Mechanic, the one with its type. */
export function resolve(schema: Schema, value: unknown): Schema | undefined {
  if (!schema.oneOf) return schema;
  return isValues(value) ? variantsOf(schema).get(String(value['type'])) : undefined;
}

/** The definition of whatever is at a path in a Level. */
export function schemaAt(path: Path, level: unknown): Schema | undefined {
  let schema: Schema | undefined = LEVEL_SCHEMA;
  let value: unknown = level;
  for (const part of path) {
    schema = schema && resolve(schema, value);
    if (typeof part === 'number') schema = schema?.prefixItems?.[part] ?? (schema?.items || undefined);
    else schema = schema?.properties?.[part] ?? (schema?.additionalProperties || undefined);
    value = typeof value === 'object' && value !== null ? (value as Record<string | number, unknown>)[part] : undefined;
  }
  return schema && resolve(schema, value);
}
