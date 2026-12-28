import { COINS } from '../progress/coins.ts';
import { useNeedsConnection } from '../offline/useConnection.ts';
import { DailyStage, EndlessStage, MakerStage } from '../stage/Tiles.tsx';
import { text } from '../text.ts';
import { DAILY_ADDRESS, findDaily } from '../visit.ts';
import { MY_LEVELS } from './address.ts';
import { NeedsConnection } from './NeedsConnection.tsx';
import { useEverything, useSave } from './useProgress.ts';
import { useToday } from './useToday.ts';

/** The ways to play besides the Levels on the Map. */
export function Modes() {
  const { daily, levels } = useSave();
  const everything = useEverything();
  const today = useToday();
  const visit = findDaily(today);
  const best = daily[today];
  const needsConnection = useNeedsConnection();
  return (
    <div className="modes">
      {visit && (
        <section className="card" aria-labelledby="daily">
          <DailyStage world={visit.level.group} />
          <h2 id="daily">{text.daily.title}</h2>
          <p>{best === undefined ? text.daily.about(COINS.dailyChallenge) : text.daily.best(best)}</p>
          {needsConnection(visit.level.id) && (
            <p>
              <NeedsConnection />
            </p>
          )}
          <a className="button" href={`#${DAILY_ADDRESS}`}>
            {text.daily.play(visit.level.group)}
          </a>
        </section>
      )}
      <section className="card" aria-labelledby="endless">
        <EndlessStage height={132} />
        <h2 id="endless">{text.endless.title}</h2>
        <p>{text.endless.about}</p>
        <a className="button" href="#endless">
          {text.endless.choose}
        </a>
      </section>
      {(everything || Object.keys(levels).length > 0) && (
        <section className="card" aria-labelledby="my-levels">
          <MakerStage height={132} />
          <h2 id="my-levels">{text.myLevels.title}</h2>
          <p>{text.myLevels.about}</p>
          <a className="button" href={`#${MY_LEVELS}`}>
            {text.myLevels.open}
          </a>
        </section>
      )}
    </div>
  );
}
