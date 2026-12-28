import type { TargetCount } from '@noshwick/simulation';
import { text } from '../text.ts';
import type { Game, Status } from './game.ts';
import { BOMB_PATH, FLAME_PATH, LOAD_PATH, POWER_UP_COLOURS, POWER_UP_PATHS, WEIGHT_PATH } from './icons.ts';
import { KindIcon } from './KindIcon.tsx';
import type { Look } from './looks.ts';

/**
 * Kinds of Target with their icons. A name is always there for screen readers, and shown when there is room.
 * With Sorting, `next` is the one whose turn it is, and they are listed in their order.
 * A list with a `label` is only its label where something else is described by it, so one below a heading gives the heading's id instead.
 */
export function Targets({
  targets,
  next,
  looks,
  label,
  labelledBy,
  named = false,
}: {
  targets: readonly TargetCount[];
  next: string | null;
  looks: readonly Look[];
  label?: string;
  labelledBy?: string;
  named?: boolean;
}) {
  const List = next === null ? 'ul' : 'ol';
  return (
    <List className={named ? 'targets named' : 'targets'} aria-label={label} aria-labelledby={labelledBy}>
      {targets.map(({ kind, remaining }) => {
        const look = looks.find((each) => each.kind === kind);
        const isNext = kind === next;
        return (
          <li key={kind} className={remaining === 0 ? 'done' : isNext ? 'next' : undefined} aria-current={isNext ? 'step' : undefined}>
            {isNext && <span className="turn">{text.play.next}</span>}
            {look && <KindIcon look={look} />}
            <span className={named || isNext ? undefined : 'visually-hidden'}>{text.object(kind)}</span>
            {remaining > 0 ? (
              <strong>{remaining}</strong>
            ) : (
              <svg className="tick" viewBox="0 0 24 24" role="img" aria-label={text.play.done}>
                <path d="M4 13l5 5L20 6" />
              </svg>
            )}
          </li>
        );
      })}
    </List>
  );
}

/** Something that affects the hole: its icon and name, how long it still lasts, and a bar that runs out. */
function Effect({ icon, colour, name, left, share }: { icon: string; colour: string; name: string; left: string; share?: number }) {
  return (
    <li>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={icon} fill={colour} fillRule="evenodd" />
      </svg>
      <span>{name}</span>
      <strong>{left}</strong>
      {share !== undefined && <span className="left" style={{ scale: `${share / 20} 1` }} />}
    </li>
  );
}

const DARK = '#41554b';

/** Everything that changes the hole or the timer at the moment. */
function Effects({ status: { effects, shrinkLeft, burnt, load } }: { status: Status }) {
  if (effects.length === 0 && shrinkLeft === 0 && !load) return null;
  const isOver = load !== null && load.limit !== null && load.count > load.limit;
  return (
    <ul className="effects" aria-label={text.play.effects}>
      {effects.map(({ type, left, share }) => (
        <Effect
          key={type}
          icon={POWER_UP_PATHS[type]}
          colour={POWER_UP_COLOURS[type]}
          name={text.play.powerUps[type]}
          left={left === null ? text.play.untilUsed : text.play.seconds(left)}
          share={share}
        />
      ))}
      {shrinkLeft > 0 && <Effect icon={burnt ? FLAME_PATH : BOMB_PATH} colour={DARK} name={text.play.shrink} left={text.play.seconds(shrinkLeft)} />}
      {load && (
        <Effect
          icon={WEIGHT_PATH}
          colour={DARK}
          name={isOver ? text.play.overloaded : load.limit === null ? text.play.heavy : text.play.load}
          left={load.limit === null ? text.play.seconds(load.left) : text.play.carried(load.count, load.limit)}
        />
      )}
    </ul>
  );
}

/** What the player needs to see while steering. It stays at the top of the screen, clear of the hole. */
export function Hud({ game, status, looks }: { game: Game; status: Status; looks: readonly Look[] }) {
  const isFrozen = status.effects.some(({ type }) => type === 'freeze');
  return (
    <div className="hud">
      <button type="button" className="round" aria-label={text.play.pause} onClick={() => game.pause()}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14M16 5v14" />
        </svg>
      </button>
      <div className="progress">
        <span>{text.play.tier(status.tier, status.tiers)}</span>
        <meter aria-label={text.play.meter} min={0} max={100} value={status.meter} />
      </div>
      {status.timeLeft === null ? (
        <span className="time relaxed">{text.play.relaxed}</span>
      ) : (
        <span className={isFrozen ? 'time frozen' : 'time'} role="timer" aria-label={text.play.timeLeft}>
          {status.timeLeft}
        </span>
      )}
      {/* With large text on a phone, these go to the bottom of the screen. */}
      <div className="lower">
        <Targets targets={status.targets} next={status.next} looks={looks} label={text.play.targets} />
        {status.endless && (
          <dl className="run">
            <div>
              <dt className="visually-hidden">{text.endless.title}</dt>
              <dd>{text.endless.wave(status.endless.wave)}</dd>
            </div>
            <div>
              <dt>{text.results.score}</dt>
              <dd>{text.results.number(status.score)}</dd>
            </div>
          </dl>
        )}
        {status.multiplier > 1 && (
          <div className="combo" data-testid="combo">
            <span>
              {text.play.combo} <strong>{text.play.multiplier(status.multiplier)}</strong>
            </span>
            <span className="left" style={{ scale: `${status.comboLeft / 20} 1` }} />
          </div>
        )}
        <Effects status={status} />
        {/* It is always there, because screen readers announce only what changes in it. */}
        <div className="notices" role="status">
          {status.endless && status.endless.added !== null && <p className="notice added">{text.endless.added(status.endless.wave, status.endless.added)}</p>}
          {status.last && <p className="notice added">{text.play.last}</p>}
          {status.penalty !== null && <p className="notice">{text.play.mistake(status.penalty)}</p>}
          {status.ringing && (
            <div className="bell" data-testid="bell">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0-6 6v5l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 20a2 2 0 0 0 4 0" />
              </svg>
              <span>
                <strong>{text.play.bell}</strong> {text.play.crowd}
              </span>
            </div>
          )}
          {status.turning && !status.ringing && !status.heating && !status.dropping && (
            <div className="bell tide" data-testid="tide">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 8h13M12 4l4 4-4 4M21 16H8M12 12l-4 4 4 4" />
              </svg>
              <span>
                <strong>{text.play.turning}</strong> {text.play.drift}
              </span>
            </div>
          )}
          {status.breaking && !status.ringing && !status.heating && !status.dropping && (
            <div className="bell tide" data-testid="wave">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 18c4 0 5-3 5-6 0-4 3-7 7-7 3 0 5 2 5 4s-2 3-3.5 2M11 18c3 0 5-2 6-4 1 2 3 4 5 4" />
              </svg>
              <span>
                <strong>{text.play.breaking}</strong> {text.play.washing}
              </span>
            </div>
          )}
          {status.heating && !status.ringing && (
            <div className="bell heating" data-testid="heating">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={FLAME_PATH} fillRule="evenodd" />
              </svg>
              <span>
                <strong>{text.play.heating}</strong> {text.play.keepOff}
              </span>
            </div>
          )}
          {status.dropping && !status.ringing && !status.heating && (
            <div className="bell dropping" data-testid="dropping">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={LOAD_PATH} />
              </svg>
              <span>
                <strong>{text.play.dropping}</strong> {text.play.landing}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
