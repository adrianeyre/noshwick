import { SYMBOL_PATHS } from './play/icons.ts';

/** Three Stars, of which some are earned. Whatever they belong to says how many in words. */
export function Stars({ stars }: { stars: number }) {
  return [1, 2, 3].map((star) => (
    <svg key={star} viewBox="0 0 24 24" className={star <= stars ? 'earned' : undefined} aria-hidden="true">
      <path d={SYMBOL_PATHS.star} />
    </svg>
  ));
}
