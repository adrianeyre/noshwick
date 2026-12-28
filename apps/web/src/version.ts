/** The version shown to players and checked by the smoke test, such as "0.1.0 (69f2ccf)". */
export function formatVersion(version: string, commit: string): string {
  return commit ? `${version} (${commit.slice(0, 7)})` : version;
}
