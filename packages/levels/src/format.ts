/** Whether a value has an object somewhere inside it. */
function holdsObjects(value: object): boolean {
  return Object.values(value).some((inner: unknown) => typeof inner === 'object' && inner !== null && (!Array.isArray(inner) || holdsObjects(inner)));
}

function write(value: unknown, indent: string): string {
  if (typeof value !== 'object' || value === null) return JSON.stringify(value);
  const isList = Array.isArray(value);
  const entries = Object.entries(value).filter(([, inner]) => inner !== undefined);
  if (entries.length === 0) return isList ? '[]' : '{}';
  const inline = !holdsObjects(value);
  const inner = entries.map(([key, each]) => (isList ? '' : `${JSON.stringify(key)}: `) + write(each, inline ? '' : `${indent}  `));
  if (inline) return isList ? `[${inner.join(', ')}]` : `{ ${inner.join(', ')} }`;
  const [open, close] = isList ? '[]' : '{}';
  return `${open}\n${inner.map((line) => `${indent}  ${line}`).join(',\n')}\n${indent}${close}`;
}

/**
 * Writes a Level file as the ones in this package are written, with a line for each thing in it, so that
 * a change to a Level is easy to review.
 */
export function formatLevel(level: object): string {
  return `${write(level, '')}\n`;
}
