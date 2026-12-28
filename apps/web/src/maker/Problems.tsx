import type { PlayerProblem } from '@noshwick/levels/player-check';
import type { LevelDraft } from '@noshwick/simulation';
import { readItem } from '../drafts/draft.ts';
import { text } from '../text.ts';
import { nameItem } from './describe.ts';

const words = text.maker;

/** Says what is wrong in words that everybody knows. */
export function explain(draft: LevelDraft, { code, item, kind }: PlayerProblem): string {
  const found = item && readItem(draft, item);
  return words.problems[code](kind !== undefined ? text.object(kind) : item && found ? nameItem(item, found) : '');
}

/** Everything that keeps the Level from being played, each with a way to where it is. */
export function Problems({ draft, problems, onShow }: { draft: LevelDraft; problems: readonly PlayerProblem[]; onShow: (problem: PlayerProblem) => void }) {
  if (problems.length === 0) return <p>{words.ready}</p>;
  return (
    <>
      <h2>{words.toFixTitle}</h2>
      <ul className="problems">
        {problems.map((problem) => {
          const said = explain(draft, problem);
          return (
            <li key={JSON.stringify(problem)}>
              <p>{said}</p>
              {problem.code !== 'other' && (
                <button type="button" aria-label={words.showProblem(said)} onClick={() => onShow(problem)}>
                  {words.showMe}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p>{words.keptAnyway}</p>
    </>
  );
}
