export function Lock() {
  return (
    <svg className="lock" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10V7.5a5 5 0 0 1 10 0V10h1.5v11h-13V10zm2.6 0h4.8V7.5a2.4 2.4 0 0 0-4.8 0z" fillRule="evenodd" />
    </svg>
  );
}

/** Marks what is cleared. Whatever it belongs to says so in words. */
export function Done() {
  return (
    <svg className="done" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 13l5 5L20 6" />
    </svg>
  );
}
