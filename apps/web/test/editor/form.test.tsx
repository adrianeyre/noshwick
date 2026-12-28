import { parseLevel } from '@noshwick/simulation';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { createDraft, setAt } from '../../src/drafts/draft.ts';
import { Field, FormContext, keyOf } from '../../src/editor/Form.tsx';
import { LEVEL_SCHEMA, type Schema, schemaAt, variantsOf } from '../../src/drafts/schema.ts';
import { createValue, findMisfit } from '../../src/editor/forms.ts';

/** A Mechanic that doesn't exist, as its definition would describe it. */
const TIDE: Schema = {
  type: 'object',
  properties: {
    type: { type: 'string', const: 'tide' },
    height: { type: 'number', exclusiveMinimum: 0, maximum: 3, examples: [1.5], description: 'Metres that the water rises.' },
    comesFrom: { type: 'string', enum: ['north', 'south'] },
    isSalty: { type: 'boolean', default: true },
    floats: { type: 'array', items: { type: 'string', refers: 'kind' }, minItems: 1 },
    turn: { anyOf: [{ type: 'number' }, { type: 'string', const: 'random' }], default: 0 },
  },
  required: ['type', 'height', 'comesFrom', 'floats'],
};
const kinds = ['rowing boat', 'duck'];

function render(schema: Schema, value: unknown, problems: readonly (readonly [path: (string | number)[], message: string])[] = []): string {
  const tools = { problems: new Map(problems.map(([path, message]) => [keyOf(path), [message]])), kinds, change: () => {}, settle: () => {} };
  return renderToStaticMarkup(
    <FormContext value={tools}>
      <Field schema={schema} value={value} path={['mechanics']} label="Mechanics" />
    </FormContext>,
  );
}

describe('a new Mechanic', () => {
  const MECHANICS: Schema = { type: 'array', items: { oneOf: [TIDE] } };

  test('is offered, and its settings appear, from its definition alone', () => {
    const page = render(MECHANICS, [createValue(TIDE, kinds)]);

    expect(page).toContain('<option value="tide" selected="">Tide</option>');
    for (const label of ['Tide 1', 'Height', 'Comes from', 'Is salty', 'Floats', 'Turn', 'Random']) expect(page).toContain(label);
    expect(page).toContain('Metres that the water rises.');
    expect(page).toContain('<option value="north" selected="">North</option>');
    expect(page).toContain('<option value="rowing boat" selected="">Rowing boat</option>');
  });

  test('starts with something for everything that it needs, and leaves out what has a default', () => {
    expect(createValue(TIDE, kinds)).toEqual({ type: 'tide', height: 1.5, comesFrom: 'north', floats: ['rowing boat'] });
  });

  test('has each mistake beside the setting that causes it', () => {
    const page = render(MECHANICS, [createValue(TIDE, kinds)], [[['mechanics', 0, 'height'], 'is too high']]);
    const [, setting] = page.split('data-path="[&quot;mechanics&quot;,0,&quot;height&quot;]"');

    expect(setting!.slice(0, setting!.indexOf('data-path'))).toContain('is too high');
    expect(page.match(/is too high/g)).toHaveLength(1);
    expect(page.match(/aria-invalid="true"/g)).toHaveLength(1);
  });
});

describe('the Level format', () => {
  test('is all in the form: every definition has a control', () => {
    const missing: string[] = [];
    const visit = (schema: Schema, path: string) => {
      const inner = [...Object.entries(schema.properties ?? {}), ...(schema.prefixItems ?? []).entries(), ...(schema.oneOf ?? []).entries()];
      for (const [key, each] of inner) visit(each, `${path}.${key}`);
      if (schema.items) visit(schema.items, `${path}[]`);
      if (schema.additionalProperties) visit(schema.additionalProperties, `${path}{}`);
      const isNumberOrWord = schema.anyOf?.length === 2 && schema.anyOf.some(({ const: word }) => typeof word === 'string') && schema.anyOf.some(({ type }) => type === 'number');
      if (!schema.type && !schema.oneOf && !isNumberOrWord) missing.push(path);
    };
    visit(LEVEL_SCHEMA, 'level');

    expect(missing).toEqual([]);
  });

  test.each(['mechanics', 'obstacles', 'powerUps', 'specialRules'])('anything added to %s can be shown, and is valid at once', (list) => {
    const items = LEVEL_SCHEMA.properties![list]!.items as Schema;
    const choices = items.oneOf ? [...variantsOf(items).values()] : [items];
    expect(choices).not.toEqual([]);

    for (const choice of choices) {
      const value = createValue(choice, ['car']);
      expect(findMisfit(items, value)).toBeNull();
      const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' } as const;
      const base = { ...createDraft(), objects: { car: crate }, targets: ['car'] };
      const level = { ...base, layout: { ...base.layout, placements: [{ kind: 'car', x: -8, z: 0 }] }, [list]: [value] };
      expect(() => parseLevel(level)).not.toThrow();
    }
  });

  test('gives the definition of anything in a Level by its path', () => {
    const level = setAt(createDraft(), ['mechanics'], [createValue(LEVEL_SCHEMA.properties!['mechanics']!.items as Schema, [])]);

    expect(schemaAt(['mechanics', 0], level)?.properties).toHaveProperty('speed');
    expect(schemaAt(['layout', 'placements', 0, 'turn'], level)?.anyOf).toHaveLength(2);
    expect(schemaAt(['objects', 'cow', 'size', 1], level)?.title).toBe('Height');
  });
});
