import { expect } from '@playwright/test';
import { test } from './drawn-small.ts';

const liveURL = process.env['BASE_URL'];

test.skip(!liveURL?.startsWith('https://'), 'Only for the deployed site');

test('plain HTTP redirects to HTTPS', async ({ request }) => {
  const response = await request.get(liveURL!.replace('https://', 'http://'), { maxRedirects: 0 });

  expect(response.status()).toBe(308);
  expect(response.headers()['location']).toMatch(/^https:\/\//);
});
