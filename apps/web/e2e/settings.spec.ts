import { expect, test, type Locator, type Page } from '@playwright/test';
import { crates, dragMouse, openLevel, readDetails, swallowNearest } from './level.ts';

const FAR = [20, 20] as const;

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const toggle = (page: Page, name: string) => page.getByRole('switch', { name });
const sensitivity = (page: Page) => page.getByRole('slider', { name: 'Steering sensitivity' });
const centreOf = async (what: Locator) => {
  const { x, width } = (await what.boundingBox())!;
  return x + width / 2;
};

test('every setting can be changed, and is still there after reloading', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('link', { name: 'Settings' }).click();

  /* oxlint-disable no-await-in-loop */
  const toggles = [['Relaxed Mode', false], ['Left-handed layout', false], ['Letter keys', true], ['Sound', true], ['Music', true], ['Vibration', true]] as const;
  for (const [name, isOn] of toggles) {
    await expect(toggle(page, name)).toBeChecked({ checked: isOn });
    await toggle(page, name).click();
  }
  await sensitivity(page).fill('1.5');
  await page.getByRole('combobox', { name: 'Movement' }).selectOption('Reduced');
  await page.getByRole('combobox', { name: 'Graphics quality' }).selectOption('Medium');
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'medium'));
  await page.reload();

  for (const [name, isOn] of toggles) await expect(toggle(page, name)).toBeChecked({ checked: !isOn });
  /* oxlint-enable no-await-in-loop */
  await expect(sensitivity(page)).toHaveValue('1.5');
  await expect(sensitivity(page)).toHaveAttribute('aria-valuetext', '150%');
  await expect(page.getByRole('combobox', { name: 'Movement' })).toHaveValue('reduced');
  await expect(page.getByRole('combobox', { name: 'Graphics quality' })).toHaveValue('medium');
  expect(errors).toEqual([]);
});

/** Drags the hole beside the setting to the right by some pixels. Returns how far it goes. */
async function tryDrag(page: Page, area: Locator, x: number): Promise<number> {
  await area.scrollIntoViewIfNeeded();
  const hole = area.locator('.hole');
  const before = (await hole.boundingBox())!;
  const box = (await area.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height - 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 20 + x, box.y + box.height - 20, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(700);
  return (await hole.boundingBox())!.x - before.x;
}

test('the sensitivity can be tried beside the setting, by dragging and with keys', async ({ page }) => {
  await page.goto('/#settings');
  const area = page.getByRole('application', { name: /^Try it here/ });
  await sensitivity(page).fill('0.5');
  const slow = await tryDrag(page, area, 40);
  expect(slow).toBeGreaterThan(20);
  await sensitivity(page).fill('1');
  expect(await tryDrag(page, area, 40) / slow).toBeCloseTo(2, 0);

  const { x } = (await area.locator('.hole').boundingBox())!;
  await area.focus();
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => (await area.locator('.hole').boundingBox())!.x).toBeLessThan(x - 40);
  await page.keyboard.up('ArrowLeft');
});

/** Reads how far to the side the hole is, once it has stopped. */
async function readOnceStill(page: Page): Promise<number> {
  let x = Number.NaN;
  await expect(async () => {
    const before = (await readDetails(page)).x;
    await page.waitForTimeout(1000);
    ({ x } = await readDetails(page));
    expect(x).toBe(before);
  }).toPass({ timeout: 30_000 });
  return x;
}

test('the sensitivity changes how far a drag moves the hole in a Level', async ({ page }) => {
  await openLevel(page, crates([FAR]));
  await dragMouse(page, 60, 0);
  await expect.poll(async () => (await readDetails(page)).x).toBeGreaterThan(0.5);
  const usual = await readOnceStill(page);

  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await sensitivity(page).fill('2');
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Resume' }).click();
  await dragMouse(page, 60, 0);
  await expect.poll(async () => (await readDetails(page)).x).toBeGreaterThan(usual);
  expect((await readOnceStill(page)) - usual).toBeGreaterThan(usual * 1.6);
});

test('every setting works together in a Level of the game, on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#settings');
  await toggle(page, 'Relaxed Mode').click();
  await toggle(page, 'Left-handed layout').click();
  await toggle(page, 'Sound').click();
  await sensitivity(page).fill('2');
  await page.getByRole('combobox', { name: 'Movement' }).selectOption('Reduced');
  await page.getByRole('link', { name: 'Map', exact: true }).click();
  await page.locator('a.stop').first().click();

  const pause = page.getByRole('button', { name: 'Pause' });
  await expect(pause).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('scene')).not.toHaveAttribute('data-models', 'loading', { timeout: 60_000 });
  await expect(page.locator('.hud')).toContainText('Relaxed');
  await expect(page.getByRole('timer')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  expect(await centreOf(pause)).toBeGreaterThan(180);
  await dragMouse(page, 0, -20);
  await expect(page.locator('.intro')).toHaveCount(0);

  await pause.click();
  await page.getByRole('dialog', { name: 'Paused' }).getByRole('button', { name: 'Settings' }).click();
  for (const [name, isOn] of [['Relaxed Mode', true], ['Left-handed layout', true], ['Sound', false], ['Music', true]] as const) {
    // oxlint-disable-next-line no-await-in-loop
    await expect(toggle(page, name)).toBeChecked({ checked: isOn });
  }
  await expect(sensitivity(page)).toHaveValue('2');
});

test('the left-handed layout moves the controls and the information, and can be chosen while paused', async ({ page }) => {
  await openLevel(page, crates([FAR]));
  const middle = page.viewportSize()!.width / 2;
  const pause = page.getByRole('button', { name: 'Pause' });
  expect(await centreOf(pause)).toBeLessThan(middle);
  expect(await centreOf(page.getByRole('timer'))).toBeGreaterThan(middle * 0.8);

  await pause.click();
  const opener = page.getByRole('button', { name: 'Settings' });
  // With the keyboard, because Safari never puts the focus on a button that is clicked.
  await opener.press('Enter');
  await toggle(page, 'Left-handed layout').click();
  // Closing it goes back to where the player was.
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Paused' })).toBeVisible();
  await expect(opener).toBeFocused();
  await page.getByRole('button', { name: 'Resume' }).click();

  expect(await centreOf(pause)).toBeGreaterThan(middle);
  expect(await centreOf(page.getByRole('timer'))).toBeLessThan(middle);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('Relaxed Mode can be turned on after running out of time, and a clear then earns 1 Star', async ({ page }) => {
  await openLevel(page, crates([[0, -2.5]], { timeLimit: 1 }));
  await dragMouse(page, 20, 0);
  const failed = page.getByRole('dialog', { name: 'Time’s up' });
  await expect(failed).toContainText('Levels have no timer');
  await failed.getByRole('button', { name: 'Play in Relaxed Mode' }).click();
  await expect(failed).toBeHidden();

  await expect(page.getByRole('timer')).toHaveCount(0);
  await expect(page.locator('.hud')).toContainText('Relaxed');
  await swallowNearest(page);
  const cleared = page.getByRole('dialog', { name: 'Level cleared' });
  await expect(cleared.getByRole('img', { name: '1 of 3 Stars' })).toBeVisible();
  await expect(cleared).not.toContainText('Time left');

  await page.goto('/#settings');
  await expect(toggle(page, 'Relaxed Mode')).toBeChecked();
});

test('Relaxed Mode waits for the next start of a Level that has begun, and says so', async ({ page }) => {
  await openLevel(page, crates([FAR]));
  await dragMouse(page, 20, 0);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await toggle(page, 'Relaxed Mode').click();
  await expect(page.getByText('This Level keeps its timer until you start it again.')).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('timer', { includeHidden: true })).toHaveCount(1);
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByRole('timer', { includeHidden: true })).toHaveCount(0);
});
