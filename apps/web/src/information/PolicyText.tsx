import { text } from '../text.ts';
import type { Policy, Section } from './policies.ts';

/** A link to another website, in a new tab so that nothing here is lost. It isn't told where the player came from. */
export function NewTab({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden">{text.footer.newTab}</span>
    </a>
  );
}

function List({ items }: { items: NonNullable<Section['list']> }) {
  return (
    <ul className="points">
      {items.map((item) =>
        typeof item === 'string' ? (
          <li key={item}>{item}</li>
        ) : (
          <li key={item.name}>
            <strong>{item.name}</strong>
            <span className="about">{item.about}</span>
          </li>
        ),
      )}
    </ul>
  );
}

/** The words of a policy, in a dialog or on a page of its own, where its sections are cards. */
export function PolicyText({ id, policy: { updated, summary, sections }, isPage = false }: { id: string; policy: Policy; isPage?: boolean }) {
  const Title = isPage ? 'h2' : 'h3';
  return (
    <>
      <p>
        <strong>{summary}</strong>
      </p>
      <p className="updated">{updated}</p>
      {sections.map((section) => {
        const heading = `${id}-${section.id}`;
        return (
          <section key={section.id} className={isPage ? 'card prose' : 'prose'} aria-labelledby={heading}>
            <Title id={heading}>{section.title}</Title>
            {section.paragraphs?.map((each) => <p key={each}>{each}</p>)}
            {section.list && <List items={section.list} />}
            {section.after?.map((each) => <p key={each}>{each}</p>)}
            {section.link && (
              <p>
                <NewTab href={section.link.href}>{section.link.words}</NewTab>
              </p>
            )}
          </section>
        );
      })}
    </>
  );
}
