import type { Title } from '@noshwick/levels/player';
import { checkDraft, type CheckedDraft, finishDraft, fromDraft, toDraft } from '@noshwick/levels/player-check';
import type { LevelDraft } from '@noshwick/simulation';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { ItemRef } from '../drafts/draft.ts';
import { type Action, changeHistory, type History, startHistory } from '../drafts/history.ts';
import type { MyLevel } from '../my-levels/entry.ts';
import { getMyLevels } from '../my-levels/store.ts';
import { text } from '../text.ts';
import type { Arranged } from './arrange.ts';
import { describeChange } from './describe.ts';

const words = text.maker;

/** Undo keeps the title as the name of the Level, which is written as its two numbers. */
const writeTitle = (title: Title) => title.join();
const readTitleOf = (name: string) => name.split(',').map(Number) as unknown as Title;

export interface Maker {
  readonly history: History;
  readonly draft: LevelDraft;
  readonly title: Title;
  /** What is selected, which is never more than one thing. */
  readonly selected: ItemRef | undefined;
  /** What the checks say of the Level, or of how it was a moment ago while many changes follow each other. */
  readonly checked: CheckedDraft;
  /** What has just happened, for screen readers. */
  readonly message: string;
  /** Changes the Level. Changes with the same `step` are undone together. */
  readonly change: (edit: (draft: LevelDraft) => LevelDraft, step?: string) => void;
  /** Changes it to what arranging something has made of it. */
  readonly arrange: (arranged: Arranged) => void;
  readonly retitle: (title: Title) => void;
  readonly select: (ref: ItemRef | undefined, said?: string) => void;
  /** Ends a step. */
  readonly settle: () => void;
  readonly undo: () => void;
  readonly redo: () => void;
  readonly say: (message: string) => void;
}

/** The Level that is being made. Every change is stored as soon as it is made. */
export function useMaker(entry: MyLevel): Maker {
  const [history, setHistory] = useState(() => startHistory(toDraft(entry.level), writeTitle(entry.level.title)));
  // Several can follow each other before React draws the first.
  const latest = useRef(history);
  /** The Level before the step that is going on, so that a drag is described once and as a whole. */
  const before = useRef<History['present'] | null>(null);
  const [message, setMessage] = useState('');
  const { draft, name, selection } = history.present;

  const say = useCallback((said: string) => {
    // The same words twice would be said only once.
    if (said) setMessage((current) => (current === said ? `${said}\u00A0` : said));
  }, []);

  const act = useCallback((action: Action): readonly [was: History, is: History] => {
    const was = latest.current;
    const is = changeHistory(was, action);
    latest.current = is;
    if (is !== was) setHistory(is);
    return [was, is];
  }, []);

  const actions = useMemo(() => {
    const settle = () => {
      const started = before.current;
      before.current = null;
      if (started) say(describeChange(started, latest.current.present));
      act({ type: 'settle' });
    };
    const edit = (action: Action & { type: 'edit' }) => {
      if (action.step === undefined) settle();
      else before.current ??= latest.current.present;
      const [was, is] = act(action);
      if (action.step === undefined) say(describeChange(was.present, is.present));
    };
    const go = (type: 'undo' | 'redo', describe: (change: string) => string) => {
      settle();
      const [was, is] = act({ type });
      if (is !== was) say(describe(describeChange(was.present, is.present)));
    };
    return {
      settle,
      change: (change: (draft: LevelDraft) => LevelDraft, step?: string) =>
        edit({
          type: 'edit',
          ...(step !== undefined && { step }),
          edit: ({ draft: current }) => {
            const changed = change(current);
            return changed === current ? {} : { draft: finishDraft(changed) };
          },
        }),
      arrange: ({ draft: arranged, selection: chosen }: Arranged) => edit({ type: 'edit', edit: () => ({ draft: arranged, selection: chosen }) }),
      retitle: (title: Title) => edit({ type: 'edit', edit: () => ({ name: writeTitle(title) }) }),
      select: (ref: ItemRef | undefined, said?: string) => {
        settle();
        act({ type: 'select', selection: ref ? [ref] : [] });
        if (said) say(said);
      },
      undo: () => go('undo', words.undone),
      redo: () => go('redo', words.redone),
    };
  }, [act, say]);

  const title = useMemo(() => readTitleOf(name), [name]);
  useEffect(() => getMyLevels().save(entry, fromDraft(draft, title)), [entry, draft, title]);

  const steady = useDeferredValue(draft);
  const checked = useMemo(() => checkDraft(steady), [steady]);
  const isUnfinished = checked.problems.length > 0;
  useEffect(() => getMyLevels().mark(entry.id, isUnfinished), [entry, isUnfinished]);

  return { history, draft, title, selected: selection[0], checked, message, say, ...actions };
}
