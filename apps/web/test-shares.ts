/** Seconds that tests took in CI, by project and then by name. They only decide who runs what, so they may be out of date. */
export type Timings = Readonly<Record<string, Readonly<Record<string, number>>>>;

/** Splits a line such as "[firefox] › app.spec.ts:6:1 › opens" into its project and its name without the place, which changes often. */
export function nameTest(line: string): { readonly project: string; readonly name: string } {
  const [, project = '', name = ''] = /^\[(.+?)\] › (.+)$/.exec(line) ?? [];
  return { project, name: name.replace(/:\d+:\d+(?= › )/, '').replace(/^e2e\//, '') };
}

/** Shares tests out so that each share takes about as long: the longest first, each to the share that has the least so far. */
export function shareTests(tests: readonly string[], count: number, timings: Timings): string[][] {
  const timed = tests.map((line) => {
    const { project, name } = nameTest(line);
    // A new test counts as an ordinary one.
    return { line, seconds: timings[project]?.[name] ?? timings['chromium']?.[name] ?? 15 };
  });
  const shares = Array.from({ length: count }, () => ({ seconds: 0, lines: [] as string[] }));
  for (const { line, seconds } of timed.toSorted((a, b) => b.seconds - a.seconds)) {
    const least = shares.reduce((best, share) => (share.seconds < best.seconds ? share : best));
    least.lines.push(line);
    least.seconds += seconds;
  }
  return shares.map(({ lines }) => lines);
}
