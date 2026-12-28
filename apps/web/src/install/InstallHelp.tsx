import { useSyncExternalStore } from 'react';
import { text } from '../text.ts';
import { install, type InstallWay } from './install.ts';

const words = text.install;

export function useInstallWay(): InstallWay {
  return useSyncExternalStore(install.subscribe, install.getWay);
}

/** Says how to install the game in this browser. The button for it, if there is one, goes beside it. */
export function InstallSteps({ way }: { way: InstallWay }) {
  if (way !== 'share' && way !== 'dock') return null;
  return (
    <>
      <p>{words.steps[way]}</p>
      <p>{words.separate}</p>
    </>
  );
}

export function InstallButton() {
  return (
    <button type="button" onClick={() => void install.ask()}>
      {words.install}
    </button>
  );
}
