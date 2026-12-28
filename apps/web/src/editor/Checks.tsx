import { BOT_RUNS, type LevelDraft, type LevelProblem, RUNS_NEEDED } from '@noshwick/simulation';
import type { Path } from '../drafts/schema.ts';
import { text } from './text.ts';
import type { BotReport } from './useBot.ts';

/** Everything that is wrong, each leading to the setting that causes it. */
export function Problems({ problems, onOpen }: { problems: readonly LevelProblem[]; onOpen: (path: Path) => void }) {
  return (
    <section className="problems" aria-label={text.problems.heading}>
      <h2>{text.problems.heading}</h2>
      <p role="status" className={problems.length === 0 ? 'good' : 'mistake'}>
        {problems.length === 0 ? text.problems.none : text.problems.count(problems.length)}
      </p>
      <ul>
        {problems.map(({ path, message }) => (
          <li key={`${JSON.stringify(path)} ${message}`}>
            <button type="button" onClick={() => onOpen(path)}>
              <strong>{path.length === 0 ? text.problems.whole : text.problems.where(path)}</strong> {message}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface BotPanelProps {
  readonly draft: LevelDraft;
  readonly report: BotReport | null;
  /** Whether the Level can be played as it is. */
  readonly playable: boolean;
  readonly onRun: () => void;
  readonly onStop: () => void;
  readonly onWatch: (report: BotReport, seed: number) => void;
}

/** Has the Bot play the Level, and shows how each seed went. */
export function BotPanel({ draft, report, playable, onRun, onStop, onWatch }: BotPanelProps) {
  const words = text.bot;
  const counted = report?.runs.filter(({ counts }) => counts).length ?? 0;
  const outcome =
    report &&
    {
      running: words.running,
      passed: words.passed(counted, BOT_RUNS),
      failed: words.failed(counted, BOT_RUNS, RUNS_NEEDED),
      broken: words.broken,
    }[report.state];
  return (
    <section className="bot" aria-label={words.heading}>
      <h2>{words.heading}</h2>
      {report?.state === 'running' ? (
        <button type="button" className="quiet" onClick={onStop}>
          {words.stop}
        </button>
      ) : (
        <button type="button" className="quiet" disabled={!playable} onClick={onRun}>
          {words.run}
        </button>
      )}
      <p role="status" className={report?.state === 'passed' ? 'good' : report?.state === 'running' ? undefined : 'mistake'}>
        {outcome}
      </p>
      {report && report.draft !== draft && <p className="help">{words.stale}</p>}
      {report && report.runs.length > 0 && (
        <table>
          <thead>
            <tr>
              <th scope="col">{words.seed}</th>
              <th scope="col">{words.result}</th>
              <th scope="col">{words.timeLeft}</th>
              <th scope="col">{words.stars}</th>
              <td />
            </tr>
          </thead>
          <tbody>
            {report.runs.map(({ seed, result, timeLeft, stars, counts }) => (
              <tr key={seed}>
                <th scope="row">{seed}</th>
                <td className={counts ? 'good' : 'mistake'}>{result === 'cleared' && !counts ? words.tooSlow : words.results[result]}</td>
                <td>{words.seconds(timeLeft)}</td>
                <td>{stars}</td>
                <td>
                  <button type="button" className="quiet small-text" aria-label={words.watchSeed(seed)} onClick={() => onWatch(report, seed)}>
                    {words.watch}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
