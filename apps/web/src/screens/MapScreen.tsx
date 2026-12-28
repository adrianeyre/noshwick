import { useEffect, useRef, useState } from 'react';
import { LEVELS } from '../levels.ts';
import { useNeedsConnection } from '../offline/useConnection.ts';
import { courseOf, readCourses, suggestLevel } from '../progress/campaign.ts';
import { text } from '../text.ts';
import { prepareNextLevels, readLastLevel } from '../worlds/next.ts';
import { cameFrom, courseAddress } from './address.ts';
import { CourseTrail } from './CourseTrail.tsx';
import { Modes } from './Modes.tsx';
import { Notices } from './Notices.tsx';
import { Screen } from './Screen.tsx';
import { About, Welcome } from './Welcome.tsx';
import { useEverything, useSave } from './useProgress.ts';

const words = text.map;

/** The Course that was just chosen from the grid of all of them. */
let chosen: number | null = null;
export function chooseCourse(course: number): void {
  chosen = course;
}

/** Where the player chooses a Level. It shows the Course in its address, or else the one that the player is at. */
export function MapScreen({ course: asked }: { course: number | null }) {
  const save = useSave();
  const main = useRef<HTMLDivElement>(null);
  const everything = useEverything();
  const states = readCourses(save, { everything });
  const [last] = useState(readLastLevel);
  const needsConnection = useNeedsConnection();
  // What everything being unlocked opens doesn't change what comes next.
  const next = suggestLevel(readCourses(save), last, (id) => !needsConnection(id));
  // The player is at the Level that they came from, or else at the one to play next. After the last, they stay there.
  const [from] = useState(cameFrom);
  const open = states.flatMap(({ levels }) => levels).filter(({ state }) => state !== 'locked');
  const here = [from, next?.id, last].map((id) => open.find(({ level }) => level.id === id)?.level).find((level) => level !== undefined) ?? open.at(-1)?.level;
  const find = (number: number | null | undefined) => states.findIndex(({ course }) => course.number === number);
  const index = Math.max(0, find(asked) < 0 ? find(here && courseOf(here)) : find(asked));
  useEffect(() => prepareNextLevels(next, save, everything), [next, save, everything]);

  // Coming back from a Level or from every Course, the player is where they were. Otherwise the button at the top opens the Level to play next.
  useEffect(() => {
    const isChosen = chosen !== null && window.location.hash === `#${courseAddress(chosen)}`;
    chosen = null;
    const seek = (selector: string) => main.current?.querySelector<HTMLElement>(selector) ?? null;
    const place = cameFrom() === 'courses' ? seek(isChosen ? '#course' : '.all-courses') : ([...(main.current?.querySelectorAll<HTMLElement>('a.stop') ?? [])].find((link) => link.getAttribute('href') === `#${cameFrom()}`) ?? null);
    if (!place) return;
    if (isChosen) main.current!.scrollIntoView();
    else {
      const { top, bottom } = place.getBoundingClientRect();
      const covered = Number.parseFloat(document.documentElement.style.getPropertyValue('--footer')) || 0;
      if (top < 0 || bottom > window.innerHeight - covered) place.scrollIntoView({ block: 'center' });
    }
    place.focus({ preventScroll: true });
  }, []);

  return (
    <Screen id="">
      <Welcome next={next} />
      <Notices />
      <div ref={main} className="courses-place">
        <CourseTrail state={states[index]!} before={states[index - 1]?.course.number} after={states[index + 1]?.course.number} next={next?.id} here={here?.id} />
      </div>
      <Modes />
      {everything && (
        <section className="examples" aria-labelledby="examples">
          <h2 id="examples">{words.examples}</h2>
          <ul>
            {LEVELS.filter(({ group }) => group === 'examples').map(({ id, name }) => (
              <li key={id}>
                <a className="button quiet" href={`#${id}`}>
                  {text.levels.level(name)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <About />
    </Screen>
  );
}
