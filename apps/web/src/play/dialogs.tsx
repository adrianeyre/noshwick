import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { type Act, actFor, lengthOf } from '../avatar/acts.ts';
import type { AvatarLook } from '../avatar/appearance.ts';
import { AvatarSpot } from '../avatar/AvatarSpot.tsx';
import { findCosmetic } from '../cosmetics/catalogue.ts';
import { Dialog } from '../Dialog.tsx';
import type { LevelEntry } from '../levels.ts';
import { countStars, courseOf, COURSES, isFinaleCourse } from '../progress/campaign.ts';
import type { Reward } from '../progress/changes.ts';
import type { Best, Recorder } from '../progress/recorder.ts';
import { getProgress } from '../progress/store.ts';
import { Swatch } from '../screens/Swatch.tsx';
import { settings } from '../settings/settings.ts';
import { SettingsPanel } from '../settings/SettingsPanel.tsx';
import { useSettings } from '../settings/useSettings.ts';
import { Stars } from '../Stars.tsx';
import { useStillness } from '../stillness.ts';
import { text } from '../text.ts';
import { unlocked } from '../unlocked.ts';
import { prepareNextLevels } from '../worlds/next.ts';
import type { Game, Status } from './game.ts';
import type { Worn } from './hole.ts';
import { Targets } from './Hud.tsx';
import type { Look } from './looks.ts';

/** Where leaving a Level goes, when it isn't to the Map. */
export interface Leave {
  readonly label: string;
  readonly act: () => void;
}

function LeaveLink({ leave, children }: { leave: Leave | undefined; children: ReactNode }) {
  if (leave) {
    return (
      <button type="button" className="quiet" onClick={leave.act}>
        {leave.label}
      </button>
    );
  }
  return (
    <a className="button quiet" href="#">
      {children}
    </a>
  );
}

/** Every setting, over the dialog that it was opened from. */
function SettingsDialog({ game, status, onDone }: { game: Game; status: Status; onDone: () => void }) {
  const { relaxed } = useSettings();
  const isWaiting = game.canRelax && relaxed !== (status.timeLeft === null);
  return (
    <Dialog wide title={text.screens.names.settings} onDismiss={onDone}>
      <SettingsPanel relaxedNote={isWaiting ? text.settings.nextStart(relaxed) : status.endless ? text.settings.alwaysTimed : null} />
      <div className="buttons">
        <button type="button" onClick={onDone}>
          {text.settings.done}
        </button>
      </div>
    </Dialog>
  );
}

export function PauseDialog({ game, status, leave }: { game: Game; status: Status; leave?: Leave | undefined }) {
  const [isSetting, setSetting] = useState(false);
  // Beside the other dialog and not inside it, because React would pass closing this one on to it.
  return (
    <>
      <Dialog title={text.paused.title} onDismiss={() => game.resume()}>
        <div className="buttons">
          <button type="button" onClick={() => game.resume()}>
            {text.paused.resume}
          </button>
          <button type="button" className="quiet" onClick={() => game.restart()}>
            {text.paused.restart}
          </button>
          <button type="button" className="quiet" onClick={() => setSetting(true)}>
            {text.screens.names.settings}
          </button>
          <LeaveLink leave={leave}>{text.paused.leave}</LeaveLink>
        </div>
      </Dialog>
      {isSetting && <SettingsDialog game={game} status={status} onDone={() => setSetting(false)} />}
    </>
  );
}

/** What the player was given for this play, and why. */
function Rewards({ rewards, nothing }: { rewards: readonly Reward[]; /** Said when there are none. */ nothing: string | null }) {
  if (rewards.length === 0) return nothing && <p className="nothing">{nothing}</p>;
  const total = rewards.reduce((sum, { coins }) => sum + coins, 0);
  return (
    <section className="rewards" aria-label={text.rewards.title}>
      <ul>
        {rewards.map((reward) => (
          <li key={text.rewards.describe(reward)}>
            <span>{text.rewards.describe(reward)}</span>
            {reward.coins > 0 && <strong>{text.rewards.coins(reward.coins)}</strong>}
          </li>
        ))}
      </ul>
      {total > 0 && <p>{text.rewards.total(total)}</p>}
    </section>
  );
}

/** What is said when the clear was the last of its Course: its Stars, and the Cosmetic of a Finale Course. */
function CourseCleared({ number, rewards }: { number: number; rewards: readonly Reward[] }) {
  const progress = getProgress().getState();
  const course = COURSES.find((each) => each.number === number);
  const prize = rewards.find((reward) => reward.type === 'course');
  const cosmetic = findCosmetic(prize?.cosmetic ?? null);
  return (
    <section className="course-cleared" aria-labelledby="course-cleared">
      <h3 id="course-cleared">{text.results.course(number, isFinaleCourse(number))}</h3>
      {course && progress.phase === 'ready' && <p>{text.map.stars(countStars(course, progress.save), course.levels.length * 3)}</p>}
      {cosmetic && (
        <div className="prize">
          <Swatch cosmetic={cosmetic} />
          <p>{text.results.prize(text.shop.cosmetics[cosmetic.id as keyof typeof text.shop.cosmetics])}</p>
        </div>
      )}
    </section>
  );
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** What there is to show for a run of Endless, however it ended. */
function RunResult({ wave, score, best }: { wave: number; score: number; best: Best | null }) {
  return (
    <>
      <dl>
        <Fact name={text.results.score} value={text.results.number(score)} />
        <Fact name={text.endless.reached} value={text.results.number(wave)} />
        {best && <Fact name={text.endless.personalBest} value={text.results.number(best.score)} />}
      </dl>
      {best?.isNew && <p className="reward">{text.endless.isBest}</p>}
    </>
  );
}

interface ResultProps {
  readonly game: Game;
  readonly status: Status;
  readonly looks: readonly Look[];
  /** Null when the play doesn't count towards progress. */
  readonly recorder: Recorder | null;
  readonly leave?: Leave | undefined;
  /** How the player's Avatar looks, and the Cosmetics of Nosh beside it. */
  readonly avatar: AvatarLook;
  readonly worn: Worn;
  readonly isFinale: boolean;
  /** Finds the Level to go on to after a clear, or nothing when none is left. Without it there is nowhere to go on to. */
  readonly findNext?: (() => LevelEntry | undefined) | undefined;
}

export function ResultDialog({ game, status, looks, recorder, leave, avatar, worn, isFinale, findNext }: ResultProps) {
  const cleared = status.phase === 'cleared';
  const best = recorder && recorder.best;
  const isDaily = recorder?.counted.type === 'daily';
  // A run of Endless always ends when time is up, which is no failure if it is the best so far.
  const isBestRun = status.endless !== null && best?.isNew === true;
  const goesOn = cleared && findNext !== undefined;
  const [next] = useState(() => (cleared ? findNext?.() : undefined));
  const finished = cleared ? recorder?.rewards.find(({ type }) => type === 'course-cleared') : undefined;
  const played = recorder?.counted.type === 'level' ? recorder.counted.level.split('/')[1] : undefined;
  const main = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const about = useId();
  const [act, setAct] = useState<Act | null>(() => actFor({ stars: cleared ? status.stars : isBestRun ? 1 : 0, isFinale: isFinale || finished !== undefined }));
  const still = useStillness();
  const isActing = act !== null && !still;
  const [isDrawn, setDrawn] = useState(false);
  const reaction = !cleared && !isBestRun ? 'failed' : act?.confetti ? 'triumph' : 'cleared';
  const [label] = useState(text.results.avatar[reaction]);
  useEffect(() => {
    const save = unlocked.read();
    return next && save ? prepareNextLevels(next, save, unlocked.getState().isOn) : undefined;
  }, [next]);
  // It goes back to standing by itself.
  useEffect(() => {
    if (!isActing || !isDrawn) return;
    const timer = setTimeout(() => setAct(null), lengthOf(act) * 1000);
    return () => clearTimeout(timer);
  }, [act, isActing, isDrawn]);
  return (
    <Dialog title={cleared ? text.results.cleared : text.results.failed}>
      <AvatarSpot label={label} look={avatar} framing="jump" nosh={worn} mood={reaction === 'failed' ? 'fail' : 'clear'} act={act} still={still} onDrawn={setDrawn} />
      {finished?.type === 'course-cleared' && <CourseCleared number={finished.course} rewards={recorder!.rewards} />}
      {status.endless ? (
        <RunResult wave={status.endless.wave} score={status.score} best={best} />
      ) : cleared ? (
        <>
          <div className="stars" role="img" aria-label={text.results.stars(status.stars)}>
            <Stars stars={status.stars} />
          </div>
          {status.timeLeft === null && <p>{text.results.relaxed}</p>}
          <dl>
            {status.timeLeft !== null && <Fact name={text.results.timeLeft} value={text.results.seconds(status.timeLeft)} />}
            <Fact name={text.results.score} value={text.results.number(status.score)} />
            {isDaily && best && <Fact name={text.daily.bestToday} value={text.results.number(best.score)} />}
          </dl>
        </>
      ) : (
        <>
          <p>{text.results.remaining}</p>
          <Targets
            named
            label={text.results.remaining}
            looks={looks}
            next={status.next}
            targets={status.targets.filter(({ remaining }) => remaining > 0)}
          />
        </>
      )}
      {recorder && !status.endless && <Rewards rewards={recorder.rewards} nothing={!cleared ? null : isDaily ? text.daily.nothing : text.rewards.nothing} />}
      <div className="buttons">
        {/* After a clear the main button goes on, and to the Map when nothing is left to go on to. */}
        {goesOn && (
          <a ref={main} className={next ? 'button go' : 'button'} href={`#${next?.id ?? ''}`}>
            {next ? text.results.next(next.group, next.name === played ? null : courseOf(next)) : text.levels.back}
          </a>
        )}
        <button ref={goesOn ? undefined : main} type="button" className={goesOn ? 'quiet' : undefined} onClick={() => game.restart()}>
          {text.results.retry}
        </button>
        {!cleared && game.canRelax && (
          <>
            <button
              type="button"
              className="quiet"
              aria-describedby={about}
              onClick={() => {
                settings.change({ relaxed: true });
                game.setRelaxed(true);
                game.restart();
              }}
            >
              {text.results.relax}
            </button>
            <p id={about}>{text.settings.aboutRelaxed}</p>
          </>
        )}
        {(!goesOn || next) && <LeaveLink leave={leave}>{text.levels.back}</LeaveLink>}
      </div>
      {isActing && isDrawn && (
        <button
          type="button"
          className="quiet skip"
          onClick={() => {
            setAct(null);
            main.current?.focus();
          }}
        >
          {text.results.skip}
        </button>
      )}
    </Dialog>
  );
}
