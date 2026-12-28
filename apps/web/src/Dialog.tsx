import { type ReactNode, useId, useLayoutEffect, useRef } from 'react';

interface DialogProps {
  readonly title: string;
  readonly onDismiss?: () => void;
  readonly wide?: boolean;
  /** For something long to read: its text scrolls below the title, which has a button with this name to close it. */
  readonly closeLabel?: string;
  readonly children: ReactNode;
}

/** A dialog over the whole page. The browser keeps the focus inside, starts it on the first button and then puts it back where it was. */
export function Dialog({ title, onDismiss, wide = false, closeLabel, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element?.open) element?.showModal();
    // Before it leaves the page, or the browser would forget where the focus was.
    return () => element?.close();
  }, []);
  const name = <h2 id={heading}>{title}</h2>;
  return (
    <dialog
      ref={dialog}
      className={closeLabel ? 'reading' : wide ? 'wide' : undefined}
      aria-labelledby={heading}
      onCancel={onDismiss}
      // The browser can close it without asking, so one that can't be dismissed opens again.
      onClose={() => {
        if (!dialog.current || dialog.current.open) return;
        if (onDismiss) onDismiss();
        else dialog.current.showModal();
      }}
    >
      {closeLabel ? (
        <>
          <div className="top">
            {name}
            <button type="button" className="round quiet" aria-label={closeLabel} onClick={onDismiss}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          {/* It takes the focus so that the arrow keys can scroll it. */}
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
          <div className="body" role="region" aria-labelledby={heading} tabIndex={0}>
            {children}
          </div>
        </>
      ) : (
        <>
          {name}
          {children}
        </>
      )}
    </dialog>
  );
}
