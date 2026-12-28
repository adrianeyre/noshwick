import { expect, type Page } from '@playwright/test';
import { test } from './drawn-small.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const toggle = (page: Page, name: string) => page.getByRole('switch', { name });
const sensitivity = (page: Page) => page.getByRole('slider', { name: 'Steering sensitivity' });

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
