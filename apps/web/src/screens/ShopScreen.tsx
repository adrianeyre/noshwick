import { useState } from 'react';
import { OUTFIT_PRICE } from '../avatar/appearance.ts';
import { type Cosmetic, COURSE_COSMETICS, findCosmetic, listCosmetics } from '../cosmetics/catalogue.ts';
import { CosmeticPreview } from '../cosmetics/CosmeticPreview.tsx';
import { Dialog } from '../Dialog.tsx';
import { COURSES } from '../progress/campaign.ts';
import { buy, coinsShort } from '../progress/changes.ts';
import { MILESTONES } from '../progress/days.ts';
import { SLOTS } from '../progress/save.ts';
import { getProgress } from '../progress/store.ts';
import { text } from '../text.ts';
import { unlocked } from '../unlocked.ts';
import { Coins, Screen } from './Screen.tsx';
import { Swatch } from './Swatch.tsx';
import { useBelongings, useSave } from './useProgress.ts';

const words = text.shop;
const COSMETICS = listCosmetics(COURSES);
/** The Finale Course that gives a Cosmetic which can't be bought. */
const courseOf = (id: string) => COURSE_COSMETICS.find(({ cosmetic }) => cosmetic === id)?.course ?? 0;
const nameOf = (id: string) => words.cosmetics[id as keyof typeof words.cosmetics];

/** What the player can do with the Cosmetic in the preview. It is always the same button, so that it keeps the focus when it changes. */
function Offer({ cosmetic, onBuy, onWear }: { cosmetic: Cosmetic; onBuy: () => void; onWear: (isWorn: boolean) => void }) {
  const save = useSave();
  const { cosmetics } = useBelongings();
  const { id, slot, price } = cosmetic;
  const milestone = MILESTONES.find((each) => each.cosmetic === id);
  const isOwned = cosmetics.owned.includes(id);
  const isWorn = cosmetics.worn[slot] === id;
  const short = isOwned || price === null ? 0 : coinsShort(save, { price });
  const change = () => {
    unlocked.wear(slot, isWorn ? null : id);
    onWear(!isWorn);
  };
  if (price === null && !isOwned) return <p>{words.fromCourse(courseOf(id))}</p>;
  return (
    <>
      <button type="button" className={isWorn ? 'quiet' : undefined} disabled={short > 0} onClick={isOwned ? change : onBuy}>
        {isWorn ? words.takeOff : isOwned || price === null ? words.use : words.buy(price)}
      </button>
      {short > 0 && <p>{words.short(short)}</p>}
      {milestone && !isOwned && <p>{words.milestone(milestone.days)}</p>}
    </>
  );
}

/** Where Coins buy Cosmetics, and nothing else does. The ones that Finale Courses give are shown too. */
export function ShopScreen() {
  const save = useSave();
  const { cosmetics } = useBelongings();
  const { owned, worn } = cosmetics;
  const [shown, setShown] = useState<Cosmetic>(() => findCosmetic(worn.skin ?? worn.trail ?? worn.rim) ?? COSMETICS[0]!);
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState('');
  const name = nameOf(shown.id);
  return (
    <Screen id="shop">
      <p>{words.about}</p>
      <section className="preview" aria-labelledby="preview">
        <CosmeticPreview label={words.preview(name)} worn={{ ...worn, [shown.slot]: shown.id }} />
        <div className="offer">
          <h2 id="preview" aria-live="polite">
            {name}
          </h2>
          <Offer cosmetic={shown} onBuy={() => setAsking(true)} onWear={(isWorn) => setMessage(isWorn ? words.used(name) : words.takenOff(name))} />
          <p role="status">{message}</p>
        </div>
      </section>
      {SLOTS.map((slot) => (
        <section key={slot} aria-labelledby={`slot-${slot}`}>
          <h2 id={`slot-${slot}`}>{words.slots[slot]}</h2>
          <ul className="tiles">
            {COSMETICS.filter((each) => each.slot === slot).map((cosmetic) => (
              <li key={cosmetic.id}>
                <button
                  type="button"
                  className="tile"
                  aria-pressed={cosmetic === shown}
                  onClick={() => {
                    setShown(cosmetic);
                    setMessage('');
                  }}
                >
                  <Swatch cosmetic={cosmetic} />
                  <span>{nameOf(cosmetic.id)}</span>
                  {owned.includes(cosmetic.id) ? <strong>{worn[slot] === cosmetic.id ? words.inUse : words.owned}</strong> : cosmetic.price === null ? <strong>{words.course(courseOf(cosmetic.id))}</strong> : <Coins>{words.price(cosmetic.price)}</Coins>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section aria-labelledby="shop-outfits">
        <h2 id="shop-outfits">{words.outfits}</h2>
        <p>{words.outfitsAbout(OUTFIT_PRICE)}</p>
        <a className="button quiet" href="#avatar">
          {words.toOutfits}
        </a>
      </section>
      {asking && shown.price !== null && (
        <Dialog title={words.confirm(name)} onDismiss={() => setAsking(false)}>
          <p>{words.after(shown.price, save.coins - shown.price)}</p>
          <div className="buttons">
            <button
              type="button"
              onClick={() => {
                getProgress().change((current) => buy(current, shown));
                setMessage(words.bought(name));
                setAsking(false);
              }}
            >
              {words.buy(shown.price)}
            </button>
            <button type="button" className="quiet" onClick={() => setAsking(false)}>
              {words.cancel}
            </button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}
