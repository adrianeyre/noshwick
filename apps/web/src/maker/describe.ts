import { FLOOR_SIZES, FLOORS } from '@noshwick/levels/player';
import type { LevelDraft } from '@noshwick/simulation';
import { type Item, type ItemRef, readItem, readList } from '../drafts/draft.ts';
import type { Snapshot } from '../drafts/history.ts';
import { text } from '../text.ts';
import type { Choice, Spot } from './arrange.ts';

const words = text.maker;

export function nameChoice(choice: Choice): string {
  if (choice.type === 'object') return text.object(choice.kind);
  return choice.type === 'power-up' ? text.play.powerUps[choice.powerUp] : words.things[choice.type];
}

/** What an item is, as a choice from the tray. */
export function choiceOf({ list }: Pick<ItemRef, 'list'>, item: Item): Choice {
  if (list === 'placements') return { type: 'object', kind: String(item['kind']) };
  if (list === 'powerUps') return { type: 'power-up', powerUp: item['type'] as (LevelDraft['powerUps'] & object)[number]['type'] };
  return { type: item['type'] === 'bomb' ? 'bomb' : 'wall' };
}

export const nameItem = (ref: Pick<ItemRef, 'list'>, item: Item): string => nameChoice(choiceOf(ref, item));

/** Where a spot is, as it is seen from above. */
export function describeSpot({ x, z }: Spot): string {
  const across = x === 0 ? [] : [x < 0 ? words.left(-x) : words.right(x)];
  const along = z === 0 ? [] : [z < 0 ? words.up(-z) : words.down(z)];
  return across.length + along.length === 0 ? words.middle : [...across, ...along].join(', ');
}

/** Says what has changed between two states of a Level, for those who can't see it. */
export function describeChange(before: Snapshot, after: Snapshot): string {
  for (const list of ['placements', 'obstacles', 'powerUps'] as const) {
    const [old, now] = [readList(before.draft, list), readList(after.draft, list)] as readonly (readonly Item[])[] as [readonly Item[], readonly Item[]];
    if (old === now) continue;
    // One that was deleted leaves a gap where the next one differs.
    const index = Array.from({ length: Math.max(old.length, now.length) }, (_, place) => place).find((place) => JSON.stringify(old[place]) !== JSON.stringify(now[place]));
    if (index === undefined) continue;
    const [was, is] = [old[index], now[index]];
    if (now.length > old.length && is) return words.added(nameItem({ list }, is), describeSpot(is));
    if (now.length < old.length && was) return words.deleted(nameItem({ list }, was));
    if (!was || !is) continue;
    const name = nameItem({ list }, is);
    if (was['length'] !== is['length']) return words.resized(name, Number(is['length']));
    if (was.turn !== is.turn) return words.turned(name);
    return words.moved(name, describeSpot(is));
  }
  if (before.draft.world !== after.draft.world) return words.worldIs(after.draft.world);
  const { width } = after.draft.layout;
  if (before.draft.layout.width !== width) return words.sizeIs(words.sizes[FLOOR_SIZES.find((size) => FLOORS[size] === width) ?? 'medium']);
  if (before.draft.timeLimit !== after.draft.timeLimit) return words.timeIs(after.draft.timeLimit);
  const added = after.draft.targets.find((kind) => !before.draft.targets.includes(kind));
  if (added !== undefined) return words.targetAdded(text.object(added));
  const gone = before.draft.targets.find((kind) => !after.draft.targets.includes(kind));
  if (gone !== undefined) return words.targetGone(text.object(gone));
  return before.name === after.name ? '' : words.titled;
}

/** Everything that stands in a Level, in the order of the list. */
export function describeItem(draft: LevelDraft, ref: ItemRef): string {
  const item = readItem(draft, ref);
  return item ? words.item(nameItem(ref, item), describeSpot(item)) : '';
}
