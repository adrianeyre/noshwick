import { LevelError, type LevelDraft } from '@noshwick/simulation';
import { LEVEL_SCHEMA } from '../drafts/schema.ts';
import { findMisfit } from './forms.ts';

/**
 * Reads a Level file to edit. It may have mistakes, which the editor then shows, but everything in it must be
 * something that the editor can show. Throws a LevelError otherwise.
 */
export function openDraft(contents: string): LevelDraft {
  let json: unknown;
  try {
    json = JSON.parse(contents);
  } catch (error) {
    throw new LevelError([{ path: [], message: `is not valid JSON (${(error as Error).message})` }]);
  }
  const misfit = findMisfit(LEVEL_SCHEMA, json);
  if (misfit) throw new LevelError([misfit]);
  return json as LevelDraft;
}
