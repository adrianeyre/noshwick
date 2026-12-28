import { useEffect, useReducer, useState } from 'react';
import { modelOf } from '../achievements/models.ts';
import { awardStyle, closeUp, START } from '../achievements/pictures.ts';
import { ObjectView } from '../album/ObjectView.tsx';
import { getPicture, takePictures } from '../album/pictures.ts';
import { findCosmetic } from '../cosmetics/catalogue.ts';
import { ACHIEVEMENTS } from '../progress/achievements.ts';
import { COINS } from '../progress/coins.ts';
import { MILESTONES } from '../progress/days.ts';
import { text } from '../text.ts';
import { AwardsStage } from '../stage/Tiles.tsx';
import { Head, Screen } from './Screen.tsx';
import { Swatch } from './Swatch.tsx';
import { useSave } from './useProgress.ts';

const words = text.achievements;
type Id = keyof typeof words.list;

function Tick({ label }: { label: string }) {
  return (
    <svg className="tick" viewBox="0 0 24 24" role="img" aria-label={label}>
      <path d="M4 13l5 5L20 6" />
    </svg>
  );
}

/** What there is to achieve, and what coming back gives. */
export function AchievementsScreen() {
  const { achievements, days } = useSave();
  const [viewed, setViewed] = useState<Id | null>(null);
  const [style] = useState(awardStyle);
  const [, refresh] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    const wanted = new AbortController();
    // Those that the player has earned come first.
    const ids = ACHIEVEMENTS.map(({ id }) => id).toSorted((a, b) => Number(achievements.includes(b)) - Number(achievements.includes(a)));
    takePictures(ids.map(modelOf), wanted.signal, () => !wanted.signal.aborted && refresh(), style).catch(console.error);
    return () => wanted.abort();
  }, [achievements, style]);

  const earned = ACHIEVEMENTS.filter(({ id }) => achievements.includes(id)).length;
  return (
    <Screen id="achievements">
      <Head picture={<AwardsStage />}>
        <p>{words.summary(earned, ACHIEVEMENTS.length, COINS.achievement)}</p>
      </Head>
      <ul className="cards awards">
        {ACHIEVEMENTS.map(({ id, relaxed }) => {
          const { name, task } = words.list[id as Id];
          const isEarned = achievements.includes(id);
          const picture = getPicture(modelOf(id));
          return (
            <li key={id} className={isEarned ? 'card award earned' : 'card award'}>
              <button type="button" className="award-picture" aria-label={words.view(name)} onClick={() => setViewed(id as Id)}>
                {picture ? <img className={isEarned ? undefined : 'dull'} src={picture} alt="" /> : <span className="blank" />}
              </button>
              <h2>{name}</h2>
              <p>{task}</p>
              {!isEarned && <p className="note">{words.unearned}</p>}
              {!relaxed && <p className="note">{words.notRelaxed}</p>}
              {isEarned && <Tick label={words.earned} />}
            </li>
          );
        })}
      </ul>
      <section aria-labelledby="days-played">
        <h2 id="days-played">{words.days.title}</h2>
        <p>{words.days.count(days.length)}</p>
        <ul className="cards">
          {MILESTONES.map(({ days: needed, cosmetic }) => (
            <li key={needed} className={days.length >= needed ? 'card earned' : 'card'}>
              <Swatch cosmetic={findCosmetic(cosmetic)!} />
              <h3>{words.days.milestone(needed)}</h3>
              <p>{words.days.gives(text.shop.cosmetics[cosmetic as keyof typeof text.shop.cosmetics], text.shop.slot[findCosmetic(cosmetic)!.slot])}</p>
              {days.length >= needed && <Tick label={words.days.reached} />}
            </li>
          ))}
        </ul>
        <p>{words.days.owned}</p>
      </section>
      {viewed !== null && (
        <ObjectView
          kind={modelOf(viewed)}
          title={words.list[viewed].name}
          detail={closeUp(style.detail)}
          pictured={style.detail}
          start={START}
          isDull={!achievements.includes(viewed)}
          onClose={() => setViewed(null)}
        >
          <p>
            {words.list[viewed].task} <strong>{achievements.includes(viewed) ? words.earned : words.unearned}</strong>
          </p>
        </ObjectView>
      )}
    </Screen>
  );
}
