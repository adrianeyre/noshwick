import { Heading } from '../Heading.tsx';
import { MY_LEVELS } from '../screens/address.ts';
import { text } from '../text.ts';

const words = text.myLevels;

/** Says that there is no such Level here, for somebody who has kept its address. */
export function Missing() {
  return (
    <main className="message">
      <Heading title={words.missing} />
      <p>{words.missingAbout}</p>
      <a className="button" data-back href={`#${MY_LEVELS}`}>
        {words.back}
      </a>
    </main>
  );
}
