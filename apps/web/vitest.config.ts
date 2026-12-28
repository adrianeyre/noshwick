import { defineProject } from 'vitest/config';
import credits from './credits-plugin.ts';
import worlds from './worlds-plugin.ts';

export default defineProject({
  plugins: [worlds(), credits()],
  test: {
    name: 'web',
    environment: 'node',
    include: ['test/**/*.test.{ts,tsx}'],
  },
});
