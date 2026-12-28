import { DETAILS, type Detail } from '@noshwick/models';
import { useCallback, useState } from 'react';
import { Choice } from '../models/Choice.tsx';
import '../models/models.css';
import { text } from '../text.ts';
import { type AvatarLook, BEARDS, coloursFor, EARS, EYE_COLOUR_NAMES, FACES, GLASSES, HAIR, HAIR_COLOUR_NAMES, HEARING, HELD, OUTFIT_NAMES, OUTFITS, type OutfitName, readAddressLook, SHAPES, SKIN_NAMES, WEAR_COLOUR_NAMES } from './appearance.ts';
import { AvatarScene, type AvatarView } from './AvatarScene.tsx';
import { MOTIONS } from './motions.ts';

const words = text.avatar;

/** Reads the view from the address, so that a view can be linked to and photographed. */
function readView(parameters: URLSearchParams): AvatarView {
  const number = (name: string, otherwise: number) => {
    const value = parameters.get(name);
    return value === null || !Number.isFinite(Number(value)) ? otherwise : Number(value);
  };
  return {
    motion: MOTIONS.find((motion) => motion === parameters.get('motion')) ?? 'idle',
    detail: DETAILS.find((detail) => detail === parameters.get('detail')) ?? 'high',
    turn: number('turn', 0),
    tilt: number('tilt', 10),
    zoom: number('zoom', 1),
    time: parameters.has('time') ? number('time', 0) : null,
    beside: parameters.get('beside')?.split(',').filter(Boolean) ?? [],
  };
}

/** Shows an Avatar in any Appearance, Outfit and motion, to review them. Open it with ?avatar. */
export function AvatarViewer() {
  const [look, setLook] = useState(() => readAddressLook(new URLSearchParams(window.location.search)));
  const [view, setView] = useState(() => readView(new URLSearchParams(window.location.search)));
  const [loaded, setLoaded] = useState<{ look: AvatarLook; detail: Detail; triangles: number }>();
  const [failed, setFailed] = useState(false);
  const wear = (changes: Partial<AvatarLook>) => setLook((current) => ({ ...current, ...changes }));
  const change = (changes: Partial<AvatarView>) => setView((current) => ({ ...current, ...changes }));

  const { detail } = view;
  const onLoad = useCallback((triangles: number) => setLoaded({ look, detail, triangles }), [look, detail]);
  const onError = useCallback((error: unknown) => {
    console.error(error);
    setFailed(true);
  }, []);
  const ready = loaded?.look === look && loaded.detail === detail;
  const outfit: OutfitName | 'none' = look.outfit ?? 'none';
  const colours = look.outfit ? coloursFor(look.outfit) : [];

  return (
    <main className="models">
      <div className="models-scene">
        <AvatarScene look={look} view={view} onLoad={onLoad} onError={onError} />
      </div>
      <form className="models-panel">
        <h1>{words.title}</h1>
        <Choice label={words.motion} value={view.motion} options={MOTIONS} onChange={(motion) => change({ motion, time: null })} />
        <Choice
          label={words.outfit}
          value={outfit}
          options={['none', ...OUTFIT_NAMES]}
          onChange={(name) => wear(name === 'none' ? { outfit: null, colours: '' } : { outfit: name, colours: OUTFITS[name][0].name })}
        />
        {colours.length > 0 && (
          <Choice
            label={words.colours}
            value={look.colours}
            options={colours.map(({ name }) => name)}
            onChange={(name) => wear({ colours: name })}
          />
        )}
        <label>
          {words.headwear}
          <input type="checkbox" checked={look.headwear} onChange={({ target }) => wear({ headwear: target.checked })} />
        </label>
        <Choice label={words.shape} value={look.shape} options={SHAPES} onChange={(shape) => wear({ shape })} />
        <Choice label={words.face} value={look.face} options={FACES} onChange={(face) => wear({ face })} />
        <Choice label={words.skin} value={look.skin} options={SKIN_NAMES} onChange={(skin) => wear({ skin })} />
        <Choice label={words.hair} value={look.hair} options={HAIR} onChange={(hair) => wear({ hair })} />
        <Choice label={words.hairColour} value={look.hairColour} options={HAIR_COLOUR_NAMES} onChange={(hairColour) => wear({ hairColour })} />
        <Choice label={words.eyes} value={look.eyes} options={EYE_COLOUR_NAMES} onChange={(eyes) => wear({ eyes })} />
        <Choice label={words.beard} value={look.beard} options={BEARDS} onChange={(beard) => wear({ beard })} />
        <Choice label={words.glasses} value={look.glasses} options={GLASSES} onChange={(glasses) => wear({ glasses })} />
        <Choice label={words.glassesColour} value={look.glassesColour} options={WEAR_COLOUR_NAMES} onChange={(glassesColour) => wear({ glassesColour })} />
        <Choice label={words.hearing} value={look.hearing} options={HEARING} onChange={(hearing) => wear({ hearing })} />
        <Choice label={words.ears} value={look.ears} options={EARS} onChange={(ears) => wear({ ears })} />
        <Choice label={words.hearingColour} value={look.hearingColour} options={WEAR_COLOUR_NAMES} onChange={(hearingColour) => wear({ hearingColour })} />
        <Choice label={words.held} value={look.held} options={HELD} onChange={(held) => wear({ held })} />
        <Choice label={text.models.detail} value={detail} options={DETAILS} name={(each) => text.models.details[each]} onChange={(next) => change({ detail: next })} />
        <label>
          {text.models.turn}
          <input type="range" min={0} max={360} value={view.turn} onChange={({ target }) => change({ turn: target.valueAsNumber })} />
        </label>
        <label>
          {text.models.tilt}
          <input type="range" min={0} max={89} value={view.tilt} onChange={({ target }) => change({ tilt: target.valueAsNumber })} />
        </label>
        <label>
          {words.zoom}
          <input type="range" min={1} max={5} step={0.1} value={view.zoom} onChange={({ target }) => change({ zoom: target.valueAsNumber })} />
        </label>
        <p role="status" data-ready={ready}>
          {failed ? text.failed : ready ? text.models.triangles(loaded.triangles) : text.loading}
        </p>
        <a href="/">{text.models.back}</a>
      </form>
    </main>
  );
}
