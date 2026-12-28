import { useEffect, useReducer, useState } from 'react';
import { ObjectView } from '../album/ObjectView.tsx';
import { getPicture, takePictures } from '../album/pictures.ts';
import { ALBUM, ALBUM_KINDS, countFound } from '../progress/album.ts';
import { readLastLevel } from '../worlds/next.ts';
import { text } from '../text.ts';
import { AlbumStage } from '../stage/Tiles.tsx';
import { Head, Screen } from './Screen.tsx';
import { useBelongings } from './useProgress.ts';

const words = text.album;

/** Every kind of object that there is to find, one World at a time, because their models have to be downloaded. */
export function AlbumScreen() {
  const { album } = useBelongings();
  const [open, setOpen] = useState(() => ALBUM.find(({ id }) => readLastLevel()?.startsWith(`${id}/`)) ?? ALBUM[0]!);
  const [viewed, setViewed] = useState<string | null>(null);
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const found = new Set(album);

  useEffect(() => {
    const wanted = new AbortController();
    // Those that the player knows come first.
    const known = new Set(album);
    const kinds = open.kinds.toSorted((a, b) => Number(known.has(b)) - Number(known.has(a)));
    takePictures(kinds, wanted.signal, () => !wanted.signal.aborted && refresh()).catch(console.error);
    return () => wanted.abort();
  }, [open, album]);

  return (
    <Screen id="album">
      <Head picture={<AlbumStage />}>
        <p>{words.summary(countFound(album), ALBUM_KINDS.size)}</p>
      </Head>
      <label className="setting">
        {words.world}
        <select value={open.id} onChange={({ target }) => setOpen(ALBUM.find(({ id }) => id === target.value)!)}>
          {ALBUM.map(({ id, kinds }) => (
            <option key={id} value={id}>
              {words.page(text.levels.group(id), countFound(album, kinds), kinds.length)}
            </option>
          ))}
        </select>
      </label>
      <section aria-labelledby="album-world">
        <h2 id="album-world">{text.levels.group(open.id)}</h2>
        <ul className="tiles">
          {open.kinds.map((kind) => {
            const picture = getPicture(kind);
            // A silhouette says nothing about what it is to anyone who can't see it either.
            const image = picture ? <img src={picture} alt="" /> : <span className="blank" />;
            return (
              <li key={kind}>
                {found.has(kind) ? (
                  <button type="button" className="tile" onClick={() => setViewed(kind)}>
                    {image}
                    <span>{text.object(kind)}</span>
                  </button>
                ) : (
                  <div className="tile unfound">
                    {image}
                    <span>{words.unfound}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      {viewed !== null && <ObjectView kind={viewed} onClose={() => setViewed(null)} />}
    </Screen>
  );
}
