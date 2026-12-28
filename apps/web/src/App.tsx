import { Component, lazy, type ReactNode, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Heading, useTitle } from './Heading.tsx';
import type { LevelEntry } from './levels.ts';
import { courseOf, isEndlessOpen, isUnlocked, readCourses } from './progress/campaign.ts';
import { catchUp } from './progress/changes.ts';
import { getProgress } from './progress/store.ts';
import { readAddress, readCourse, readMyLevel, readShared, subscribeToAddress } from './screens/address.ts';
import { AchievementsScreen } from './screens/AchievementsScreen.tsx';
import { CoursesScreen } from './screens/CoursesScreen.tsx';
import { CreditsScreen } from './screens/CreditsScreen.tsx';
import { EndlessScreen } from './screens/EndlessScreen.tsx';
import { MapScreen } from './screens/MapScreen.tsx';
import { PrivacyScreen } from './screens/PrivacyScreen.tsx';
import { SaveProblemScreen } from './screens/SaveProblemScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import { Toasts } from './screens/Toasts.tsx';
import { useEverything, useProgress, useSave } from './screens/useProgress.ts';
import { text } from './text.ts';
import { listenForUnlock } from './unlocked.ts';
import { findVisit, type Visit } from './visit.ts';
import { loadPlay } from './worlds/download.ts';
import { LevelGate } from './worlds/LevelGate.tsx';

// Drawing and physics are most of the download, so the Map opens without them.
const PlayScreen = lazy(async () => ({ default: (await loadPlay()).PlayScreen }));
const MyLevelsScreen = lazy(async () => ({ default: (await import('./my-levels/MyLevelsScreen.tsx')).MyLevelsScreen }));
const PlayMyLevel = lazy(async () => ({ default: (await import('./my-levels/PlayMyLevel.tsx')).PlayMyLevel }));
const SharedLevelScreen = lazy(async () => ({ default: (await import('./my-levels/SharedLevelScreen.tsx')).SharedLevelScreen }));
const EditMyLevel = lazy(async () => ({ default: (await import('./maker/EditMyLevel.tsx')).EditMyLevel }));
const AlbumScreen = lazy(async () => ({ default: (await import('./screens/AlbumScreen.tsx')).AlbumScreen }));
const AvatarScreen = lazy(async () => ({ default: (await import('./screens/AvatarScreen.tsx')).AvatarScreen }));
const ShopScreen = lazy(async () => ({ default: (await import('./screens/ShopScreen.tsx')).ShopScreen }));
const AvatarViewer = lazy(async () => ({ default: (await import('./avatar/AvatarViewer.tsx')).AvatarViewer }));
const NoshViewer = lazy(async () => ({ default: (await import('./cosmetics/NoshViewer.tsx')).NoshViewer }));
const ModelViewer = lazy(async () => ({ default: (await import('./models/ModelViewer.tsx')).ModelViewer }));

function Failure() {
  useTitle(text.failure);
  return (
    <main className="message">
      <div role="alert">
        <h1>{text.failure}</h1>
        <p>{text.failed}</p>
      </div>
      <a className="button" href="#">
        {text.levels.back}
      </a>
    </main>
  );
}

/** Shows a message instead of a blank page when something fails, such as a download or WebGL. */
class ProblemCatcher extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? <Failure /> : this.props.children;
  }
}


/** Says why something that somebody has the address of can't be played yet. */
function Locked({ level, isEndless }: { level: LevelEntry; isEndless: boolean }) {
  const needs = readCourses(useSave()).find(({ course }) => course.number === courseOf(level))?.needs;
  return (
    <main className="message">
      <Heading title={isEndless ? text.endless.locked(level.group) : text.map.levelLocked} />
      <p>{isEndless ? text.endless.needs(level.group) : needs && text.map.needs(needs.clears, needs.course)}</p>
      <a className="button" href="#">
        {text.levels.back}
      </a>
    </main>
  );
}

function OpenLevel({ visit: { level, mode } }: { visit: Visit }) {
  const save = useSave();
  const everything = useEverything();
  const isLocked = mode.type === 'level' ? !isUnlocked(level.id, save) : mode.type === 'endless' && !isEndlessOpen(level.group, save);
  // Once it is open it stays open until the player leaves, so that locking everything again never ends a play.
  const [wasOpen, setWasOpen] = useState(false);
  const isOpen = !isLocked || everything || wasOpen;
  if (isOpen && !wasOpen) setWasOpen(true);
  if (!isOpen) return <Locked level={level} isEndless={mode.type === 'endless'} />;
  return (
    <LevelGate level={level} remember={mode.type === 'level'}>
      <PlayScreen level={level} mode={mode} />
    </LevelGate>
  );
}

function OpenScreen({ id }: { id: string }) {
  const mine = readMyLevel(id);
  if (mine) return mine.isEditing ? <EditMyLevel id={mine.id} /> : <PlayMyLevel id={mine.id} />;
  const shared = readShared(id);
  if (shared !== null) return <SharedLevelScreen code={shared} />;
  if (id === 'my-levels') return <MyLevelsScreen />;
  if (id === 'avatar') return <AvatarScreen />;
  if (id === 'album') return <AlbumScreen />;
  if (id === 'shop') return <ShopScreen />;
  if (id === 'achievements') return <AchievementsScreen />;
  if (id === 'endless') return <EndlessScreen />;
  if (id === 'settings') return <SettingsScreen />;
  if (id === 'credits') return <CreditsScreen />;
  if (id === 'privacy') return <PrivacyScreen />;
  if (id === 'courses') return <CoursesScreen />;
  return <MapScreen course={readCourse(id)} />;
}

/** Everything that needs the player's progress, once it has been read. */
function Game({ id }: { id: string }) {
  const progress = useProgress();
  useEffect(listenForUnlock, []);
  // Found once for each address, so that a Daily Challenge stays the same past midnight.
  const visit = useMemo(() => findVisit(id), [id]);
  // A save may come with a Finale Course that is already cleared, from an older version or a file.
  const save = progress.phase === 'ready' ? progress.save : null;
  useEffect(() => {
    if (save) getProgress().change((current) => catchUp(current));
  }, [save]);
  if (progress.phase === 'loading') return <p className="message">{text.loading}</p>;
  if (progress.phase === 'unreadable') return <SaveProblemScreen problem={progress.problem} stored={progress.stored} />;
  return (
    <>
      {/* The Map stays when it shows another Course, and with it the focus. */}
      <ProblemCatcher key={readCourse(id) === null ? id : ''}>
        <Suspense fallback={<p className="message">{text.loading}</p>}>{visit ? <OpenLevel visit={visit} /> : <OpenScreen id={id} />}</Suspense>
      </ProblemCatcher>
      <Toasts />
    </>
  );
}

/** The open Level or screen is part of the address, so the browser's back button leaves it. */
export function App() {
  const id = useSyncExternalStore(subscribeToAddress, readAddress);
  const parameters = new URLSearchParams(window.location.search);
  const Viewer = parameters.has('avatar') ? AvatarViewer : parameters.has('nosh') ? NoshViewer : parameters.has('models') ? ModelViewer : null;
  if (Viewer && !findVisit(id)) {
    return (
      <ProblemCatcher>
        <Suspense fallback={<p className="message">{text.loading}</p>}>
          <Viewer />
        </Suspense>
      </ProblemCatcher>
    );
  }
  return <Game id={id} />;
}
