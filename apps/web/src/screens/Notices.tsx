import { useSyncExternalStore } from 'react';
import { install } from '../install/install.ts';
import { InstallButton, InstallSteps, useInstallWay } from '../install/InstallHelp.tsx';
import { updates } from '../offline/updates.ts';
import { text } from '../text.ts';
import { useSave } from './useProgress.ts';

function UpdateNotice() {
  return (
    <section className="card" aria-labelledby="update">
      <h2 id="update">{text.update.title}</h2>
      <p>{text.update.about}</p>
      <div className="buttons">
        <button type="button" onClick={() => updates.adopt()}>
          {text.update.adopt}
        </button>
      </div>
    </section>
  );
}

function InstallNotice() {
  const way = useInstallWay();
  return (
    <section className="card" aria-labelledby="install">
      <h2 id="install">{text.install.title}</h2>
      <p>{text.install.about}</p>
      <InstallSteps way={way} />
      <div className="buttons">
        {way === 'button' && <InstallButton />}
        <button type="button" className="quiet" onClick={() => install.dismiss()}>
          {way === 'button' ? text.install.dismiss : text.install.close}
        </button>
      </div>
    </section>
  );
}

/**
 * What the game itself has to say: that a new version is ready, or once, that it can be installed. It is only on the Map,
 * where nothing is being played or changed that a new version could interrupt.
 */
export function Notices() {
  const { levels } = useSave();
  const isReady = useSyncExternalStore(updates.subscribe, updates.isReady);
  const clears = Object.keys(levels).length;
  const suggests = useSyncExternalStore(install.subscribe, () => !isReady && install.suggests(clears));
  // It is always there, because screen readers announce only what changes in it.
  return (
    <div className="news" role="status">
      {isReady ? <UpdateNotice /> : suggests && <InstallNotice />}
    </div>
  );
}
