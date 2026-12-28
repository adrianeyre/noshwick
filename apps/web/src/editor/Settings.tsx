import { findHidden, measureTiers, type LevelDraft } from '@noshwick/simulation';
import { type ReactNode, use, useMemo } from 'react';
import { type ItemRef, ITEM_LISTS, pathOf, readItem, readSpecs } from '../drafts/draft.ts';
import { LEVEL_SCHEMA, type Schema, schemaAt } from '../drafts/schema.ts';
import { Contents, Field, FormContext, type FormTools, keyOf, Mistakes, Settings } from './Form.tsx';
import { text } from './text.ts';

/** Sections that are open to begin with, because every Level needs them. */
const OPEN = new Set(['level', 'tierMass', 'targets']);

function Section({ name, children }: { name: string; children: ReactNode }) {
  return (
    <details className="section" open={OPEN.has(name)} data-path={keyOf([name])}>
      <summary>{text.section(name)}</summary>
      {children}
    </details>
  );
}

/** The growth meter, with the mass that is there to fill it. Mass counts whatever fits at a Tier and every one before it. */
function Tiers({ draft }: { draft: LevelDraft }) {
  const { change } = use(FormContext);
  const { tierMass } = draft;
  const schema = LEVEL_SCHEMA.properties!['tierMass']!;
  const specs = useMemo(() => readSpecs(draft), [draft]);
  // One more, for the mass that fits at the last Tier, which nothing has to be reached from.
  const tiers = measureTiers(specs, [...tierMass, 0], useMemo(() => findHidden(specs, draft.mechanics), [specs, draft.mechanics]));
  const last = tiers.at(-1)!;
  return (
    <>
      <small className="help">{schema.description}</small>
      {tiers.slice(0, -1).map(({ tier, needed, available, enough }, index) => (
        <div key={tier} className="tier" data-testid={`tier-${tier}`}>
          <Field schema={schema.items as Schema} value={tierMass[index]} path={['tierMass', index]} label={text.tiers.leave(tier)} />
          <p className={enough ? 'mass' : 'mass short'}>
            <meter aria-hidden="true" min={0} max={Math.max(needed, 0.01)} value={Math.min(needed, available)} />
            {text.tiers.mass(needed, available)}
          </p>
        </div>
      ))}
      <p className="mass">{text.tiers.last(last.tier, last.available)}</p>
      <Mistakes path={['tierMass']} />
      <span className="pair">
        <button type="button" className="quiet" disabled={tierMass.length >= (schema.maxItems ?? Infinity)} onClick={() => change(['tierMass'], [...tierMass, (tierMass.at(-1) ?? 2) * 2])}>
          {text.tiers.add}
        </button>
        <button type="button" className="quiet" disabled={tierMass.length === 0} onClick={() => change(['tierMass'], tierMass.slice(0, -1))}>
          {text.tiers.remove}
        </button>
      </span>
    </>
  );
}

const isSimple = ({ type }: Schema) => type !== 'array' && type !== 'object';

/** Every setting of the Level but what stands in it. A new part of the format gets a section of its own. */
export function LevelSettings({ draft }: { draft: LevelDraft }) {
  const fields = Object.entries(LEVEL_SCHEMA.properties ?? {});
  const parts = fields.filter(([, schema]) => !isSimple(schema));
  // Kinds come up in most of the others, but are rarely changed themselves, so they go last.
  const inOrder = [...parts.filter(([key]) => key !== 'objects'), ...parts.filter(([key]) => key === 'objects')];
  const values: Readonly<Record<string, unknown>> = draft;
  return (
    <>
      <Section name="level">
        <Settings schema={LEVEL_SCHEMA} value={draft} path={[]} skip={parts.map(([key]) => key)} />
      </Section>
      {inOrder.map(([key, schema]) => (
        <Section key={key} name={key}>
          {key === 'tierMass' ? (
            <Tiers draft={draft} />
          ) : key === 'layout' ? (
            // What stands in it is arranged by hand, and set while it is selected.
            <Settings schema={schema} value={draft.layout} path={['layout']} skip={['placements', 'scenery']} />
          ) : (
            <Contents schema={schema} value={values[key]} path={[key]} label={text.section(key)} />
          )}
        </Section>
      ))}
    </>
  );
}

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The settings that all of the selected things have, which change in every one of them at once. */
function SharedSettings({ draft, selection, onChangeAll }: { draft: LevelDraft; selection: readonly ItemRef[]; onChangeAll: (key: string, value: unknown) => void }) {
  const tools = use(FormContext);
  const items = selection.flatMap((ref) => {
    const item = readItem(draft, ref);
    return item ? [{ item, schema: schemaAt(pathOf(ref), draft) }] : [];
  });
  const [first, ...rest] = items;
  // The path is made up, because these settings stand for several places in the Level.
  const shared: FormTools = { ...tools, problems: new Map(), change: ([, key], value) => onChangeAll(String(key), value) };
  const fields = Object.entries(first?.schema?.properties ?? {}).filter(
    ([key, schema]) => schema.const === undefined && rest.every((other) => isSame(other.schema?.properties?.[key], schema)),
  );
  return (
    <FormContext value={shared}>
      {fields.map(([key, schema]) => {
        const mixed = rest.some(({ item }) => !isSame(item[key], first!.item[key]));
        return <Field key={key} schema={schema} value={mixed ? undefined : first!.item[key]} path={['selection', key]} label={schema.title ?? text.name(key)} mixed={mixed} />;
      })}
    </FormContext>
  );
}

interface SelectionProps {
  readonly draft: LevelDraft;
  readonly selection: readonly ItemRef[];
  readonly onChangeAll: (key: string, value: unknown) => void;
  readonly onSelectKind: () => void;
}

/** The settings of whatever is selected. */
export function SelectionSettings({ draft, selection, onChangeAll, onSelectKind }: SelectionProps) {
  const [only] = selection;
  if (!only) return null;
  const isOne = selection.length === 1;
  const path = pathOf(only);
  const schema = schemaAt(path, draft);
  const counts = ITEM_LISTS.map((list) => ({ list, count: selection.filter((each) => each.list === list).length })).filter(({ count }) => count > 0);
  return (
    <section className="selection" aria-label={text.selection.heading(selection.length)} data-path={isOne ? keyOf(path) : undefined}>
      <h2>{text.selection.heading(selection.length)}</h2>
      <p>{isOne ? text.selection.lists[only.list] : text.selection.summary(counts)}</p>
      {isOne && schema ? (
        <>
          <Mistakes path={path} />
          <Settings schema={schema} value={readItem(draft, only)} path={path} />
        </>
      ) : (
        <SharedSettings draft={draft} selection={selection} onChangeAll={onChangeAll} />
      )}
      {readItem(draft, only)?.['kind'] !== undefined && (
        <button type="button" className="quiet" onClick={onSelectKind}>
          {text.selection.selectKind}
        </button>
      )}
    </section>
  );
}
