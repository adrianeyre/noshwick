import { unlocked } from '../unlocked.ts';
import { type AvatarLook, DEFAULT_LOOK, readAddressLook } from './appearance.ts';

/** How the player's Avatar looks: as they saved it, apart from what the page's address asks for. */
export function withAddress(saved: AvatarLook): AvatarLook {
  return readAddressLook(new URLSearchParams(globalThis.location?.search), saved);
}

export function readPlayersLook(): AvatarLook {
  return withAddress(unlocked.read()?.avatar.look ?? DEFAULT_LOOK);
}
