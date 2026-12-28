import type { LevelProblem } from '@noshwick/simulation';
import { isValues, type Path, resolve, type Schema, variantsOf } from '../drafts/schema.ts';

function allows({ minimum = -Infinity, maximum = Infinity, exclusiveMinimum = -Infinity, exclusiveMaximum = Infinity }: Schema, value: number): boolean {
  return value >= minimum && value <= maximum && value > exclusiveMinimum && value < exclusiveMaximum;
}

function startNumber(schema: Schema): number {
  const simple = [0, 1].find((value) => allows(schema, value));
  if (simple !== undefined) return simple;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum } = schema;
  const low = minimum ?? exclusiveMinimum;
  const high = maximum ?? exclusiveMaximum;
  if (low !== undefined && high !== undefined) return (low + high) / 2;
  return low === undefined ? (high ?? 0) - 1 : low + 1;
}

/** Something to start from when a value is added. Settings with a default are left out, as in a file written by hand. */
export function createValue(schema: Schema, kinds: readonly string[]): unknown {
  if (schema.const !== undefined) return schema.const;
  if (schema.examples) return structuredClone(schema.examples[0]);
  if (schema.default !== undefined) return structuredClone(schema.default);
  if (schema.enum) return schema.enum[0];
  if (schema.refers === 'kind') return kinds[0] ?? '';
  if (schema.oneOf?.[0]) return createValue(schema.oneOf[0], kinds);
  if (schema.anyOf?.[0]) return createValue(schema.anyOf[0], kinds);
  switch (schema.type) {
    case 'number':
    case 'integer':
      return startNumber(schema);
    case 'boolean':
      return false;
    case 'array':
      if (schema.prefixItems) return schema.prefixItems.map((item) => createValue(item, kinds));
      return Array.from({ length: schema.minItems ?? 0 }, () => (schema.items ? createValue(schema.items, kinds) : null));
    case 'object': {
      if (schema.properties) {
        return Object.fromEntries((schema.required ?? []).map((key) => [key, createValue(schema.properties![key]!, kinds)]));
      }
      const { additionalProperties: each, minProperties = 0 } = schema;
      return Object.fromEntries(each ? kinds.slice(0, minProperties).map((kind) => [kind, createValue(each, kinds)]) : []);
    }
    default:
      return '';
  }
}

const isNumeric = ({ type }: Schema) => type === 'number' || type === 'integer';
const canBeBlank = (schema: Schema) => isNumeric(schema) || (schema.type === 'string' && schema.const === undefined && !schema.enum);

/**
 * Finds something that the forms have no place for, such as text where a list belongs or a setting that doesn't
 * exist. A value that is only wrong, such as a negative length or a number still to be filled in, has a place.
 */
export function findMisfit(schema: Schema, value: unknown, path: Path = []): LevelProblem | null {
  const misfit = (message: string): LevelProblem => ({ path, message });
  if (schema.oneOf) {
    const variant = resolve(schema, value);
    if (variant) return findMisfit(variant, value, path);
    return misfit(`must be one of these types: ${[...variantsOf(schema).keys()].join(', ')}`);
  }
  if (schema.anyOf) {
    const problems = schema.anyOf.map((each) => findMisfit(each, value, path));
    return problems.includes(null) ? null : problems[0]!;
  }
  if (schema.const !== undefined) return value === schema.const ? null : misfit(`must be ${JSON.stringify(schema.const)}`);
  if (schema.enum) return schema.enum.includes(value as string) ? null : misfit(`must be one of ${schema.enum.join(', ')}`);
  if (isNumeric(schema)) return value === null || typeof value === 'number' ? null : misfit('must be a number');

  if (schema.type === 'array') {
    if (!Array.isArray(value)) return misfit('must be a list');
    if (schema.prefixItems && value.length !== schema.prefixItems.length) return misfit(`must have ${schema.prefixItems.length} values`);
    for (const [index, each] of value.entries()) {
      const item = schema.prefixItems?.[index] ?? schema.items;
      const problem = item ? findMisfit(item, each, [...path, index]) : null;
      if (problem) return problem;
    }
    return null;
  }
  if (schema.type === 'object') {
    if (!isValues(value)) return misfit('must be an object');
    for (const [key, each] of Object.entries(value)) {
      const known = schema.properties && Object.hasOwn(schema.properties, key) ? schema.properties[key] : undefined;
      const item = known ?? schema.additionalProperties;
      const problem = item ? findMisfit(item, each, [...path, key]) : { path: [...path, key], message: 'is not part of the Level format' };
      if (problem) return problem;
    }
    // Numbers and names can be filled in, but a whole part that is missing can't.
    const missing = schema.required?.find((key) => !Object.hasOwn(value, key) && !canBeBlank(schema.properties![key]!));
    return missing === undefined ? null : { path: [...path, missing], message: 'is missing' };
  }
  return typeof value === schema.type ? null : misfit(`must be ${schema.type === 'string' ? 'text' : 'true or false'}`);
}
