import { DETAILS, type Detail } from '@noshwick/models';
import { useCallback, useState } from 'react';
import { text } from '../text.ts';
import { models } from './catalogue.ts';
import type { LoadedModel } from './load.ts';
import { fillingZoom, GAME_VIEW, ModelScene, type View } from './ModelScene.tsx';
import './models.css';

const words = text.models;

/** Reads the view from the address, so that a view can be linked to and photographed. */
function readView(): View {
  const parameters = new URLSearchParams(window.location.search);
  const number = (name: string, otherwise: number) => {
    const value = parameters.get(name);
    return value === null || !Number.isFinite(Number(value)) ? otherwise : Number(value);
  };
  const kind = parameters.get('models') ?? '';
  return {
    kind: models.has(kind) ? kind : undefined,
    detail: DETAILS.find((detail) => detail === parameters.get('detail')) ?? 'high',
    turn: number('turn', 0),
    tilt: number('tilt', GAME_VIEW.tilt),
    zoom: number('zoom', GAME_VIEW.zoom),
    showShape: parameters.has('shape'),
  };
}

const capitalise = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** Shows the finished models as the game draws them, to review them. Open it with ?models. */
export function ModelViewer() {
  const [view, setView] = useState(readView);
  const [triangles, setTriangles] = useState<ReadonlyMap<string, number>>(new Map());
  const [failed, setFailed] = useState(false);
  const change = (changes: Partial<View>) => setView((current) => ({ ...current, ...changes }));

  const onLoad = useCallback((kind: string, detail: Detail, { geometry }: LoadedModel) => {
    setTriangles((current) => new Map(current).set(`${kind} ${detail}`, (geometry.index?.count ?? 0) / 3));
  }, []);
  const onError = useCallback((error: unknown) => {
    console.error(error);
    setFailed(true);
  }, []);

  const kinds = view.kind === undefined ? [...models.keys()] : [view.kind];
  const ready = kinds.every((kind) => triangles.has(`${kind} ${view.detail}`));
  const total = kinds.reduce((sum, kind) => sum + (triangles.get(`${kind} ${view.detail}`) ?? 0), 0);
  const record = view.kind === undefined ? undefined : models.get(view.kind)?.record;

  return (
    <main className="models">
      <div className="models-scene">
        <ModelScene view={view} visible={ready || failed} onLoad={onLoad} onError={onError} />
      </div>
      <form className="models-panel">
        <h1>{words.title}</h1>
        <label>
          {words.model}
          <select value={view.kind ?? ''} onChange={({ target }) => change({ kind: target.value || undefined })}>
            <option value="">{words.all}</option>
            {[...models.keys()].map((kind) => (
              <option key={kind} value={kind} data-zoom={fillingZoom(kind)}>
                {capitalise(kind)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {words.detail}
          <select value={view.detail} onChange={({ target }) => change({ detail: target.value as Detail })}>
            {DETAILS.map((detail) => (
              <option key={detail} value={detail}>
                {words.details[detail]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {words.turn}
          <input type="range" min={0} max={360} value={view.turn} onChange={({ target }) => change({ turn: target.valueAsNumber })} />
        </label>
        <label>
          {words.tilt}
          <input type="range" min={0} max={90} value={view.tilt} onChange={({ target }) => change({ tilt: target.valueAsNumber })} />
        </label>
        <label>
          {words.zoom}
          <input type="range" min={1} max={8} step={0.1} value={view.zoom} onChange={({ target }) => change({ zoom: target.valueAsNumber })} />
        </label>
        <label>
          {words.shape}
          <input type="checkbox" checked={view.showShape} onChange={({ target }) => change({ showShape: target.checked })} />
        </label>
        <p role="status" data-ready={ready}>
          {failed ? text.failed : ready ? words.triangles(total) : text.loading}
        </p>
        {record && <p>{words.credit(record.author, words.licences[record.licence])}</p>}
        <a href="/">{words.back}</a>
      </form>
    </main>
  );
}
