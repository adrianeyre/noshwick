import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { COURSES_IN_BLOCK, courseOf, type CourseState, findNext, isFinaleCourse, readCourses } from '../progress/campaign.ts';
import { text } from '../text.ts';
import { readLastLevel } from '../worlds/next.ts';
import { cameFrom, courseAddress, readCourse } from './address.ts';
import { Done, Lock } from './Lock.tsx';
import { chooseCourse } from './MapScreen.tsx';
import { CoursesStage } from '../stage/Tiles.tsx';
import { Head, Screen } from './Screen.tsx';
import { steer } from './steer.ts';
import { useEverything, useSave } from './useProgress.ts';

const words = text.courses;

function Cell({ state: { course, status, stars }, isCurrent, isStop, onFocus }: { state: CourseState; isCurrent: boolean; isStop: boolean; onFocus: () => void }) {
  const { number } = course;
  const isFinale = isFinaleCourse(number);
  return (
    <a
      className={isFinale ? 'cell finale' : 'cell'}
      href={`#${courseAddress(number)}`}
      aria-current={isCurrent || undefined}
      data-first={isCurrent || undefined}
      data-status={status}
      tabIndex={isStop ? 0 : -1}
      onFocus={onFocus}
      onClick={() => chooseCourse(number)}
    >
      <span className="visually-hidden">{words.label(number, isFinale, stars, course.levels.length * 3, status)}</span>
      <strong aria-hidden="true">{number}</strong>
      <span aria-hidden="true">
        {status === 'cleared' && <Done />}
        {status === 'locked' ? <Lock /> : `${stars}★`}
      </span>
      {isFinale && <small aria-hidden="true">{words.finale}</small>}
    </a>
  );
}

/**
 * Every Course that is built, in blocks of ten. Together they are one stop for the Tab key, and the arrow keys move
 * between them, so nobody has to pass a hundred links.
 */
export function CoursesScreen() {
  const save = useSave();
  const everything = useEverything();
  const grid = useRef<HTMLDivElement>(null);
  const states = readCourses(save, { everything });
  const [from] = useState(cameFrom);
  const next = findNext(readCourses(save), readLastLevel());
  const current = next ? courseOf(next) : states.at(-1)!.course.number;
  const [stop, setStop] = useState(current);
  const blocks = [...Map.groupBy(states, ({ course }) => Math.ceil(course.number / COURSES_IN_BLOCK))];
  // Back to the Course that the player was looking at.
  const back = from !== null && readCourse(from) !== null ? `#${from}` : '#';

  useEffect(() => {
    const place = grid.current?.querySelector<HTMLElement>('[aria-current]');
    place?.scrollIntoView({ block: 'center' });
    place?.focus({ preventScroll: true });
  }, []);

  const move = (event: KeyboardEvent) => {
    if (event.key === 'Home' || event.key === 'End') {
      const cells = grid.current!.querySelectorAll<HTMLElement>('a.cell');
      cells[event.key === 'Home' ? 0 : cells.length - 1]?.focus();
      event.preventDefault();
    } else steer(event);
  };
  return (
    <Screen id="courses">
      <Head picture={<CoursesStage />}>
        <p>
          {words.about(states.filter(({ status }) => status === 'cleared').length, states.length)} <span id="course-keys">{words.keys}</span>
        </p>
        <p>
          <a className="button quiet" href={back} data-back>
            {text.levels.back}
          </a>
        </p>
      </Head>
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the arrow keys only move between the links */}
      <div className="blocks" ref={grid} onKeyDown={move}>
        {blocks.map(([block, courses]) => {
          const last = block * COURSES_IN_BLOCK;
          return (
            <section key={block} aria-labelledby={`block-${block}`}>
              <h2 id={`block-${block}`}>{words.block(last - COURSES_IN_BLOCK + 1, last)}</h2>
              <ol>
                {courses.map((state) => {
                  const { number } = state.course;
                  return (
                    <li key={number}>
                      <Cell state={state} isCurrent={number === current} isStop={number === stop} onFocus={() => setStop(number)} />
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </Screen>
  );
}
