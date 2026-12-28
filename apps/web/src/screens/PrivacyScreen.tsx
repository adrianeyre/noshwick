import { PolicyText } from '../information/PolicyText.tsx';
import { text } from '../text.ts';
import { Back, Screen } from './Screen.tsx';

/** The same as the footer shows in a dialog, with an address of its own. */
export function PrivacyScreen() {
  return (
    <Screen id="privacy">
      <Back />
      <PolicyText id="privacy-page" policy={text.policies.privacy} isPage />
    </Screen>
  );
}
