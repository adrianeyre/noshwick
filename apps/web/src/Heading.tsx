import { type ReactNode, useEffect, useRef } from 'react';
import { text } from './text.ts';

/** The last heading that opened, or the whole page if what opened first is announced in another way. */
let last: HTMLElement | null = null;

/** Names the page in the browser's tab and history, which is also the first thing that a screen reader says. */
export function useTitle(title: string): void {
  useEffect(() => {
    document.title = title === text.title ? text.homeTitle : text.pageTitle(title);
    last ??= document.body;
  }, [title]);
}

/**
 * The main heading of whatever fills the page. It takes the focus when it replaces something else, because a screen
 * reader would otherwise say nothing and lose its place. The browser itself announces what the page opens with.
 */
export function Heading({
  title,
  about,
  hidden = false,
  children = title,
}: {
  title: string;
  /** The id of what is read with it. */
  about?: string | undefined;
  hidden?: boolean;
  /** Shown instead of the title, such as a picture that says the same. */
  children?: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Before the title, which counts as something that has opened.
  useEffect(() => {
    const isLater = last !== null && last !== heading.current;
    last = heading.current;
    if (isLater) last?.focus();
  }, []);
  useTitle(title);
  return (
    <h1 ref={heading} tabIndex={-1} className={hidden ? 'visually-hidden' : undefined} aria-describedby={about}>
      {children}
    </h1>
  );
}
