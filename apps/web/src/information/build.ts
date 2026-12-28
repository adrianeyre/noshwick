import { formatVersion } from '../version.ts';

/** The version and the commit of this build. */
export const VERSION = formatVersion(NOSHWICK_VERSION, NOSHWICK_COMMIT);
/** Only the commit, with a space before it. A phone's footer has no room for it, so it is at the top of the changelog too. */
export const COMMIT = VERSION.slice(NOSHWICK_VERSION.length);
