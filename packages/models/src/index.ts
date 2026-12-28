// Only what the web app may use. The checks need Node and are imported by their own scripts.
export { DETAILS, type Detail, detailsFor, lowerDetail, sceneryDetail } from './details.ts';
export { isDrawn, isGlass, type Wearing } from './avatar.ts';
export type { Place, Rig, RigBone, Spring } from './avatar.ts';
export type { Idle, ModelRecord, PartKind } from './record.ts';
