import { createContext, type ReactNode, use, useId, useState } from 'react';
import { isValues, resolve, type Path, type Schema, variantsOf } from '../drafts/schema.ts';
import { createValue } from './forms.ts';
import { text } from './text.ts';

const words = text.form;

export interface FormTools {
  /** What is wrong, by path. */
  readonly problems: ReadonlyMap<string, readonly string[]>;
  /** The Level's own kinds of object. */
  readonly kinds: readonly string[];
  /** Puts a value at a path, or takes it out if it is undefined. */
  readonly change: (path: Path, value: unknown) => void;
  /** Called when the designer leaves a setting, so that the next change is undone separately. */
  readonly settle: () => void;
}

export const FormContext = createContext<FormTools>({ problems: new Map(), kinds: [], change: () => {}, settle: () => {} });

export const keyOf = (path: Path) => JSON.stringify(path);

/** Says what is wrong with exactly one setting. */
export function Mistakes({ path, id }: { path: Path; id?: string }) {
  const messages = use(FormContext).problems.get(keyOf(path));
  if (!messages) return null;
  return (
    <span className="mistake" id={id}>
      {messages.join(' ')}
    </span>
  );
}

interface FieldProps {
  readonly schema: Schema;
  readonly value: unknown;
  readonly path: Path;
  readonly label: string;
  /** Set when several things with different values are being changed together. */
  readonly mixed?: boolean;
}

/** The label of one setting with its control, what it means and what is wrong with it. */
function Setting({ schema, path, label, children }: Pick<FieldProps, 'schema' | 'path' | 'label'> & { children: (props: { id: string; 'aria-describedby': string; 'aria-invalid': boolean }) => ReactNode }) {
  const id = useId();
  const { problems } = use(FormContext);
  return (
    <div className="setting" data-path={keyOf(path)}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': `${id}-help ${id}-mistake`, 'aria-invalid': problems.has(keyOf(path)) })}
      {schema.description && (
        <small className="help" id={`${id}-help`}>
          {schema.description}
        </small>
      )}
      <Mistakes path={path} id={`${id}-mistake`} />
    </div>
  );
}

function NumberInput({ schema, value, path, mixed, ...rest }: Pick<FieldProps, 'schema' | 'value' | 'path' | 'mixed'> & { id?: string; disabled?: boolean; 'aria-label'?: string }) {
  const { change, settle } = use(FormContext);
  const usual = schema.default;
  return (
    <input
      {...rest}
      type="number"
      step={schema.type === 'integer' ? 1 : 'any'}
      value={typeof value === 'number' ? value : ''}
      placeholder={mixed ? text.selection.mixed : typeof usual === 'number' ? String(usual) : undefined}
      // One with a default goes back to it, and any other stays blank until it is filled in.
      onChange={({ target }) => change(path, target.value === '' ? (usual === undefined ? null : undefined) : target.valueAsNumber)}
      onBlur={settle}
    />
  );
}

/** A number, or one word instead of it, such as a turn that is "random". */
function NumberOrWord({ schema, value, path, label, mixed, number, word }: FieldProps & { number: Schema; word: string }) {
  const { change } = use(FormContext);
  return (
    <Setting schema={schema} path={path} label={label}>
      {(props) => (
        <span className="pair">
          <NumberInput {...props} schema={{ ...number, default: schema.default }} value={value} path={path} {...(mixed && { mixed })} disabled={value === word} />
          <label className="tick-box">
            <input type="checkbox" checked={value === word} onChange={({ target }) => change(path, target.checked ? word : undefined)} />
            {text.name(word)}
          </label>
        </span>
      )}
    </Setting>
  );
}

/** Chooses from some words, or from the Level's own kinds of object. */
function Choice({ schema, value, path, label, mixed }: FieldProps) {
  const { kinds, change } = use(FormContext);
  const options = schema.enum ?? kinds;
  const current = typeof value === 'string' ? value : mixed ? '' : String(schema.default ?? '');
  const isKnown = options.includes(current);
  return (
    <Setting schema={schema} path={path} label={label}>
      {(props) => (
        <select {...props} value={current} onChange={({ target }) => change(path, target.value)}>
          {!isKnown && <option value={current}>{mixed ? text.selection.mixed : current === '' ? words.chooseKind : words.unknownKind(text.name(current))}</option>}
          {options.map((option) => (
            <option key={option} value={option}>
              {text.name(option)}
            </option>
          ))}
        </select>
      )}
    </Setting>
  );
}

/** Several numbers that belong together, such as a size. */
function Tuple({ schema, value, path }: Pick<FieldProps, 'schema' | 'value' | 'path'>) {
  const values = Array.isArray(value) ? value : [];
  return (
    <span className="tuple">
      {schema.prefixItems!.map((item, index) => (
        // The place in the list is what tells these numbers apart.
        // oxlint-disable-next-line react/no-array-index-key
        <label key={index}>
          {item.title ?? words.entry(index)}
          <NumberInput schema={item} value={values[index]} path={[...path, index]} />
          <Mistakes path={[...path, index]} />
        </label>
      ))}
    </span>
  );
}

const isWord = (schema: Schema) => schema.enum !== undefined || schema.type === 'string';

/** One entry of a list, with whatever can be done to the whole of it. */
function Entry({ schema, value, path, index, list }: { schema: Schema; value: unknown; path: Path; index: number; list: readonly unknown[] }) {
  const { change } = use(FormContext);
  const definition = resolve(schema, value) ?? schema;
  const kind = isValues(value) ? (value['type'] ?? value['kind'] ?? value['surface']) : undefined;
  const name = typeof kind === 'string' ? words.item(kind, index) : words.entry(index);
  const parent = path.slice(0, -1);
  const buttons = (
    <span className="entry-buttons">
      {index > 0 && (
        <button type="button" className="small" aria-label={words.earlier(name)} title={words.earlier(name)} onClick={() => change(parent, list.toSpliced(index, 1).toSpliced(index - 1, 0, value))}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 13V3M4 7l4-4 4 4" />
          </svg>
        </button>
      )}
      <button type="button" className="small" aria-label={words.remove(name)} title={words.remove(name)} onClick={() => change(parent, list.toSpliced(index, 1))}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    </span>
  );
  if (definition.type === 'object') {
    return (
      <fieldset data-path={keyOf(path)}>
        <legend>{name}</legend>
        {buttons}
        {definition.description && <small className="help">{definition.description}</small>}
        <Mistakes path={path} />
        <Settings schema={definition} value={value} path={path} />
      </fieldset>
    );
  }
  return (
    <div className="row">
      {definition.prefixItems ? <Tuple schema={definition} value={value} path={path} /> : <Field schema={definition} value={value} path={path} label={name} />}
      {buttons}
      {definition.prefixItems && <Mistakes path={path} />}
    </div>
  );
}

/** A list of anything, which can be added to. A list of kinds offers those that aren't in it yet. */
function List({ schema, value, path, label }: FieldProps) {
  const { kinds, change } = use(FormContext);
  const list: readonly unknown[] = Array.isArray(value) ? value : [];
  const item = schema.items || {};
  const variants = [...variantsOf(item)];
  const [variant, setVariant] = useState('');
  const chosen = variants.find(([type]) => type === variant) ?? variants[0];
  const isFull = schema.maxItems !== undefined && list.length >= schema.maxItems;

  const add = () => {
    const unused = item.refers === 'kind' ? kinds.filter((kind) => !list.includes(kind)) : kinds;
    const last = list.at(-1);
    // A new point starts beside the one before it, where it is easy to find.
    const next = item.prefixItems && Array.isArray(last) ? last.map((side: unknown) => (typeof side === 'number' ? side + 1 : side)) : createValue(chosen?.[1] ?? item, unused);
    change(path, [...list, next]);
  };

  return (
    <div className="list">
      {list.map((each, index) => (
        // Entries have no names of their own, and nothing in them is kept outside the Level.
        // oxlint-disable-next-line react/no-array-index-key
        <Entry key={index} schema={item} value={each} path={[...path, index]} index={index} list={list} />
      ))}
      <Mistakes path={path} />
      {!isFull && (
        <span className="pair">
          {chosen && (
            <select aria-label={words.addTo(label)} value={chosen[0]} onChange={({ target }) => setVariant(target.value)}>
              {variants.map(([type]) => (
                <option key={type} value={type}>
                  {text.name(type)}
                </option>
              ))}
            </select>
          )}
          <button type="button" className="quiet" aria-label={chosen ? undefined : words.addTo(label)} disabled={item.refers === 'kind' && kinds.every((kind) => list.includes(kind))} onClick={add}>
            {words.add}
          </button>
        </span>
      )}
    </div>
  );
}

/** Settings for each of several names, such as the size of each kind of object. */
function Named({ schema, value, path, label }: FieldProps) {
  const { kinds, change } = use(FormContext);
  const entries = isValues(value) ? Object.entries(value) : [];
  const each = schema.additionalProperties || {};
  const refersToKind = schema.propertyNames?.refers === 'kind';
  const unused = kinds.filter((kind) => !entries.some(([name]) => name === kind));
  const [typed, setTyped] = useState('');
  const next = refersToKind ? (unused.includes(typed) ? typed : unused[0]) : typed.trim();
  const canAdd = next !== undefined && next !== '' && !entries.some(([name]) => name === next);

  return (
    <div className="list">
      {entries.map(([name, settings]) => (
        <details key={name} className="named-entry" data-path={keyOf([...path, name])} open={refersToKind || undefined}>
          <summary>{text.name(name)}</summary>
          <Mistakes path={[...path, name]} />
          <Settings schema={each} value={settings} path={[...path, name]} />
          <button type="button" className="quiet" onClick={() => change([...path, name], undefined)}>
            {words.remove(text.name(name))}
          </button>
        </details>
      ))}
      <Mistakes path={path} />
      <span className="pair">
        {refersToKind ? (
          <select aria-label={words.addTo(label)} value={next ?? ''} onChange={({ target }) => setTyped(target.value)}>
            {unused.map((kind) => (
              <option key={kind} value={kind}>
                {text.name(kind)}
              </option>
            ))}
          </select>
        ) : (
          <input type="text" aria-label={words.newName(label)} value={typed} onChange={({ target }) => setTyped(target.value)} />
        )}
        <button
          type="button"
          className="quiet"
          disabled={!canAdd}
          aria-label={words.addTo(label)}
          onClick={() => {
            change([...path, next!], createValue(each, kinds));
            setTyped('');
          }}
        >
          {words.add}
        </button>
      </span>
    </div>
  );
}

/** Every setting of something, in the order that its definition lists them. */
export function Settings({ schema, value, path, skip = [] }: { schema: Schema; value: unknown; path: Path; skip?: readonly string[] }) {
  const values = isValues(value) ? value : {};
  return Object.entries(schema.properties ?? {}).map(([key, each]) =>
    skip.includes(key) || each.const !== undefined ? null : (
      <Field key={key} schema={each} value={values[key]} path={[...path, key]} label={each.title ?? text.name(key)} />
    ),
  );
}

/** The right control for any setting, chosen by its definition alone. */
export function Field(props: FieldProps) {
  const { schema, value, path, label, mixed = false } = props;
  const { change, settle } = use(FormContext);

  if (schema.anyOf) {
    const word = schema.anyOf.find((each) => each.const !== undefined)?.const;
    const number = schema.anyOf.find(({ type }) => type === 'number' || type === 'integer');
    if (number && typeof word === 'string') return <NumberOrWord {...props} number={number} word={word} />;
  }
  if (schema.enum || schema.refers === 'kind') return <Choice {...props} />;
  if (schema.type === 'number' || schema.type === 'integer') {
    return (
      <Setting schema={schema} path={path} label={label}>
        {(aria) => <NumberInput {...aria} schema={schema} value={value} path={path} mixed={mixed} />}
      </Setting>
    );
  }
  if (schema.type === 'boolean') {
    return (
      <Setting schema={schema} path={path} label={label}>
        {(aria) => (
          <input
            {...aria}
            type="checkbox"
            checked={value === undefined ? schema.default === true : value === true}
            ref={(box) => {
              if (box) box.indeterminate = mixed;
            }}
            onChange={({ target }) => change(path, target.checked === schema.default ? undefined : target.checked)}
          />
        )}
      </Setting>
    );
  }
  if (isWord(schema)) {
    return (
      <Setting schema={schema} path={path} label={label}>
        {(aria) => <input {...aria} type="text" value={typeof value === 'string' ? value : ''} onChange={({ target }) => change(path, target.value)} onBlur={settle} />}
      </Setting>
    );
  }
  return (
    <fieldset data-path={keyOf(path)}>
      <legend>{label}</legend>
      <Contents {...props} />
    </fieldset>
  );
}

/** Everything inside a setting that is made of others, such as a list. */
export function Contents(props: Omit<FieldProps, 'mixed'>) {
  const { schema, value, path } = props;
  return (
    <>
      {schema.description && <small className="help">{schema.description}</small>}
      {schema.prefixItems && <Tuple schema={schema} value={value} path={path} />}
      {schema.properties && <Settings schema={schema} value={value} path={path} />}
      {(schema.prefixItems || schema.properties) && <Mistakes path={path} />}
      {schema.type === 'array' && !schema.prefixItems && <List {...props} />}
      {schema.type === 'object' && !schema.properties && <Named {...props} />}
    </>
  );
}
