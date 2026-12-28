import { checkLevel, formatLevel } from '@noshwick/levels';
import { LevelError, type LevelDraft, type LevelProblem } from '@noshwick/simulation';
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  addItems, changeItems, type CopiedItem, copyItems, createDraft, deleteItems, dragItems, duplicateItems, isSameItem, itemAt, listItems, moveItems, readItem,
  setAt, snapTo, turnItems,
} from '../drafts/draft.ts';
import { changeHistory, type Snapshot, startHistory } from '../drafts/history.ts';
import type { Path } from '../drafts/schema.ts';
import type { Test } from '../drafts/useTestGame.ts';
import { lookAtItem, showAll, type StageView } from '../drafts/view.ts';
import { BotPanel, Problems } from './Checks.tsx';
import { FormContext, type FormTools, keyOf } from './Form.tsx';
import { LEVEL_FILES, MODEL_SHAPES } from './library.ts';
import { openDraft } from './open.ts';
import { Palette, type Placing } from './Palette.tsx';
import { LevelSettings, SelectionSettings } from './Settings.tsx';
import { Stage } from './Stage.tsx';
import { TestPlay } from './TestPlay.tsx';
import { text } from './text.ts';
import { type BotReport, useBot } from './useBot.ts';

/** Distances between grid lines to choose from, in metres. 0 is no grid. */
const GRIDS = [0, 0.1, 0.5, 1];
/** Degrees that one press turns the selection. */
const TURN = 15;
/** How far to the side of the original a copy goes, in metres. */
const BESIDE = 1;
/** How far an arrow key moves the selection without a grid, in metres. */
const NUDGE = 0.1;
const ARROWS: Readonly<Record<string, readonly [x: number, z: number]>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && target.matches('select, textarea, input:not([type="checkbox"])');

/** Gives the browser a file to save. */
function download(draft: LevelDraft, name: string): void {
  const url = URL.createObjectURL(new Blob([formatLevel(draft)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name || 'level'}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Where a finished file belongs. A World's Levels are numbered, and examples have names. */
function placeInRepository({ draft, name }: Snapshot): string {
  return `packages/levels/${/^\d+$/.test(name) ? `worlds/${draft.world.replaceAll(' ', '-')}` : 'examples'}/${name || 'level'}.json`;
}

function valueAt(value: unknown, path: Path): unknown {
  return path.reduce<unknown>((inner, part) => (typeof inner === 'object' && inner !== null ? (inner as Record<string | number, unknown>)[part] : undefined), value);
}

/** Groups what is wrong by the setting it belongs to. */
function groupProblems(problems: readonly LevelProblem[]): ReadonlyMap<string, readonly string[]> {
  return new Map([...Map.groupBy(problems, ({ path }) => keyOf(path))].map(([path, found]) => [path, found.map(({ message }) => message)]));
}

/** Opens and scrolls to the setting at a path, or the nearest thing around it that is on the page. */
function showSetting(path: Path): void {
  for (let length = path.length; length > 0; length -= 1) {
    const found = document.querySelector<HTMLElement>(`[data-path=${CSS.escape(keyOf(path.slice(0, length)))}]`);
    if (!found) continue;
    for (let around: HTMLElement | null = found; around; around = around.parentElement) if (around instanceof HTMLDetailsElement) around.open = true;
    found.scrollIntoView({ block: 'center' });
    found.querySelector<HTMLElement>('input, select, button')?.focus();
    return;
  }
}

export function Editor() {
  const [history, dispatch] = useReducer(changeHistory, null, () => startHistory(createDraft(), 'new-level'));
  const { present, past, future } = history;
  const { draft, name, selection } = present;
  const [saved, setSaved] = useState(draft);
  const [message, setMessage] = useState<{ text: string; isGood: boolean } | null>(null);
  const [placing, setPlacing] = useState<Placing | null>(null);
  const [copied, setCopied] = useState<readonly CopiedItem[]>([]);
  const [grid, setGrid] = useState(0.5);
  const [view, setView] = useState<StageView>({ x: 0, z: 0, distance: 55, above: false });
  const [test, setTest] = useState<Test | null>(null);
  const [exporting, setExporting] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const filePicker = useRef<HTMLInputElement>(null);
  /** The Level as it was when the current drag began. */
  const dragged = useRef<{ id: string; snapshot: Snapshot } | null>(null);
  const bot = useBot();

  const checked = useMemo(() => {
    const { problems, ...level } = checkLevel(draft, MODEL_SHAPES);
    return { ...level, problems: problems.map((each) => (valueAt(draft, each.path) === null ? { ...each, message: text.form.blank } : each)) };
  }, [draft]);
  const mistaken = useMemo(() => checked.problems.flatMap(({ path }) => itemAt(path) ?? []), [checked]);

  const edit = useCallback((change: (present: Snapshot) => Partial<Snapshot>, step?: string) => dispatch({ type: 'edit', edit: change, ...(step !== undefined && { step }) }), []);
  const settle = useCallback(() => dispatch({ type: 'settle' }), []);

  const form = useMemo(
    (): FormTools => ({
      problems: groupProblems(checked.problems),
      kinds: Object.keys(draft.objects),
      change: (path, value) => edit((current) => ({ draft: setAt(current.draft, path, value) }), `set ${keyOf(path)}`),
      settle,
    }),
    [checked, draft.objects, edit, settle],
  );

  const showWhole = useCallback((level: LevelDraft, above: boolean) => {
    const { clientWidth: width = 1, clientHeight: height = 1 } = stage.current ?? {};
    setView(showAll(level, { width, height }, above));
  }, []);
  // Only once the page has a size can the first view fit it.
  useLayoutEffect(() => showWhole(createDraft(), false), [showWhole]);

  const open = (level: LevelDraft, as: string) => {
    edit(() => ({ draft: level, name: as, selection: [] }));
    setSaved(level);
    setMessage(null);
    setPlacing(null);
    showWhole(level, view.above);
  };
  const openContents = (contents: string, as: string) => {
    try {
      open(openDraft(contents), as);
    } catch (error) {
      if (!(error instanceof LevelError)) throw error;
      setMessage({ text: `${text.file.cannotOpen(as)}: ${error.message}`, isGood: false });
    }
  };

  const save = (snapshot: Snapshot) => {
    download(snapshot.draft, snapshot.name);
    setSaved(snapshot.draft);
  };
  const exportFile = () => {
    const { file, level } = checked;
    if (!file || !level) return;
    const finish = (state: BotReport['state']) => {
      setExporting(false);
      const passed = state === 'passed';
      if (passed) save(present);
      setMessage({ text: passed ? text.file.exported(placeInRepository(present)) : state === 'broken' ? text.file.broken : text.file.refused, isGood: passed });
    };
    if (bot.report?.draft === draft && bot.report.state === 'passed') {
      finish('passed');
      return;
    }
    setMessage(null);
    setExporting(true);
    bot.run(draft, file, level, finish);
  };
  const runBot = () => {
    if (checked.file && checked.level) bot.run(draft, checked.file, checked.level);
  };

  const place = (x: number, z: number) => {
    if (!placing) return;
    const { list, kind, definition } = placing;
    edit((current) => {
      const item = { kind, x: snapTo(x, grid), z: snapTo(z, grid) };
      const { draft: changed, added } = addItems(current.draft, [{ list, item, ...(list === 'placements' && { definition }) }]);
      return { draft: changed, selection: added };
    });
  };
  const drag = (dx: number, dz: number, id: string) => {
    if (dragged.current?.id !== id) dragged.current = { id, snapshot: present };
    const { snapshot } = dragged.current;
    if (snapshot.selection.length > 0) edit(() => ({ draft: dragItems(snapshot.draft, snapshot.selection, dx, dz, grid) }), id);
  };

  const turn = (degrees: number) => edit((current) => ({ draft: turnItems(current.draft, current.selection, degrees) }));
  const remove = () => edit((current) => ({ draft: deleteItems(current.draft, current.selection), selection: [] }));
  const paste = (items: readonly CopiedItem[]) => {
    if (items.length === 0) return;
    edit((current) => {
      const { draft: changed, added } = addItems(current.draft, items, BESIDE, BESIDE);
      return { draft: changed, selection: added };
    });
    // The next paste goes beside this one.
    setCopied(items.map((each) => ({ ...each, item: { ...each.item, x: each.item.x + BESIDE, z: each.item.z + BESIDE } })));
  };
  const duplicate = () =>
    edit((current) => {
      const { draft: changed, added } = duplicateItems(current.draft, current.selection, BESIDE, BESIDE);
      return { draft: changed, selection: added };
    });
  const selectKind = () => {
    const first = selection[0];
    const kind = first && readItem(draft, first)?.['kind'];
    dispatch({ type: 'select', selection: listItems(draft).filter((ref) => ref.list === first?.list && readItem(draft, ref)?.['kind'] === kind) });
  };

  const openProblem = (path: Path) => {
    const item = itemAt(path);
    if (item && readItem(draft, item)) {
      if (!selection.some((each) => isSameItem(each, item)) || selection.length > 1) dispatch({ type: 'select', selection: [item] });
      setView((current) => lookAtItem(current, draft, item));
    }
    // After the selection's settings are on the page.
    requestAnimationFrame(() => showSetting(path));
  };

  const onKey = (event: KeyboardEvent) => {
    if (test) return;
    const key = event.key.toLowerCase();
    const command = event.ctrlKey || event.metaKey;
    const act = (action: () => void) => {
      event.preventDefault();
      action();
    };
    if (command && key === 'z') return act(() => dispatch({ type: event.shiftKey ? 'redo' : 'undo' }));
    if (command && key === 'y') return act(() => dispatch({ type: 'redo' }));
    if (isTyping(event.target)) return;
    if (command) {
      if (key === 'a') act(() => dispatch({ type: 'select', selection: listItems(draft) }));
      // Without a selection, these still copy text from the page.
      else if (key === 'c' && selection.length > 0) act(() => setCopied(copyItems(draft, selection)));
      else if (key === 'v') act(() => paste(copied));
      else if (key === 'd') act(duplicate);
      return;
    }
    const arrow = ARROWS[event.key];
    if (key === 'escape') act(() => (placing ? setPlacing(null) : dispatch({ type: 'select', selection: [] })));
    else if (selection.length === 0) return;
    else if (key === 'delete' || key === 'backspace') act(remove);
    else if (key === 'r') act(() => turn(event.shiftKey ? -TURN : TURN));
    else if (arrow) act(() => edit((current) => ({ draft: moveItems(current.draft, current.selection, arrow[0] * (grid || NUDGE), arrow[1] * (grid || NUDGE)) })));
  };
  const latestKey = useRef(onKey);
  useLayoutEffect(() => {
    latestKey.current = onKey;
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => latestKey.current(event);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  const isChanged = draft !== saved;
  useEffect(() => {
    if (!isChanged) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isChanged]);

  const leaveTest = useCallback(() => setTest(null), []);
  const nothing = selection.length === 0;
  return (
    <FormContext value={form}>
      {/* It stays as it is behind a test, so that the designer returns to the same place. */}
      <div className={test ? 'editor away' : 'editor'} inert={test !== null}>
        <header className="toolbar" role="toolbar" aria-label={text.tools.label}>
          <h1>{text.title}</h1>
          <button type="button" className="quiet" disabled={past.length === 0} onClick={() => dispatch({ type: 'undo' })}>
            {text.tools.undo}
          </button>
          <button type="button" className="quiet" disabled={future.length === 0} onClick={() => dispatch({ type: 'redo' })}>
            {text.tools.redo}
          </button>
          <button type="button" className="quiet" disabled={nothing} onClick={() => turn(TURN)}>
            {text.tools.turnLeft}
          </button>
          <button type="button" className="quiet" disabled={nothing} onClick={() => turn(-TURN)}>
            {text.tools.turnRight}
          </button>
          <button type="button" className="quiet" disabled={nothing} onClick={duplicate}>
            {text.tools.duplicate}
          </button>
          <button type="button" className="quiet" disabled={nothing} onClick={remove}>
            {text.tools.delete}
          </button>
          <label>
            {text.tools.grid}
            <select value={grid} onChange={({ target }) => setGrid(Number(target.value))}>
              {GRIDS.map((metres) => (
                <option key={metres} value={metres}>
                  {text.tools.grids(metres)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input type="checkbox" checked={view.above} onChange={({ target }) => setView({ ...view, above: target.checked })} />
            {text.tools.above}
          </label>
          <button type="button" className="quiet" onClick={() => showWhole(draft, view.above)}>
            {text.tools.showAll}
          </button>
          <button type="button" className="play" disabled={!checked.file || !checked.level} onClick={() => checked.file && setTest({ file: checked.file })}>
            {text.tools.play}
          </button>
        </header>

        <Palette draft={draft} placing={placing} onChoose={setPlacing} />

        <div className="stage-area">
          <Stage
            container={stage}
            draft={draft}
            selection={selection}
            mistaken={mistaken}
            view={view}
            placing={placing !== null}
            onView={setView}
            onSelect={(next) => dispatch({ type: 'select', selection: next })}
            onPlace={place}
            onDrag={drag}
            onDragEnd={settle}
          />
          <p className="stage-help">{placing ? text.palette.placing(text.name(placing.kind)) : text.stage.help}</p>
        </div>

        <aside className="panel">
          <section className="file" aria-label={text.file.heading}>
            <label>
              {text.file.name}
              <input type="text" value={name} onChange={({ target }) => edit(() => ({ name: target.value.replaceAll(/[^a-z0-9-]/g, '') }), 'name')} onBlur={settle} />
            </label>
            <span className="pair">
              <select
                aria-label={text.file.open}
                value=""
                onChange={({ target }) => openContents(LEVEL_FILES.get(target.value)!, target.value.split('/').at(-1)!)}
              >
                <option value="">{text.file.open}</option>
                {[...LEVEL_FILES.keys()].map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
              <button type="button" className="quiet" onClick={() => filePicker.current?.click()}>
                {text.file.fromDisk}
              </button>
              <input
                ref={filePicker}
                type="file"
                accept=".json"
                hidden
                data-testid="file-picker"
                onChange={async ({ target }) => {
                  const [file] = target.files ?? [];
                  if (!file) return;
                  const contents = await file.text();
                  // So that choosing the same file again opens it again.
                  target.value = '';
                  openContents(contents, file.name.replace(/\.json$/, ''));
                }}
              />
            </span>
            <span className="pair">
              <button type="button" className="quiet" onClick={() => open(createDraft(), 'new-level')}>
                {text.file.new}
              </button>
              <button type="button" className="quiet" onClick={() => save(present)}>
                {text.file.save}
              </button>
              <button type="button" disabled={checked.problems.length > 0 || exporting} title={checked.problems.length > 0 ? text.file.fix : undefined} onClick={exportFile}>
                {exporting ? text.file.exporting : text.file.export}
              </button>
            </span>
            {isChanged && <p className="help">{text.file.changed}</p>}
            {message && (
              <p role="alert" className={message.isGood ? 'good' : 'mistake'}>
                {message.text}
              </p>
            )}
          </section>
          <Problems problems={checked.problems} onOpen={openProblem} />
          <SelectionSettings
            draft={draft}
            selection={selection}
            onChangeAll={(key, value) => edit((current) => ({ draft: changeItems(current.draft, current.selection, (item) => setAt(item, [key], value)) }), `set all ${key}`)}
            onSelectKind={selectKind}
          />
          <BotPanel
            draft={draft}
            report={bot.report}
            playable={checked.level !== undefined}
            onRun={runBot}
            onStop={() => {
              bot.cancel();
              setExporting(false);
            }}
            onWatch={({ file }, botSeed) => setTest({ file, botSeed })}
          />
          <LevelSettings draft={draft} />
        </aside>
      </div>
      {test && <TestPlay test={test} onLeave={leaveTest} />}
    </FormContext>
  );
}
