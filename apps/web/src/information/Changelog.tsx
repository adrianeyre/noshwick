import markdown from '../../../../CHANGELOG.md?raw';
import { text } from '../text.ts';
import { VERSION } from './build.ts';
import { type Line, type Piece, readChangelog } from './changelog.ts';
import { NewTab } from './PolicyText.tsx';

const RELEASES = readChangelog(markdown);

function Words({ piece: { words, href, style } }: { piece: Piece }) {
  if (href) return <NewTab href={href}>{words}</NewTab>;
  if (style === 'strong') return <strong>{words}</strong>;
  if (style === 'code') return <code>{words}</code>;
  return words;
}

function Pieces({ line }: { line: Line }) {
  // Nothing in a line ever moves, so a place in it is as good as a name.
  // oxlint-disable-next-line react/no-array-index-key
  return line.map((piece, index) => <Words key={index} piece={piece} />);
}

const nameOf = (line: Line) => line.map(({ words }) => words).join('');

/** What changed in each version, from CHANGELOG.md at the top of the repository, which every release adds to. */
export function Changelog() {
  return (
    <>
      <p className="updated">{text.version(VERSION)}</p>
      {RELEASES.map(({ title, groups }) => (
        <section key={nameOf(title)} className="prose">
          <h3>
            <Pieces line={title} />
          </h3>
          {groups.map(({ title: group, changes }) => (
            <div key={group} className="changes">
              <h4>{group}</h4>
              <ul className="points">
                {changes.map((change) => (
                  <li key={nameOf(change)}>
                    <Pieces line={change} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
