import credits, { type ModelCredit } from 'virtual:credits';
import { text } from '../text.ts';
import { Back, Screen } from './Screen.tsx';

const words = text.credits;

/** A link to somewhere else, which isn't told where the player came from. */
export function Outside({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} rel="noreferrer">
      {children}
    </a>
  );
}

/** Most were made by the same author under the same terms, so those are said once and the names listed below. */
const GROUPS = [...Map.groupBy(credits.models, ({ folder, source, author, licence }) => [folder, source, author, licence].join('\n')).values()];

/** Work by others, with everything that it is part of. */
const INCLUDED = [
  ...Map.groupBy(
    credits.models.flatMap(({ name, includes }) => includes.map((work) => ({ ...work, usedIn: name }))),
    ({ name, source }) => `${name}\n${source}`,
  ).values(),
];

function ModelGroup({ group }: { group: readonly ModelCredit[] }) {
  const { folder, source, author, licence } = group[0]!;
  const isLink = source.startsWith('https://');
  return (
    <>
      <p>{words.models.made(author, words.licences[licence])}</p>
      <p>{isLink ? <Outside href={source}>{source}</Outside> : words.models.source(folder, source)}</p>
      <details>
        <summary>{folder === 'models' ? words.models.objects(group.length) : words.models.parts(group.length)}</summary>
        <p>{group.map(({ name }) => text.object(name)).join(', ')}</p>
      </details>
    </>
  );
}

/** The words of a licence, once they are asked for. */
function Licence({ of: name, index }: { of: string; index: number }) {
  return (
    <details>
      <summary>{words.read(name)}</summary>
      <p className="legal">{credits.texts[index]}</p>
    </details>
  );
}

/** Where everything in the game came from, from the records that are kept with it. */
export function CreditsScreen() {
  const { sounds, typefaces, libraries } = credits;
  const made = sounds.filter(({ source }) => source === null);
  return (
    <Screen id="credits">
      <Back />
      <p>{words.about}</p>
      <section className="card prose" aria-labelledby="credits-models">
        <h2 id="credits-models">{words.models.title}</h2>
        {GROUPS.map((group) => (
          <ModelGroup key={`${group[0]!.folder}/${group[0]!.name}`} group={group} />
        ))}
        <h3>{words.models.others}</h3>
        <ul>
          {INCLUDED.map((uses) => {
            const { name, source, author, licence } = uses[0]!;
            return (
              <li key={`${name} ${source}`}>
                <strong>{name}</strong>
                <span>{words.by(author, words.licences[licence])}</span>
                <Outside href={source}>{source}</Outside>
                <span>{words.models.usedIn(uses.map(({ usedIn }) => text.object(usedIn)).join(', '))}</span>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="card prose" aria-labelledby="credits-sounds">
        <h2 id="credits-sounds">{words.sounds.title}</h2>
        <p>{words.sounds.made}</p>
        <p>{made.map(({ name }) => text.object(name)).join(', ')}</p>
        {made.length < sounds.length && (
          <ul>
            {sounds.map(
              ({ name, source }) =>
                source && (
                  <li key={name}>
                    <strong>{text.object(name)}</strong>
                    <span>{words.licences['CC0-1.0']}</span>
                    <Outside href={source}>{source}</Outside>
                  </li>
                ),
            )}
          </ul>
        )}
      </section>
      <section className="card prose" aria-labelledby="credits-typefaces">
        <h2 id="credits-typefaces">{words.typefaces.title}</h2>
        <ul>
          {typefaces.map(({ name, source, author, licence, text: index }) => (
            <li key={name}>
              <strong>{name}</strong>
              <span>{words.by(author, licence)}</span>
              <Outside href={source}>{source}</Outside>
              <Licence of={name} index={index} />
            </li>
          ))}
        </ul>
      </section>
      <section className="card prose" aria-labelledby="credits-libraries">
        <h2 id="credits-libraries">{words.libraries.title}</h2>
        <p>{words.libraries.about}</p>
        <ul>
          {libraries.map(({ name, version, inside, source, licence, text: index }) => (
            <li key={`${name} ${version}`}>
              <strong>{version ? words.libraries.name(name, version) : name}</strong>
              <span>{inside ? words.libraries.inside(licence, inside) : words.libraries.licence(licence)}</span>
              <Outside href={source}>{source}</Outside>
              <Licence of={name} index={index} />
            </li>
          ))}
        </ul>
      </section>
    </Screen>
  );
}
