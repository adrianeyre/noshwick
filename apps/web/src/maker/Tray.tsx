import { CATALOGUE } from '@noshwick/levels/player';
import { text } from '../text.ts';
import { type Choice, isSameChoice } from './arrange.ts';
import { nameChoice } from './describe.ts';
import { ChoicePicture, EXTRAS, usePictures } from './pictures.tsx';

const words = text.maker;

interface TrayProps {
  readonly world: string;
  readonly choice: Choice | null;
  readonly isFull: boolean;
  readonly onChoose: (choice: Choice | null) => void;
  readonly onPlace: () => void;
}

/** Everything that can be placed in a World. */
export function Tray({ world, choice, isFull, onChoose, onPlace }: TrayProps) {
  const { kinds } = CATALOGUE.worlds[world]!;
  usePictures(kinds);
  const groups: readonly (readonly [string, readonly Choice[]])[] = [
    [words.objects, kinds.map((kind) => ({ type: 'object', kind }))],
    [words.extras, EXTRAS],
  ];
  return (
    <>
      <div className="placing-bar">
        <p>{choice ? words.chosen(nameChoice(choice)) : words.choose}</p>
        {choice && (
          <div className="acts">
            <button type="button" disabled={isFull} onClick={onPlace}>
              {words.place}
            </button>
            <button type="button" className="quiet" onClick={() => onChoose(null)}>
              {words.stop}
            </button>
          </div>
        )}
      </div>
      {groups.map(([title, choices]) => (
        <section key={title} aria-label={title}>
          <h2>{title}</h2>
          <ul className="tray">
            {choices.map((each) => {
              const isChosen = choice !== null && isSameChoice(each, choice);
              return (
                <li key={nameChoice(each)}>
                  <button type="button" className="quiet" aria-pressed={isChosen} onClick={() => onChoose(isChosen ? null : each)}>
                    <ChoicePicture choice={each} />
                    {nameChoice(each)}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
