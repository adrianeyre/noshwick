import { useEffect, useRef, useState } from 'react';
import { Dialog } from '../Dialog.tsx';
import { text } from '../text.ts';
import { COMMIT } from './build.ts';
import { Changelog } from './Changelog.tsx';
import { REPOSITORY } from './links.ts';
import { PolicyText } from './PolicyText.tsx';

const words = text.footer;
const POLICIES = ['privacy', 'terms', 'cookies', 'accessibility'] as const;
type Topic = (typeof POLICIES)[number] | 'changelog';

/** The largest share of the window's height that the footer may cover all the time. */
const MOST = 0.25;

/**
 * Tells the page how much the footer covers, so that whatever takes the focus or appears stops above it. With large text on a
 * small screen it would cover too much, and is at the end of the page instead (WCAG 1.4.10 and 2.4.11).
 */
function useRoom() {
  const footer = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = footer.current!;
    const root = document.documentElement;
    const measure = () => {
      const { offsetHeight } = element;
      const isPinned = offsetHeight <= window.innerHeight * MOST;
      element.dataset['pinned'] = String(isPinned);
      root.style.setProperty('--footer', isPinned ? `${offsetHeight}px` : '0px');
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    // Safari takes no notice of the page's scroll-padding when something behind the footer takes the focus.
    const uncover = ({ target }: FocusEvent) => {
      if (element.dataset['pinned'] !== 'true' || !(target instanceof Element) || target.closest('.site-footer, dialog')) return;
      const { top, bottom } = (target.closest('label') ?? target).getBoundingClientRect();
      const { top: edge } = element.getBoundingClientRect();
      if (bottom > edge && bottom - top < edge) window.scrollBy(0, bottom - edge + 16);
    };
    document.addEventListener('focusin', uncover);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      document.removeEventListener('focusin', uncover);
      root.style.removeProperty('--footer');
    };
  }, []);
  return footer;
}

/** Always at the bottom of the window, on every screen besides a Level. Everything but the first link opens a dialog. */
export function Footer() {
  const [open, setOpen] = useState<Topic | null>(null);
  const footer = useRoom();
  const title = open === null ? '' : open === 'changelog' ? words.changelog : text.policies[open].title;
  return (
    <footer className="site-footer" ref={footer}>
      <nav aria-label={words.label}>
        <ul>
          <li>
            <a href={REPOSITORY} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.41-5.26 5.69.42.36.8 1.08.8 2.18v3.23c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
              </svg>
              {words.design}
              <span className="visually-hidden">{words.aboutDesign}</span>
            </a>
          </li>
          <li>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen('changelog')}>
              <span>
                {text.version(NOSHWICK_VERSION)}
                {COMMIT && <span className="commit">{COMMIT}</span>}
              </span>
              <span className="visually-hidden">{words.aboutVersion}</span>
            </button>
          </li>
          {POLICIES.map((id) => (
            <li key={id}>
              <button type="button" aria-haspopup="dialog" onClick={() => setOpen(id)}>
                {text.policies[id].title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {open !== null && (
        <Dialog title={title} onDismiss={() => setOpen(null)} closeLabel={words.close(title)}>
          {open === 'changelog' ? <Changelog /> : <PolicyText id={open} policy={text.policies[open]} />}
        </Dialog>
      )}
    </footer>
  );
}
