import { describe, expect, test } from 'vitest';
import { formatVersion } from '../src/version.ts';

describe('formatVersion', () => {
  test('shows the version and the short commit', () => {
    expect(formatVersion('0.1.0', '69f2ccf0123456789')).toBe('0.1.0 (69f2ccf)');
  });

  test('shows only the version when the commit is unknown', () => {
    expect(formatVersion('0.1.0', '')).toBe('0.1.0');
  });
});
