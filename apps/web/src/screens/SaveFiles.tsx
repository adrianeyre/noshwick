import { useRef, useState } from 'react';
import { canWear, OUTFIT_NAMES } from '../avatar/appearance.ts';
import { COSMETICS } from '../cosmetics/catalogue.ts';
import { Dialog } from '../Dialog.tsx';
import { countFound } from '../progress/album.ts';
import { toLocalDate } from '../progress/days.ts';
import type { MyLevel } from '../my-levels/entry.ts';
import { download, openFile, writeFile } from '../progress/file.ts';
import { type Save, SaveError, type SaveProblem } from '../progress/save.ts';
import { getProgress } from '../progress/store.ts';
import { text } from '../text.ts';

const words = text.saves;

/** What knows Player Levels, which only somebody with a file needs here. */
const loadMyLevels = async () => ({ ...(await import('../my-levels/file.ts')), ...(await import('../my-levels/store.ts')) });

export async function exportSave(save: Save): Promise<void> {
  const { listForFile } = await loadMyLevels();
  download(words.fileName(toLocalDate(new Date())), writeFile(save, listForFile()));
}

/** A file that the player has chosen, with their own Levels in it and how many there are on the device. */
interface Wanted {
  readonly save: Save;
  readonly myLevels: readonly MyLevel[];
  readonly count: number;
}

/** What a player would recognise a save by. */
function summarise(save: Save, myLevels: number): readonly (readonly [string, number])[] {
  const results = Object.values(save.levels);
  return [
    [words.facts.levels, results.length],
    [words.facts.stars, results.reduce((sum, { stars }) => sum + stars, 0)],
    [words.facts.coins, save.coins],
    [words.facts.cosmetics, COSMETICS.filter(({ id }) => save.cosmetics.owned.includes(id)).length],
    [words.facts.outfits, OUTFIT_NAMES.filter((name) => canWear(name, save.avatar.bought)).length],
    [words.facts.album, countFound(save.album)],
    [words.facts.achievements, save.achievements.length],
    [words.facts.days, save.days.length],
    [words.facts.myLevels, myLevels],
  ];
}

/** Lets the player choose a file, and replaces their progress with it once they have seen what that changes. */
export function ImportButton({ current }: { /** Null when there is no progress that can be read. */ current: Save | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [wanted, setWanted] = useState<Wanted | null>(null);
  const [message, setMessage] = useState<SaveProblem | 'done' | null>(null);
  /** How many Levels of the file there was no room for. */
  const [left, setLeft] = useState(0);

  const read = async (file: File | undefined) => {
    if (!file) return;
    setMessage(null);
    try {
      const [{ save, myLevels }, { readFromFile, getMyLevels }] = await Promise.all([openFile(file), loadMyLevels()]);
      setWanted({ save, myLevels: readFromFile(myLevels), count: getMyLevels().getState().levels.length });
    } catch (error) {
      console.error(error);
      setMessage(error instanceof SaveError ? error.problem : 'damaged');
    }
  };
  const before = current && wanted && summarise(current, wanted.count);

  return (
    <>
      <button type="button" className="quiet" onClick={() => input.current?.click()}>
        {words.import}
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label={words.import}
        onChange={({ target }) => {
          void read(target.files?.[0]);
          // Choosing the same file again then counts as a change too.
          target.value = '';
        }}
      />
      <p role="status" className={message && message !== 'done' ? 'warning' : undefined}>
        {message === 'done' ? [words.imported, ...(left > 0 ? [words.noRoom(left)] : [])].join(' ') : message ? words.refused[message] : ''}
      </p>
      {wanted && (
        <Dialog title={words.confirmImport} onDismiss={() => setWanted(null)}>
          <p>{before ? words.replaces : words.setsAside}</p>
          {(wanted.myLevels.length > 0 || wanted.count > 0) && <p>{words.addsLevels}</p>}
          <table>
            <thead>
              <tr>
                <th scope="col">{words.fact}</th>
                {before && <th scope="col">{words.now}</th>}
                <th scope="col">{words.inFile}</th>
              </tr>
            </thead>
            <tbody>
              {summarise(wanted.save, wanted.myLevels.length).map(([name, value], index) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {before && <td>{before[index]![1]}</td>}
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="buttons">
            <button
              type="button"
              onClick={() => {
                void getProgress().replace(wanted.save);
                void loadMyLevels().then(({ getMyLevels }) => setLeft(getMyLevels().add(wanted.myLevels)));
                setWanted(null);
                setMessage('done');
              }}
            >
              {words.replace}
            </button>
            <button type="button" className="quiet" onClick={() => setWanted(null)}>
              {words.keep}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
