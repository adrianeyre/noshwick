import { type PointerEvent, useRef, useState } from 'react';
import {
  type AvatarLook, BEARDS, canWear, coloursFor, EARS, EYE_COLOUR_NAMES, EYE_COLOURS, FACES, GLASSES, HAIR, HAIR_COLOUR_NAMES, HAIR_COLOURS, HEARING, HELD, OUTFIT_NAMES, OUTFIT_PRICE,
  OUTFITS, SHAPES, SKIN_NAMES, SKINS, WEAR_COLOUR_NAMES, WEAR_COLOURS,
} from '../avatar/appearance.ts';
import { pictureOf, pictureOfHeadwear } from '../avatar/items.ts';
import { AvatarSpot } from '../avatar/AvatarSpot.tsx';
import type { Framing } from '../avatar/AvatarStage.tsx';
import { Dialog } from '../Dialog.tsx';
import { buyOutfit, coinsShort, dress } from '../progress/changes.ts';
import { getProgress } from '../progress/store.ts';
import { useStillness } from '../stillness.ts';
import { text } from '../text.ts';
import { unlocked } from '../unlocked.ts';
import { Coins, Screen } from './Screen.tsx';
import { useBelongings, useSave } from './useProgress.ts';

const words = text.wardrobe;
/** Degrees that the Avatar turns for each pixel dragged. */
const TURN = 0.6;
/** It stands a little to one side, which shows more of its shape. */
const START = 20;

/** Changes that haven't been saved, so that looking at another screen doesn't lose them. They go when the page closes. */
let unsaved: AvatarLook | null = null;

const isSame = (a: AvatarLook, b: AvatarLook) => (Object.keys(a) as (keyof AvatarLook)[]).every((field) => a[field] === b[field]);
const nameOf = (option: string) => words.options[option as keyof typeof words.options] ?? text.object(option);

interface ChoicesProps<Option extends string> {
  readonly label: string;
  readonly value: Option;
  readonly options: readonly Option[];
  readonly name?: (option: Option) => string;
  /** The colours that an option stands for. Its name is always there as well. */
  readonly colours?: (option: Option) => readonly string[];
  /** The part of the look that this changes, if its options have pictures. */
  readonly pictured?: keyof AvatarLook;
  /** Coins that an option costs, or null if the player can have it already. */
  readonly price?: (option: Option) => number | null;
  /** Whether a heading already asks the question for anyone who can see it. */
  readonly isTitled?: boolean;
  readonly onChange: (option: Option) => void;
}

function Price({ coins }: { coins: number | null }) {
  return coins === null ? null : <Coins>{text.shop.price(coins)}</Coins>;
}

/** One question with a few answers, which are radio buttons to the browser and so to every keyboard and screen reader. */
function Choices<Option extends string>({ label, value, options, name = nameOf, colours, pictured, price, isTitled = false, onChange }: ChoicesProps<Option>) {
  return (
    <fieldset className="choices">
      <legend className={isTitled ? 'visually-hidden' : undefined}>{label}</legend>
      {options.map((option) => (
        <label key={option} className={pictured ? 'choice pictured' : 'choice'} data-field={pictured}>
          <input type="radio" name={label} value={option} checked={option === value} onChange={() => onChange(option)} />
          {pictured && <img src={pictureOf(pictured, option)} alt="" loading="lazy" decoding="async" />}
          {colours && (
            <span className="dots" aria-hidden="true">
              {colours(option).map((colour) => (
                <span key={colour} style={{ background: colour }} />
              ))}
            </span>
          )}
          <span>{name(option)}</span>
          <Price coins={price?.(option) ?? null} />
        </label>
      ))}
    </fieldset>
  );
}

/** Where the player changes their Avatar. Nothing is kept until they save it. */
export function AvatarScreen() {
  const save = useSave();
  const { avatar } = useBelongings();
  const saved = avatar.look;
  const [look, setLook] = useState(unsaved ?? saved);
  const [framing, setFraming] = useState<Framing>('whole');
  /** While the player chooses hair, a hat would only be in the way. */
  const [bareHeaded, setBareHeaded] = useState(false);
  const [turn, setTurn] = useState(START);
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState('');
  const from = useRef<number | null>(null);
  const still = useStillness();
  const [drawn, setDrawn] = useState<boolean | null>(null);

  const show = (next: AvatarLook) => {
    setLook(next);
    unsaved = isSame(next, saved) ? null : next;
  };
  const wear = (changes: Partial<AvatarLook>, view: Framing, bare = false) => {
    show({ ...look, ...changes });
    setFraming(view);
    setBareHeaded(bare);
    setMessage('');
  };
  const keep = () => {
    if (!isChanged) return;
    unlocked.dress(look);
    unsaved = null;
    setBareHeaded(false);
    setMessage(words.saved);
  };
  const drag = (event: PointerEvent) => {
    if (from.current === null) return;
    const moved = event.clientX - from.current;
    from.current = event.clientX;
    setTurn((current) => (current + moved * TURN + 360) % 360);
  };
  const letGo = () => {
    from.current = null;
  };

  const { outfit } = look;
  const isChanged = !isSame(look, saved);
  const isOwned = canWear(outfit, avatar.bought);
  const short = coinsShort(save, { price: OUTFIT_PRICE });
  const outfitName = outfit === null ? '' : nameOf(outfit);
  const hidesHat = bareHeaded && look.headwear && outfit !== null;

  return (
    <Screen id="avatar">
      <div className="wardrobe">
        <section className="preview" aria-label={words.preview}>
          <div
            className="picture-3d turnable"
            onPointerDown={(event) => {
              from.current = event.clientX;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={drag}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          >
            <AvatarSpot label={words.preview} look={hidesHat ? { ...look, headwear: false } : look} framing={framing} turn={turn} still={still} onDrawn={setDrawn} />
          </div>
          {drawn === false && <p>{words.missing}</p>}
          <div className="view">
            <label className="setting">
              {words.turn}
              <input type="range" min={0} max={360} value={Math.round(turn)} onChange={({ target }) => setTurn(target.valueAsNumber)} />
            </label>
            <button type="button" className="quiet" onClick={() => setFraming(framing === 'face' ? 'whole' : 'face')}>
              {framing === 'face' ? words.showAll : words.showFace}
            </button>
          </div>
          {/* The two buttons that stop working once they are pressed are not disabled for the browser, which would take the focus away from them. */}
          <div className="offer">
            {isOwned ? (
              <button type="button" aria-disabled={!isChanged} onClick={keep}>
                {words.save}
              </button>
            ) : (
              <button type="button" disabled={short > 0} onClick={() => setAsking(true)}>
                {text.shop.buy(OUTFIT_PRICE)}
              </button>
            )}
            <button
              type="button"
              className="quiet"
              aria-disabled={!isChanged}
              onClick={() => {
                if (!isChanged) return;
                show(saved);
                setBareHeaded(false);
                setMessage(words.cancelled);
              }}
            >
              {words.cancel}
            </button>
            <p role="status">{!isOwned ? words.trying(outfitName, short) : hidesHat ? words.hatOff : isChanged ? words.unsaved : message}</p>
          </div>
        </section>

        <div className="options">
          <section aria-labelledby="wardrobe-outfit">
            <h2 id="wardrobe-outfit">{words.outfit}</h2>
            <Choices
              isTitled
              label={words.outfit}
              pictured="outfit"
              value={outfit ?? 'none'}
              options={['none', ...OUTFIT_NAMES]}
              name={(option) => (option === 'none' ? words.noOutfit : nameOf(option))}
              price={(option) => (option === 'none' || canWear(option, avatar.bought) ? null : OUTFIT_PRICE)}
              onChange={(next) => wear(next === 'none' ? { outfit: null, colours: '' } : { outfit: next, colours: next === saved.outfit ? saved.colours : OUTFITS[next][0].name }, 'whole')}
            />
            {outfit !== null && (
              <>
                <Choices
                  label={words.colours}
                  value={look.colours}
                  options={coloursFor(outfit).map(({ name }) => name)}
                  colours={(option) => Object.values(coloursFor(outfit).find(({ name }) => name === option)?.tints ?? {})}
                  onChange={(colours) => wear({ colours }, 'whole')}
                />
                <label className="choice switch pictured">
                  <input type="checkbox" checked={look.headwear} onChange={({ target }) => wear({ headwear: target.checked }, 'whole')} />
                  <img src={pictureOfHeadwear(outfit)} alt="" />
                  <span>{words.headwear[outfit]}</span>
                </label>
              </>
            )}
          </section>
          <section aria-labelledby="wardrobe-held">
            <h2 id="wardrobe-held">{words.held}</h2>
            <p>{words.heldAbout}</p>
            <Choices isTitled label={words.held} pictured="held" value={look.held} options={HELD} onChange={(held) => wear({ held }, 'whole')} />
          </section>
          <section aria-labelledby="wardrobe-body">
            <h2 id="wardrobe-body">{words.body}</h2>
            <p>{words.free}</p>
            <Choices label={words.skin} value={look.skin} options={SKIN_NAMES} colours={(option) => [SKINS[option]]} onChange={(skin) => wear({ skin }, framing)} />
            <Choices label={words.shape} pictured="shape" value={look.shape} options={SHAPES} onChange={(shape) => wear({ shape }, 'whole')} />
            <Choices label={words.face} pictured="face" value={look.face} options={FACES} onChange={(face) => wear({ face }, 'face')} />
            <Choices label={words.eyes} value={look.eyes} options={EYE_COLOUR_NAMES} colours={(option) => [EYE_COLOURS[option]]} onChange={(eyes) => wear({ eyes }, 'face')} />
          </section>
          <section aria-labelledby="wardrobe-hair">
            <h2 id="wardrobe-hair">{words.hairTitle}</h2>
            <Choices label={words.hair} pictured="hair" value={look.hair} options={HAIR} onChange={(hair) => wear({ hair }, 'face', true)} />
            <Choices label={words.hairColour} value={look.hairColour} options={HAIR_COLOUR_NAMES} colours={(option) => [HAIR_COLOURS[option]]} onChange={(hairColour) => wear({ hairColour }, 'face', true)} />
            <Choices label={words.beard} pictured="beard" value={look.beard} options={BEARDS} onChange={(beard) => wear({ beard }, 'face', true)} />
          </section>
          <section aria-labelledby="wardrobe-aids">
            <h2 id="wardrobe-aids">{words.aids}</h2>
            <Choices label={words.glasses} pictured="glasses" value={look.glasses} options={GLASSES} onChange={(glasses) => wear({ glasses }, 'face')} />
            {look.glasses !== 'none' && (
              <Choices label={words.glassesColour} value={look.glassesColour} options={WEAR_COLOUR_NAMES} colours={(option) => [WEAR_COLOURS[option]]} onChange={(glassesColour) => wear({ glassesColour }, 'face')} />
            )}
            <Choices label={words.hearing} pictured="hearing" value={look.hearing} options={HEARING} onChange={(hearing) => wear({ hearing }, 'face', true)} />
            {look.hearing !== 'none' && (
              <>
                <Choices label={words.ears} pictured="ears" value={look.ears} options={EARS} onChange={(ears) => wear({ ears }, 'face', true)} />
                <Choices label={words.hearingColour} value={look.hearingColour} options={WEAR_COLOUR_NAMES} colours={(option) => [WEAR_COLOURS[option]]} onChange={(hearingColour) => wear({ hearingColour }, 'face', true)} />
              </>
            )}
          </section>
        </div>
      </div>
      {asking && outfit !== null && (
        <Dialog title={text.shop.confirm(outfitName)} onDismiss={() => setAsking(false)}>
          <p>{text.shop.after(OUTFIT_PRICE, save.coins - OUTFIT_PRICE)}</p>
          <p>{words.keepsLook}</p>
          <div className="buttons">
            <button
              type="button"
              onClick={() => {
                getProgress().change((current) => dress(buyOutfit(current, outfit).save, look));
                unsaved = null;
                setBareHeaded(false);
                setMessage(words.bought(outfitName));
                setAsking(false);
              }}
            >
              {text.shop.buy(OUTFIT_PRICE)}
            </button>
            <button type="button" className="quiet" onClick={() => setAsking(false)}>
              {text.shop.cancel}
            </button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}
