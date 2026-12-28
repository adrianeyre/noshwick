import { type ReactNode, useRef } from 'react';
import { Heading } from '../Heading.tsx';
import { Logo } from '../identity/Logo.tsx';
import { Footer } from '../information/Footer.tsx';
import { text } from '../text.ts';
import type { ScreenId } from './address.ts';
import { useProgress, useSave } from './useProgress.ts';

const words = text.screens;

/** The tabs, each with the lines of its icon. */
const TABS: readonly (readonly [id: ScreenId, icon: string])[] = [
  ['', 'M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20'],
  ['avatar', 'M12 12a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5zM4 20.5c.6-4 3.7-6 8-6s7.4 2 8 6'],
  ['album', 'M12 6.5C9.5 4.8 6.5 4.3 3 4.5v13.5c3.5-.2 6.5.3 9 2 2.5-1.7 5.5-2.2 9-2V4.5c-3.5-.2-6.5.3-9 2zM12 6.5V20'],
  ['shop', 'M5 8h14l1 12.5H4zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5'],
  ['achievements', 'M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0zM7.5 5.5H4c0 3.5 1.5 5 4 5M16.5 5.5H20c0 3.5-1.5 5-4 5M12 14v3.5M8 20.5h8M9.5 17.5h5v3h-5z'],
];
const GEAR =
  'M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L1.4 14v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8zM12 8.4a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z';

/** Coins, with a picture of one. */
export function Coins({ children }: { children: string }) {
  return (
    <span className="coins">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <circle className="inner" cx="12" cy="12" r="6" />
      </svg>
      {children}
    </span>
  );
}

/** Leads back from a page that only the settings lead to. */
export function Back() {
  return (
    <p>
      <a className="quiet button" href="#settings">
        {words.backToSettings}
      </a>
    </p>
  );
}

/** What a screen is for, in words and in a picture. */
export function Head({ picture, children }: { picture: ReactNode; children: ReactNode }) {
  return (
    <div className="head">
      <div>{children}</div>
      {picture}
    </div>
  );
}

/** What every screen besides a Level has around it. */
export function Screen({ id, children }: { id: ScreenId; children: ReactNode }) {
  const state = useProgress();
  const { coins } = useSave();
  const main = useRef<HTMLElement>(null);
  return (
    <div className="page">
      <header className="top-bar">
        {/* Not an ordinary link, because what follows # in the address is the open screen. */}
        <a
          className="skip-link button"
          href="#main"
          onClick={(event) => {
            event.preventDefault();
            main.current?.focus();
          }}
        >
          {text.skip}
        </a>
        <div>
          {id === '' ? (
            <Heading title={text.title}>
              <Logo />
            </Heading>
          ) : (
            <p className="name">
              <Logo />
            </p>
          )}
          <nav aria-label={words.navigation}>
            {TABS.map(([tab, icon]) => (
              <a key={tab} href={`#${tab}`} aria-current={tab === id ? 'page' : undefined}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={icon} />
                </svg>
                {words.names[tab || 'map']}
              </a>
            ))}
          </nav>
          <Coins>{words.coins(coins)}</Coins>
          <a className="round quiet button" href="#settings" aria-label={words.names.settings} aria-current={id === 'settings' ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="solid" d={GEAR} fillRule="evenodd" />
            </svg>
          </a>
        </div>
      </header>
      <div className="screen">
        {state.phase === 'ready' && !state.isKept && (
          <p className="warning" role="alert">
            {text.saves.notKept}
          </p>
        )}
        <main ref={main} tabIndex={-1} data-screen={id || 'map'}>
          {id !== '' && <Heading title={words.names[id]} />}
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}
