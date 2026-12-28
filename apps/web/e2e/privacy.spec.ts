import { expect, test, type Page } from '@playwright/test';
import { crates, dragMouse, openLevel, swallowNearest, waitUntilDrawn } from './level.ts';
import { expectMap, stop } from './map.ts';

interface Traffic {
  /** Every address that the page has asked for. */
  readonly asked: string[];
  /** What should never have been asked for or sent. */
  readonly wrong: string[];
}

/** Watches everything that the page and its workers do on the network. */
function watch(page: Page, home: string): Traffic {
  const traffic: Traffic = { asked: [], wrong: [] };
  page.context().on('request', (request) => {
    const { protocol, origin } = new URL(request.url());
    // These are inside the page, and never reach the network.
    if (protocol === 'data:' || protocol === 'blob:') return;
    traffic.asked.push(request.url());
    if (origin !== home) traffic.wrong.push(`asked ${request.url()}`);
    if (request.method() !== 'GET' || request.postData() !== null) traffic.wrong.push(`sent something to ${request.url()}`);
  });
  page.on('websocket', (socket) => traffic.wrong.push(`opened ${socket.url()}`));
  return traffic;
}

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

test('the game contacts no third-party sites and sends nothing while playing', async ({ page, baseURL }) => {
  const traffic = watch(page, new URL(baseURL!).origin);

  // A real Level, from the Map.
  await page.goto('/?details');
  await stop(page, 'City').click();
  await waitUntilDrawn(page);
  await expect(page.getByTestId('scene')).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });
  await dragMouse(page, 60, -60);
  await dragMouse(page, -60, -60);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('link', { name: 'Leave Level' }).click();
  await expectMap(page);

  // One that is cleared, which earns Coins and is saved.
  await openLevel(page, crates([[0, -2.5]]));
  await swallowNearest(page);
  await expect(page.getByRole('dialog', { name: 'Level cleared' })).toBeVisible({ timeout: 45_000 });

  await page.waitForLoadState('networkidle');
  expect(traffic.asked.length).toBeGreaterThan(10);
  expect(traffic.wrong).toEqual([]);
});

for (const name of ['Privacy', 'Credits']) {
  test(`${name} can be reached from the settings, and opens without the network`, async ({ page, context }) => {
    await page.goto('/');
    await expectMap(page);
    await page.waitForLoadState('networkidle');
    await context.setOffline(true);

    await page.getByRole('link', { name: 'Settings' }).click();
    await page.getByRole('link', { name, exact: true }).click();

    await expect(page.getByRole('heading', { name, exact: true, level: 1 })).toBeFocused();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.getByRole('link', { name: 'Back to Settings' }).click();
    await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
  });
}

test('the privacy page says what is kept, that nothing is collected and what the host may log', async ({ page }) => {
  await page.goto('/#privacy');
  const main = page.getByRole('main');

  await expect(main).toContainText('doesn’t collect anything about you');
  await expect(page.getByRole('region', { name: 'What stays on your device' }).getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('region', { name: 'The website’s host' })).toContainText(/Vercel .*IP address/);
});

test('the credits list models, sounds, typefaces and libraries with their sources and licences', async ({ page }) => {
  await page.goto('/#credits');

  const models = page.getByRole('region', { name: 'Models' });
  await expect(models).toContainText('MakeHuman');
  await models.getByText(/^Objects and scenery/).click();
  await expect(models.getByText(/Tractor/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Sounds and music' })).toContainText('Power up');
  await expect(page.getByRole('region', { name: 'Typefaces' })).toContainText('SIL Open Font License');
  const libraries = page.getByRole('region', { name: 'Code libraries' });
  await libraries.getByText('Read the licence of three', { exact: true }).click();
  await expect(libraries.getByText(/three\.js authors/)).toBeVisible();
  await expect(libraries.getByRole('link', { name: 'https://github.com/mrdoob/three.js' })).toBeVisible();
});
