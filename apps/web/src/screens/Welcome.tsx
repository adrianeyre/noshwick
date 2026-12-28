import type { LevelEntry } from '../levels.ts';
import { CAMPAIGN, countStars, courseOf, COURSES, isFinaleCourse } from '../progress/campaign.ts';
import { HeroStage } from '../stage/HeroStage.tsx';
import { FreeStage, GrowStage, PlayStage, WorldsStage } from '../stage/Tiles.tsx';
import { useIsWide } from '../stage/useIsWide.ts';
import { SCENES } from '../stage/worlds.ts';
import { text } from '../text.ts';
import { useSave } from './useProgress.ts';

const words = text.welcome;

/** The first thing on the Map: the Level to play next, and one button that starts it. Before the first clear it also says what the game is. */
export function Welcome({ next }: { next: LevelEntry | undefined }) {
  const save = useSave();
  const isWide = useIsWide();
  const isNew = Object.keys(save.levels).length === 0;
  const course = next && courseOf(next);
  return (
    <section className="welcome" aria-labelledby="welcome">
      <div className="words">
        <h2 id="welcome">{next ? text.levels.group(next.group) : words.done}</h2>
        {/* Seen above the heading, which names all of this and so comes first. */}
        {course !== undefined && <p className="where">{text.map.course(course, isFinaleCourse(course))}</p>}
        {isNew && (
          <p>
            <strong>{text.tagline}</strong> {words.about}
          </p>
        )}
        {next ? (
          <a className="button go" href={`#${next.id}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5v15l12.5-7.5z" />
            </svg>
            {words.play(text.levels.group(next.group))}
          </a>
        ) : (
          <>
            <p>{words.doneStars(COURSES.reduce((sum, each) => sum + countStars(each, save), 0), COURSES.reduce((sum, { levels }) => sum + levels.length * 3, 0))}</p>
            <a className="button go" href="#courses">
              {words.choose}
            </a>
          </>
        )}
      </div>
      <HeroStage scene={SCENES[next?.group ?? CAMPAIGN[0]!.id] ?? SCENES['city']!} isWide={isWide} />
    </section>
  );
}

const PICTURES = [GrowStage, WorldsStage, PlayStage, FreeStage] as const;

/** For whoever finds the game and wonders what it is, which includes search engines. */
export function About() {
  return (
    <section className="facts" aria-labelledby="facts">
      <h2 id="facts">{words.title}</h2>
      <ul>
        {words.facts.map(({ title, about }, index) => {
          const Drawing = PICTURES[index]!;
          return (
            <li key={title}>
              <div>
                <h3>{title}</h3>
                <p>{about}</p>
              </div>
              <Drawing />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
