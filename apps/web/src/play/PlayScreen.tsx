import { regionOf } from '@noshwick/levels/map';
import { loadPhysics } from '@noshwick/simulation';
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { readPlayersLook } from '../avatar/player.ts';
import { Heading } from '../Heading.tsx';
import { openLevel, type LevelEntry } from '../levels.ts';
import { findOnward, isCampaign, isFinale, readCourses } from '../progress/campaign.ts';
import { type Counted, Recorder } from '../progress/recorder.ts';
import { settings } from '../settings/settings.ts';
import { sound } from '../sound/sound.ts';
import { prefersStillness } from '../stillness.ts';
import { text } from '../text.ts';
import { Feeler } from '../touch.ts';
import { unlocked } from '../unlocked.ts';
import type { Mode } from '../visit.ts';
import { useControls } from './controls.ts';
import { type Leave, PauseDialog, ResultDialog } from './dialogs.tsx';
import { Game, type Status } from './game.ts';
import { NOTHING_WORN, type Worn } from './hole.ts';
import { Hud, Targets } from './Hud.tsx';
import { looksOf } from './looks.ts';
import { MoveHint } from './MoveHint.tsx';
import { Scene } from './Scene.tsx';
import type { Overview } from './view.ts';

interface PlayProps {
  readonly game: Game;
  /** What screen readers call it, unless the page around it has a heading. */
  readonly heading?: string;
  /** The Cosmetics that the hole wears. */
  readonly worn?: Worn;
  /** Holds what the player is given, if this play counts towards their progress. */
  readonly recorder?: Recorder | null;
  /** Whether the Level ends with the fall of a World's Landmark. */
  readonly endsWorld?: boolean;
  /** Finds the Level to go on to after a clear, or nothing when none is left. Without it there is nowhere to go on to. */
  readonly findNext?: (() => LevelEntry | undefined) | undefined;
  readonly leave?: Leave;
}

/** Passes on the settings that a game needs, now and whenever they change. */
function followSettings(game: Game): () => void {
  const follow = () => {
    const { sensitivity, relaxed } = settings.get();
    game.steering.sensitivity = sensitivity;
    game.setRelaxed(relaxed);
  };
  follow();
  return settings.subscribe(follow);
}

/** Plays the music for as long as the game is on the screen. */
function accompany(game: Game): () => void {
  const follow = () => sound.accompany(game.getStatus(), regionOf(game.level.world));
  follow();
  const stop = game.subscribe(follow);
  return () => {
    stop();
    sound.accompany(null);
  };
}

/** Milliseconds in which Nosh is seen to be glad before the results cover it. */
const GLAD = 900;

/** Whether to show the results. After a clear they wait a moment, unless the player prefers less motion. */
function useIsOver({ phase, endless }: Status): boolean {
  const isEndless = endless !== null;
  const [isOver, setOver] = useState(false);
  useEffect(() => {
    if (phase !== 'cleared' && phase !== 'failed') return;
    const timer = setTimeout(() => setOver(true), phase === 'cleared' && !isEndless && !prefersStillness() ? GLAD : 0);
    return () => {
      clearTimeout(timer);
      setOver(false);
    };
  }, [phase, isEndless]);
  return isOver;
}

/** Shows a game that is ready to play. */
export function Play({ game, heading, worn = NOTHING_WORN, recorder = null, endsWorld = false, findNext, leave }: PlayProps) {
  const surface = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLParagraphElement>(null);
  const status = useSyncExternalStore(game.subscribe, game.getStatus);
  // Tests and reviewers can tell from the page when the Avatar and the models are there, or that they aren't coming.
  const [avatar, setAvatar] = useState<'loading' | 'drawn' | 'missing'>('loading');
  const [models, setModels] = useState<'loading' | 'drawn' | 'missing'>('loading');
  const [pictures, setPictures] = useState<ReadonlyMap<string, string>>(new Map());
  const looks = useMemo(
    () => looksOf(game.level).map((look) => ({ ...look, ...(pictures.has(look.kind) && { picture: pictures.get(look.kind)! }) })),
    [game, pictures],
  );
  const [look] = useState(readPlayersLook);
  const measuring = new URLSearchParams(window.location.search).has('details');
  const goal = status.next === null ? text.play.goal : text.play.goalInOrder;
  const isWaiting = status.phase === 'ready' && !status.paused;
  const intro = useId();
  const view = useRef<Overview>({ x: 0, z: 0, distance: 0 });
  useControls(surface, game, view);
  useEffect(() => followSettings(game), [game]);
  useEffect(() => accompany(game), [game]);
  const isOver = useIsOver(status);

  return (
    <>
      {/* What to swallow is read with it. How to steer is announced when its hint appears. */}
      {heading !== undefined && <Heading hidden title={heading} about={isWaiting ? intro : undefined} />}
      <div className="scene" ref={surface} data-testid="scene" data-avatar={avatar} data-models={models}>
        <Scene
          game={game}
          worn={worn}
          look={look}
          viewRef={view}
          onAvatar={(drawn) => setAvatar(drawn ? 'drawn' : 'missing')}
          onModels={(drawn) => setModels(drawn ? 'drawn' : 'missing')}
          onPicture={(kind, picture) => setPictures((current) => new Map(current).set(kind, picture))}
          onMeasure={
            measuring
              ? (values) => {
                  if (details.current) details.current.textContent = values;
                }
              : null
          }
        />
      </div>
      <Hud game={game} status={status} looks={looks} />
      {isWaiting && (
        <section className="intro" id={intro}>
          <div>
            <h2 id={`${intro}goal`}>{goal}</h2>
            <Targets named targets={status.targets} next={status.next} looks={looks} labelledBy={`${intro}goal`} />
            {status.endless && <p>{text.endless.hint}</p>}
            <MoveHint />
          </div>
        </section>
      )}
      {measuring && <p className="details" ref={details} data-testid="details" />}
      {status.paused && <PauseDialog game={game} status={status} leave={leave} />}
      {isOver && (status.phase === 'cleared' || status.phase === 'failed') && (
        <ResultDialog game={game} status={status} looks={looks} recorder={recorder} leave={leave} avatar={look} worn={worn} isFinale={endsWorld} findNext={findNext} />
      )}
    </>
  );
}

/** The Cosmetics that the player's hole wears now. */
export function readWorn(): Worn {
  return unlocked.read()?.cosmetics.worn ?? NOTHING_WORN;
}

/** What a play counts towards, or null for the examples, which aren't on the Map and give no progress. */
function countedAs({ id, group }: LevelEntry, mode: Mode): Counted | null {
  if (mode.type === 'endless') return { type: 'endless', world: group };
  if (mode.type === 'daily') return { type: 'daily', date: mode.date };
  return isCampaign(id) ? { type: 'level', level: id } : null;
}

function headingOf({ group, name }: LevelEntry, { type }: Mode): string {
  if (type === 'level') return text.play.heading(group, text.levels.level(name));
  return text.play.heading(text[type].title, text.levels.group(group));
}

/** The Level to play after a clear, by the progress that already has it. */
function findLevelAfter({ id }: LevelEntry): LevelEntry | undefined {
  const save = unlocked.read();
  return save ? findOnward(readCourses(save, { everything: unlocked.getState().isOn }), id) : undefined;
}

/** Loads a Level and plays it. */
export function PlayScreen({ level, mode }: { level: LevelEntry; mode: Mode }) {
  const [game, setGame] = useState<Game | null>(null);
  const recorder = useMemo(() => {
    const counted = countedAs(level, mode);
    return counted && new Recorder(counted);
  }, [level, mode]);
  const [worn] = useState(readWorn);
  const [problem, setProblem] = useState<Error | null>(null);
  const goesOn = mode.type === 'level' && isCampaign(level.id);

  useEffect(() => {
    let wanted = true;
    let opened: Game | null = null;
    Promise.all([loadPhysics(), openLevel(level, mode.type === 'daily' ? mode.challenge : undefined)]).then(
      ([physics, file]) => {
        if (!wanted) return;
        opened = new Game(physics, file, sound, { endless: mode.type === 'endless', relaxed: settings.get().relaxed, feel: new Feeler().feel, ...(recorder && { recorder }) });
        setGame(opened);
      },
      (error: unknown) => setProblem(error instanceof Error ? error : new Error(String(error))),
    );
    return () => {
      wanted = false;
      opened?.free();
    };
  }, [level, mode, recorder]);

  // The app shows the same message for this as for anything else that goes wrong in here.
  if (problem) throw problem;
  return (
    <main>
      {game ? <Play game={game} heading={headingOf(level, mode)} worn={worn} recorder={recorder} endsWorld={goesOn && isFinale(level.id)} findNext={goesOn ? () => findLevelAfter(level) : undefined} /> : <p className="message">{text.loading}</p>}
    </main>
  );
}
