import { useMemo } from 'react';
import { AvatarSpot } from '../avatar/AvatarSpot.tsx';
import { withAddress } from '../avatar/player.ts';
import { findPrize } from '../cosmetics/catalogue.ts';
import { WORLD_PICTURES } from '../identity/pictures.ts';
import type { LevelEntry } from '../levels.ts';
import { useNeedsConnection } from '../offline/useConnection.ts';
import { type CourseState, isFinaleCourse, type LevelState } from '../progress/campaign.ts';
import { Stars } from '../Stars.tsx';
import { useStillness } from '../stillness.ts';
import { text } from '../text.ts';
import { showCourse } from './address.ts';
import { Done, Lock } from './Lock.tsx';
import { NeedsConnection } from './NeedsConnection.tsx';
import { steer } from './steer.ts';
import { Swatch } from './Swatch.tsx';
import { useBelongings, useSave } from './useProgress.ts';

const words = text.map;

/** The player's Avatar and Nosh, at the Level where they are. */
function Travellers() {
  const { avatar, cosmetics } = useBelongings();
  const look = useMemo(() => withAddress(avatar.look), [avatar.look]);
  const still = useStillness();
  return <AvatarSpot label={words.here} look={look} nosh={cosmetics.worn} still={still} waits />;
}

interface StopProps {
  readonly level: LevelEntry;
  readonly state: LevelState;
  readonly stars: number;
  readonly isNext: boolean;
  readonly isHere: boolean;
  readonly isAway: boolean;
}

/** One World of the Course. */
function Stop({ level: { id, group }, state, stars, isNext, isHere, isAway }: StopProps) {
  const inside = (
    <>
      <img src={WORLD_PICTURES[group]} alt="" width="720" height="251" loading="lazy" />
      <strong>{text.levels.group(group)}</strong>
      {state === 'cleared' ? (
        <span className="stars">
          <Stars stars={stars} />
          <span className="visually-hidden">{`${words.cleared}, ${text.results.stars(stars)}`}</span>
        </span>
      ) : (
        <small>{state === 'locked' ? words.locked : isNext ? words.next : words.uncleared}</small>
      )}
      {state === 'cleared' && <Done />}
      {state === 'locked' && <Lock />}
      {isAway && <NeedsConnection />}
    </>
  );
  return (
    <li className={isHere ? 'here' : undefined}>
      {isHere && <Travellers />}
      {state === 'locked' ? (
        <div className="stop locked">{inside}</div>
      ) : (
        <a className={isNext ? 'stop next' : 'stop'} href={`#${id}`} data-first={isNext || undefined}>
          {inside}
        </a>
      )}
    </li>
  );
}

/** Goes to the Course before or after this one. It stays where it is at either end, so that it keeps the focus. */
function Turn({ to, label, path }: { to: number | undefined; label: string; path: string }) {
  return (
    <button type="button" className="round quiet" aria-label={label} aria-disabled={to === undefined} onClick={() => to !== undefined && showCourse(to)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}

/** What a Finale Course gives, and how to get it. */
function Prize({ course }: { course: number }) {
  const { cosmetics } = useBelongings();
  const prize = findPrize(course);
  if (!prize) return null;
  return (
    <div className="prize">
      <Swatch cosmetic={prize} />
      <p>
        <strong>{words.prize(text.shop.cosmetics[prize.id as keyof typeof text.shop.cosmetics], text.shop.slot[prize.slot])}</strong>
        <br />
        {cosmetics.owned.includes(prize.id) ? words.hasPrize : words.earnPrize(course)}
      </p>
    </div>
  );
}

interface TrailProps {
  readonly state: CourseState;
  /** The numbers of the Courses on either side. */
  readonly before: number | undefined;
  readonly after: number | undefined;
  /** The Levels to play next and where the player is, which may be in another Course. */
  readonly next: string | undefined;
  readonly here: string | undefined;
}

/** One Course: how far the player has got in it, and its Worlds in order. */
export function CourseTrail({ state: { course, status, clears, stars, needs, opens, levels }, before, after, next, here }: TrailProps) {
  const save = useSave();
  const needsConnection = useNeedsConnection();
  const { number } = course;
  const isFinale = isFinaleCourse(number);
  const all = course.levels.length;
  const sentences = needs ? [words.needs(needs.clears, needs.course)] : [`${words.clears(clears, all)}.`, `${words.stars(stars, all * 3)}.`, opens && words.opens(opens.clears, opens.course)];
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the arrow keys only move between its links and buttons
    <section className={isFinale ? 'course finale' : 'course'} aria-labelledby="course" data-status={status} onKeyDown={steer}>
      <div className="course-top">
        <Turn to={before} label={words.before} path="M15 5l-7 7 7 7" />
        <h2 id="course" tabIndex={-1} aria-live="polite">
          {words.course(number, isFinale)}
        </h2>
        <Turn to={after} label={words.after} path="M9 5l7 7-7 7" />
        <a className="button quiet all-courses" href="#courses">
          {words.all}
        </a>
      </div>
      <p className={needs ? 'count needs' : 'count'}>
        {needs && <Lock />}
        <span>{sentences.filter(Boolean).join(' ')}</span>
      </p>
      {!needs && (
        <div className="bar" aria-hidden="true">
          <span style={{ width: `${(clears / all) * 100}%` }} />
          {opens && opens.clears > 0 && <i style={{ left: `${((clears + opens.clears) / all) * 100}%` }} />}
        </div>
      )}
      {isFinale && <Prize course={number} />}
      <ol className="trail">
        {levels.map(({ level, state }) => (
          <Stop
            key={level.id}
            level={level}
            state={state}
            stars={save.levels[level.id]?.stars ?? 0}
            isNext={level.id === next}
            isHere={level.id === here}
            isAway={state !== 'locked' && needsConnection(level.id)}
          />
        ))}
      </ol>
    </section>
  );
}
