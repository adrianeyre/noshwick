import type { LevelDraft } from '@noshwick/simulation';
import type { ItemRef } from './draft.ts';

/** Everything that undo brings back. */
export interface Snapshot {
  readonly draft: LevelDraft;
  /** What the Level is called where it is kept, such as "3" for a file called 3.json. */
  readonly name: string;
  readonly selection: readonly ItemRef[];
}

export interface History {
  readonly past: readonly Snapshot[];
  readonly present: Snapshot;
  readonly future: readonly Snapshot[];
  /** What the latest change was part of, such as one drag. More changes with the same name join it as a single step. */
  readonly step: string | null;
}

/** Steps to keep. Snapshots share whatever didn't change, so they are small. */
const MOST_STEPS = 500;

export type Action =
  | { readonly type: 'edit'; readonly edit: (present: Snapshot) => Partial<Snapshot>; readonly step?: string }
  | { readonly type: 'select'; readonly selection: readonly ItemRef[] }
  /** Ends a step, so that the next change starts another. */
  | { readonly type: 'settle' }
  | { readonly type: 'undo' }
  | { readonly type: 'redo' };

export function startHistory(draft: LevelDraft, name: string): History {
  return { past: [], present: { draft, name, selection: [] }, future: [], step: null };
}

export function changeHistory(history: History, action: Action): History {
  const { past, present, future, step } = history;
  switch (action.type) {
    case 'edit': {
      const next = { ...present, ...action.edit(present) };
      if (next.draft === present.draft && next.name === present.name) return next.selection === present.selection ? history : { ...history, present: next };
      const joins = action.step !== undefined && action.step === step;
      return { past: joins ? past : [...past, present].slice(-MOST_STEPS), present: next, future: [], step: action.step ?? null };
    }
    case 'select':
      return { ...history, present: { ...present, selection: action.selection }, step: null };
    case 'settle':
      return step === null ? history : { ...history, step: null };
    case 'undo': {
      const previous = past.at(-1);
      return previous ? { past: past.slice(0, -1), present: previous, future: [present, ...future], step: null } : history;
    }
    case 'redo': {
      const [next, ...rest] = future;
      return next ? { past: [...past, present], present: next, future: rest, step: null } : history;
    }
  }
}
