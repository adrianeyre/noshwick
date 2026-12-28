import { FLOORS, GRID, MOST_THINGS } from '@noshwick/levels/player';
import type { PlayerProblem } from '@noshwick/levels/player-check';
import type { LevelFile } from '@noshwick/simulation';
import { type KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { deleteItems, isSameItem, type ItemRef, readItem } from '../drafts/draft.ts';
import { showAll, type Size, type StageView, zoom } from '../drafts/view.ts';
import { Heading } from '../Heading.tsx';
import { type MyLevel, nameOf } from '../my-levels/entry.ts';
import { saveAsFile } from '../my-levels/file.ts';
import { getMyLevels } from '../my-levels/store.ts';
import { useMyLevels } from '../my-levels/useMyLevels.ts';
import { findOpenWorlds } from '../my-levels/worlds.ts';
import { MY_LEVELS } from '../screens/address.ts';
import { useEverything, useSave } from '../screens/useProgress.ts';
import { text } from '../text.ts';
import { type Choice, copyItem, countItems, isFull, moveTo, placeChoice, type Spot, turnItem } from './arrange.ts';
import { describeItem, describeSpot, nameChoice } from './describe.ts';
import { suggestTime } from './fair-time.ts';
import { keepOver } from './gestures.ts';
import { ItemList } from './ItemList.tsx';
import { LevelPanel } from './LevelPanel.tsx';
import { MakerPlay } from './MakerPlay.tsx';
import { MakerStage } from './MakerStage.tsx';
import { Problems } from './Problems.tsx';
import { SelectionBar, WAYS } from './SelectionBar.tsx';
import { Tray } from './Tray.tsx';
import { useMaker } from './useMaker.ts';
import './maker.css';

const words = text.maker;
const TABS = ['add', 'level', 'list', 'check'] as const;
type Tab = (typeof TABS)[number];

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  undo: 'M4 9h11a5 5 0 0 1 0 10h-4M8 4.5L3.5 9 8 13.5',
  redo: 'M20 9H9a5 5 0 0 0 0 10h4M16 4.5L20.5 9 16 13.5',
  zoomIn: 'M12 5v14M5 12h14',
  zoomOut: 'M5 12h14',
  showAll: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
} as const;

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const KEYS: Readonly<Record<string, keyof typeof WAYS>> = { ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'right' };
/** How many steps of the grid a key goes with Shift. */
const FAR = 4;

interface Suggestion {
  readonly left: number;
  readonly limit: number;
  readonly seconds: number;
}

/** The Level maker: the floor, and beside or below it everything that can be done there. */
export function Maker({ entry }: { entry: MyLevel }) {
  const maker = useMaker(entry);
  const { draft, title, selected, checked, message, history, change, arrange, select, settle, undo, redo, say } = maker;
  const { unsaved } = useMyLevels();
  const worlds = findOpenWorlds(useSave(), useEverything());
  const [tab, setTab] = useState<Tab>('add');
  const [choice, setChoice] = useState<Choice | null>(null);
  const [marker, setMarker] = useState<Spot>({ x: 0, z: 0 });
  /** Null while all of the Level is shown, however the page is turned. */
  const [looking, setLooking] = useState<StageView | null>(null);
  const [size, setSize] = useState<Size>({ width: 1, height: 1 });
  const [playing, setPlaying] = useState<LevelFile | null>(null);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const floor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const { width } = draft.layout;
  const view = useMemo(() => looking ?? showAll(draft, size, false), [looking, draft, size]);
  const look = useCallback((next: StageView) => setLooking(keepOver(next, width)), [width]);
  /** Brings a spot into the view, unless it is well inside already. */
  const lookAt = (spot: Spot, isNear = false) => {
    if (!looking && !isNear) return;
    const reach = view.distance * 0.2;
    if (isNear || Math.abs(spot.x - view.x) > reach || Math.abs(spot.z - view.z) > reach) look({ ...view, ...spot, distance: isNear ? Math.min(view.distance, FLOORS.small) : view.distance });
  };

  const { problems } = checked;
  const count = problems.length;
  // What the Level opens with needs no telling.
  const counted = useRef<number | null>(null);
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (counted.current !== null && counted.current !== count) setStatus(count === 0 ? words.ready : words.toFix(count));
    counted.current = count;
  }, [count]);

  const name = nameOf({ name: getMyLevels().find(entry.id)?.name ?? entry.name, level: { ...entry.level, title } });
  const mistaken = useMemo(() => problems.flatMap(({ item }) => item ?? []), [problems]);
  const full = isFull(draft);

  const place = (near: Spot) => {
    if (!choice) return;
    const placed = placeChoice(draft, choice, near);
    if (!placed) {
      say(words.full(MOST_THINGS));
      return;
    }
    arrange(placed);
    const { x, z } = readItem(placed.draft, placed.selection[0]!)!;
    setMarker({ x, z });
  };
  const copy = () => {
    const copied = selected && copyItem(draft, selected);
    if (copied) arrange(copied);
    else if (selected) say(words.full(MOST_THINGS));
  };
  const remove = () => {
    if (!selected) return;
    arrange({ draft: deleteItems(draft, [selected]), selection: [] });
    // Its buttons are gone, and the floor is where to go on.
    if (!floor.current?.contains(document.activeElement)) floor.current?.focus();
  };
  const choose = (ref: ItemRef) => {
    const { x, z } = readItem(draft, ref)!;
    setMarker({ x, z });
    lookAt({ x, z });
    select(ref, words.isSelected(describeItem(draft, ref)));
  };
  const deselect = () => {
    select(undefined, words.nothingSelected);
    floor.current?.focus();
  };

  const play = () => {
    // The checks may still be on their way after the last change.
    settle();
    if (count > 0 || !checked.file) {
      setTab('check');
      say([words.toFixTitle, words.toFix(count)].join('. '));
      return;
    }
    setSuggestion(null);
    setPlaying(checked.file);
  };
  const leave = useCallback(
    (left: number | null) => {
      setPlaying(null);
      const limit = draft.timeLimit;
      const seconds = left === null ? null : suggestTime(limit, left);
      if (left !== null && seconds !== null) setSuggestion({ left, limit, seconds });
    },
    [draft.timeLimit],
  );

  const show = ({ code, item, spot }: PlayerProblem) => {
    if (item) {
      choose(item);
      const { x, z } = readItem(draft, item)!;
      lookAt({ x, z }, true);
      floor.current?.focus();
    } else if (spot) {
      setMarker({ x: Math.round(spot.x / GRID) * GRID, z: Math.round(spot.z / GRID) * GRID });
      lookAt(spot, true);
      floor.current?.focus();
    } else {
      setTab(code === 'noTargets' ? 'level' : 'add');
      // Once the other part is there.
      setTimeout(() => (panel.current?.querySelector<HTMLElement>(code === 'noTargets' ? '#targets' : '.tray button') ?? panel.current)?.focus());
    }
  };

  /** What is at the marker, or nearest to it within a step or two. */
  const findAtMarker = (): ItemRef | undefined => {
    const all = (['placements', 'obstacles', 'powerUps'] as const).flatMap((list) =>
      ((list === 'placements' ? draft.layout.placements : draft[list]) ?? []).map((_, index) => {
        const ref = { list, index };
        const item = readItem(draft, ref)!;
        return { ref, away: Math.hypot(item.x - marker.x, item.z - marker.z) };
      }),
    );
    const [nearest] = all.toSorted((a, b) => a.away - b.away);
    return nearest && nearest.away <= 2 * GRID ? nearest.ref : undefined;
  };

  const press = (event: KeyboardEvent) => {
    const { key, shiftKey } = event;
    const isCommand = event.ctrlKey || event.metaKey;
    const way = KEYS[key];
    if (isCommand && key.toLowerCase() === 'd') copy();
    else if (isCommand) return;
    else if (way) {
      const [dx, dz] = WAYS[way].map((step) => step * (shiftKey ? FAR : 1)) as [number, number];
      if (selected) {
        const { x, z } = readItem(draft, selected)!;
        const moved = moveTo(draft, selected, { x: x + dx, z: z + dz });
        const now = readItem(moved, selected)!;
        change(() => moved);
        setMarker({ x: now.x, z: now.z });
        lookAt(now);
      } else {
        const half = width / 2;
        const keep = (value: number) => Math.min(half, Math.max(-half, value));
        const next = { x: keep(marker.x + dx), z: keep(marker.z + dz) };
        setMarker(next);
        lookAt(next);
        const found = [...draft.layout.placements].find(({ x, z }) => Math.hypot(x - next.x, z - next.z) <= GRID);
        say(words.marker(describeSpot(next), found && text.object(found.kind)));
      }
    } else if (key === 'Enter' || key === ' ') {
      if (choice) place(marker);
      else if (selected) select(undefined, words.nothingSelected);
      else {
        const found = findAtMarker();
        if (found) choose(found);
      }
    } else if (key === 'Escape') {
      if (choice) setChoice(null);
      if (selected) select(undefined, words.nothingSelected);
    } else if ((key === 'Delete' || key === 'Backspace') && selected) remove();
    else if (key.toLowerCase() === 'r' && selected) change((current) => turnItem(current, selected));
    else if (key === '+' || key === '=') look(zoom(view, 1 / 1.25));
    else if (key === '-') look(zoom(view, 1.25));
    else return;
    event.preventDefault();
  };

  if (playing) return <MakerPlay file={playing} name={name} onLeave={leave} />;

  const things = countItems(draft);

  return (
    <div
      className="maker-page"
      // Undo works wherever the focus is.
      onKeyDown={(event) => {
        if (!(event.ctrlKey || event.metaKey)) return;
        const key = event.key.toLowerCase();
        if (key !== 'z' && key !== 'y') return;
        event.preventDefault();
        if (key === 'y' || event.shiftKey) redo();
        else undo();
      }}
    >
      <main className="maker">
        <header className="maker-bar">
          <a className="round quiet button" data-back href={`#${MY_LEVELS}`} aria-label={text.myLevels.back}>
            <Icon name="back" />
          </a>
          <Heading title={words.title(name)}>{name}</Heading>
          <button type="button" className="round quiet" aria-label={words.undo} aria-disabled={history.past.length === 0} onClick={undo}>
            <Icon name="undo" />
          </button>
          <button type="button" className="round quiet" aria-label={words.redo} aria-disabled={history.future.length === 0} onClick={redo}>
            <Icon name="redo" />
          </button>
          <button type="button" className="go" onClick={play}>
            {words.play}
          </button>
        </header>
        <div className="work">
          {unsaved.has(entry.id) && (
            <div className="warning maker-notice" role="alert">
              <p>{text.myLevels.unsaved}</p>
              <button
                type="button"
                onClick={() => {
                  const now = getMyLevels().find(entry.id);
                  if (now) saveAsFile(now.level);
                }}
              >
                {text.myLevels.saveAsFile}
              </button>
            </div>
          )}
          {suggestion && (
            <div className="maker-notice" role="alert">
              <p>{(suggestion.seconds > suggestion.limit ? words.narrow : words.easy)(suggestion.left, suggestion.limit)}</p>
              <button
                type="button"
                onClick={() => {
                  change((current) => ({ ...current, timeLimit: suggestion.seconds }));
                  setSuggestion(null);
                }}
              >
                {words.changeTime(suggestion.seconds)}
              </button>
              <button type="button" className="quiet" onClick={() => setSuggestion(null)}>
                {words.keepTime(suggestion.limit)}
              </button>
            </div>
          )}
          <div className="floor-place">
            <MakerStage
              container={floor}
              draft={draft}
              selected={selected}
              mistaken={mistaken}
              view={view}
              isPlacing={choice !== null}
              marker={marker}
              onSize={setSize}
              onView={look}
              onTap={(spot) => {
                if (choice) place(spot);
                else if (selected) select(undefined);
              }}
              onSelect={(ref) => {
                if (!selected || !isSameItem(ref, selected)) choose(ref);
              }}
              onDrag={(ref, to, step) => change((current) => moveTo(current, ref, to), step)}
              onDragEnd={settle}
              onKey={press}
            />
            <div className="zoom">
              <button type="button" className="round quiet" aria-label={words.zoomIn} onClick={() => look(zoom(view, 1 / 1.25))}>
                <Icon name="zoomIn" />
              </button>
              <button type="button" className="round quiet" aria-label={words.zoomOut} onClick={() => look(zoom(view, 1.25))}>
                <Icon name="zoomOut" />
              </button>
              <button type="button" className="round quiet" aria-label={words.showAll} onClick={() => setLooking(null)}>
                <Icon name="showAll" />
              </button>
            </div>
          </div>
        </div>
        <div className="side">
          {selected && <SelectionBar draft={draft} selected={selected} change={change} onCopy={copy} onDelete={remove} onDeselect={deselect} />}
          <div className="fullness">
            <meter aria-label={words.fullness} min={0} max={MOST_THINGS} value={things} high={MOST_THINGS * 0.9} />
            <span>{full ? words.full(MOST_THINGS) : words.count(things, MOST_THINGS)}</span>
          </div>
          <nav className="tabs" aria-label={words.parts}>
            {TABS.map((each) => (
              <button key={each} type="button" className="quiet" aria-current={each === tab || undefined} onClick={() => setTab(each)}>
                {words.tabs[each]}
                {each === 'check' && count > 0 && <span className="count">{words.toFix(count)}</span>}
              </button>
            ))}
          </nav>
          <div ref={panel} className="panel" tabIndex={-1}>
            {tab === 'add' && (
              <Tray
                world={draft.world}
                choice={choice}
                isFull={full}
                onChoose={(next) => {
                  setChoice(next);
                  if (next) say(words.chosen(nameChoice(next)));
                }}
                onPlace={() => place(selected ? marker : { x: view.x, z: view.z })}
              />
            )}
            {tab === 'level' && <LevelPanel maker={maker} worlds={worlds} />}
            {tab === 'list' && <ItemList draft={draft} selected={selected} onSelect={choose} />}
            {tab === 'check' && <Problems draft={draft} problems={problems} onShow={show} />}
          </div>
        </div>
      </main>
      <p className="visually-hidden" role="status">
        {message}
      </p>
      <p className="visually-hidden" role="status">
        {status}
      </p>
    </div>
  );
}
