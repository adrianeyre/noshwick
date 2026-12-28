import { InstallButton, InstallSteps, useInstallWay } from '../install/InstallHelp.tsx';
import { SettingsPanel } from '../settings/SettingsPanel.tsx';
import { text } from '../text.ts';
import { Everything } from './Everything.tsx';
import { exportSave, ImportButton } from './SaveFiles.tsx';
import { Screen } from './Screen.tsx';
import { useSave } from './useProgress.ts';

export function SettingsScreen() {
  const save = useSave();
  const way = useInstallWay();
  return (
    <Screen id="settings">
      <section className="card" aria-label={text.screens.names.settings}>
        <SettingsPanel />
      </section>
      <Everything />
      <section className="card" aria-labelledby="saves">
        <h2 id="saves">{text.saves.title}</h2>
        <p>{text.saves.where}</p>
        <p>
          <strong>{text.saves.warning}</strong> {text.saves.advice}
        </p>
        <div className="buttons">
          <button type="button" onClick={() => void exportSave(save)}>
            {text.saves.export}
          </button>
          <ImportButton current={save} />
        </div>
      </section>
      {way !== 'installed' && (
        <section className="card" aria-labelledby="install">
          <h2 id="install">{text.install.title}</h2>
          <p>{text.install.about}</p>
          <InstallSteps way={way} />
          {way === 'unknown' && <p>{text.install.unknown}</p>}
          {way === 'button' && (
            <div className="buttons">
              <InstallButton />
            </div>
          )}
        </section>
      )}
      <section className="card" aria-labelledby="about">
        <h2 id="about">{text.screens.about}</h2>
        <div className="buttons">
          <a className="quiet button" href="#privacy">
            {text.screens.names.privacy}
          </a>
          <a className="quiet button" href="#credits">
            {text.screens.names.credits}
          </a>
        </div>
      </section>
    </Screen>
  );
}
