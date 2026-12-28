import { isEndlessLevel } from '@noshwick/levels/endless';
import { CAMPAIGN, isEndlessOpen } from '../progress/campaign.ts';
import { useNeedsConnection } from '../offline/useConnection.ts';
import { useSettings } from '../settings/useSettings.ts';
import { text } from '../text.ts';
import { endlessAddress } from '../visit.ts';
import { NeedsConnection } from './NeedsConnection.tsx';
import { EndlessStage } from '../stage/Tiles.tsx';
import { WORLD_PICTURES } from '../identity/pictures.ts';
import { Head, Screen } from './Screen.tsx';
import { useEverything, useSave } from './useProgress.ts';

/** Where the player chooses a World to play in Endless. Its first Level on the Map opens it here. */
export function EndlessScreen() {
  const save = useSave();
  const { relaxed } = useSettings();
  const needsConnection = useNeedsConnection();
  const everything = useEverything();
  return (
    <Screen id="endless">
      <Head picture={<EndlessStage />}>
        <p>{text.endless.rules}</p>
        {relaxed && <p>{text.settings.alwaysTimed}</p>}
      </Head>
      <ul className="runs">
        {CAMPAIGN.map(({ id, levels }) => {
          const best = save.endless[id];
          return (
            <li key={id}>
              {!isEndlessOpen(id, save) && !everything ? (
                <div className="shut">
                  <img src={WORLD_PICTURES[id]} alt="" width="720" height="251" loading="lazy" />
                  <strong>{text.levels.group(id)}</strong>
                  <span>{text.endless.needs(id)}</span>
                </div>
              ) : (
                <a className="open" href={`#${endlessAddress(id)}`}>
                  <img src={WORLD_PICTURES[id]} alt="" width="720" height="251" loading="lazy" />
                  <strong>{text.levels.group(id)}</strong>
                  <small>{best ? text.endless.best(best.score, best.wave) : text.endless.unplayed}</small>
                  {levels.some((level) => isEndlessLevel(level.id) && needsConnection(level.id)) && (
                    <small>
                      <NeedsConnection />
                    </small>
                  )}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
