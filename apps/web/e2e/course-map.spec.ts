import { expect, test, type Page } from '@playwright/test';
import { clearCourse, clearCourses, COURSES } from './courses.ts';
import { course, expectMap, stop } from './map.ts';
import { EMPTY, store } from './save.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

async function openMap(page: Page, levels: typeof EMPTY.levels, address = '', last?: string): Promise<void> {
  await store(page, { ...EMPTY, levels });
  if (last) await page.evaluate((id) => localStorage.setItem('noshwick.last-played', id), last);
  await page.goto(`/#${address}`);
  await page.reload();
}

/** Stands in for a gamepad. Each press lasts for one frame, or a slow computer would take it for a repeat. */
async function plugIn(page: Page): Promise<(button: number) => Promise<void>> {
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
    Object.assign(window, { pad });
    navigator.getGamepads = () => [pad as unknown as Gamepad, null, null, null];
  });
  return (button) =>
    page.evaluate(async (index) => {
      // oxlint-disable-next-line unicorn/consistent-function-scoping -- it has to be inside the page
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      const held = (window as unknown as { pad: Gamepad }).pad.buttons[index] as { pressed: boolean };
      held.pressed = true;
      await frame();
      held.pressed = false;
      await frame();
      await frame();
    }, button);
}
const [CONFIRM, BACK, START, UP, DOWN, LEFT, RIGHT] = [0, 1, 9, 12, 13, 14, 15];

test('the Map starts the next Level with one button, and shows its Course in order', async ({ page }) => {
  await openMap(page, clearCourse(1, 3));
  const start = page.getByRole('region', { name: 'Supermarket' });
  await expect(start).toContainText('Course 1');
  await expect(start.getByRole('link')).toHaveCount(1);
  await expectMap(page, 1);
  await expect(course(page).locator('.count')).toHaveText('3 of 18 Levels cleared. 6 of 54 Stars. Clear 4 more to open Course 2.');
  await expect(course(page).locator('.stop strong')).toHaveText(['City', 'Farmyard', 'School', 'Supermarket', 'Kitchen', 'Bedroom', 'Garden', 'Building site', 'Airport', 'Harbour', 'Sushi bar', 'Arctic', 'Coral reef', 'Beach', 'Ancient Egypt', 'Stone Age camp', 'Robot factory', 'Haunted house']);
  await expect(page.getByRole('link', { name: 'School Cleared, 2 of 3 Stars' })).toBeVisible();
  await expect(stop(page, 'Kitchen')).toContainText('Not cleared yet');
  await expect(page.getByRole('listitem').filter({ has: page.getByRole('img', { name: 'Your Avatar and Nosh are here' }) })).toContainText('Supermarket');
  // The two other ways to play come after the trail.
  const isAfter = await page.evaluate(() => Boolean(document.querySelector('.course')!.compareDocumentPosition(document.querySelector('.modes')!) & Node.DOCUMENT_POSITION_FOLLOWING));
  expect(isAfter).toBe(true);
  await expect(page.getByRole('heading', { name: 'Everyday' })).toHaveCount(0);

  await start.getByRole('link', { name: 'Play Supermarket' }).click();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
});

test('seven clears open the next Course, and a locked one says what it needs', async ({ page }) => {
  await openMap(page, clearCourse(1, 6), 'course/2');
  await expect(course(page).locator('.needs')).toHaveText('Clear 1 more Level in Course 1 to open this Course.');
  await expect(course(page).locator('a.stop')).toHaveCount(0);
  await expect(stop(page, 'City')).toContainText('Locked');
  await page.goto('/#city/2');
  await expect(page.getByRole('heading', { name: 'This Level is locked' })).toBeVisible();

  await openMap(page, clearCourse(1, 7), 'course/2');
  await expect(course(page).locator('a.stop')).toHaveCount(18);
  // In any order.
  await stop(page, 'Harbour').click();
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
});

test('the player can look through the Courses, and the buttons keep the focus', async ({ page }) => {
  await openMap(page, clearCourse(1, 7), '', 'garden/1');
  await expectMap(page, 1);
  const [before, after] = [page.getByRole('button', { name: 'Course before this' }), page.getByRole('button', { name: 'Course after this' })];
  await expect(before).toHaveAttribute('aria-disabled', 'true');
  /* oxlint-disable no-await-in-loop -- one after the other */
  for (const number of COURSES.slice(1, 10)) {
    await after.press('Enter');
    await expectMap(page, number);
    await expect(after).toBeFocused();
  }
  /* oxlint-enable no-await-in-loop */
  // It looks different, and shows what it gives.
  await expect(course(page).getByRole('heading', { name: 'Finale Course 10' })).toBeVisible();
  await expect(course(page).locator('.prize')).toContainText('Crown, a rim');
  await expect(course(page).locator('.prize')).toContainText('It can’t be bought.');
  // Looking around changes nothing about what to play next.
  await expect(page.getByRole('link', { name: 'Play Building site' })).toBeVisible();
  await before.press('Enter');
  await expectMap(page, 9);

  const last = COURSES.at(-1)!;
  await page.goto(`/#course/${last}`);
  await expectMap(page, last);
  await expect(after).toHaveAttribute('aria-disabled', 'true');
  await after.press('Enter');
  await expectMap(page, last);
  await expect(course(page).locator('.prize')).toContainText('Phoenix, a rim');
});

test('a Finale Course that is cleared has given its Cosmetic, which the shop never sells', async ({ page }) => {
  await openMap(page, clearCourse(10), 'course/10');
  await expect(course(page).locator('.prize')).toContainText('It is yours.');
  await page.goto('/#shop');
  await page.getByRole('button', { name: 'Crown' }).click();
  await page.getByRole('button', { name: 'Use', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Crown' })).toContainText('In use');

  await openMap(page, {}, 'shop');
  await expect(page.getByRole('button', { name: 'Crown' })).toContainText('Course 10');
  await page.getByRole('button', { name: 'Crown' }).click();
  await expect(page.getByRole('img', { name: 'The hole with Crown' })).toBeVisible();
  await expect(page.locator('main')).toContainText('Clear every Level of Course 10, which is Level 10 in every World that has one, and it is yours.');
  await expect(page.getByRole('button', { name: /^Buy/ })).toHaveCount(0);
});

test('the Map works with the arrow keys and with a gamepad', async ({ page, isMobile }) => {
  const press = await plugIn(page);
  await openMap(page, clearCourse(1, 3));
  // Four side by side, or one below the other on a phone.
  const [aside, below] = isMobile ? ['Farmyard', 'School'] : ['Farmyard', 'Bedroom'];
  await stop(page, 'City').focus();
  await page.keyboard.press(isMobile ? 'ArrowDown' : 'ArrowRight');
  await expect(stop(page, aside)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(stop(page, below)).toBeFocused();
  await press(UP!);
  await expect(stop(page, aside)).toBeFocused();
  await press(isMobile ? UP! : LEFT!);
  await expect(stop(page, 'City')).toBeFocused();
  await press(CONFIRM!);
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
  // The game reads the gamepad only once it draws.
  await expect(page.getByTestId('scene')).toHaveAttribute('data-models', 'drawn', { timeout: 60_000 });
  // Leaving leads back to the Level.
  await press(START!);
  await expect(page.getByRole('dialog', { name: 'Paused' })).toBeVisible();
  await page.getByRole('link', { name: 'Leave Level' }).focus();
  await press(CONFIRM!);
  await expect(stop(page, 'City')).toBeFocused();
});

test.describe('the screen of 100 Courses', () => {
  test('all of them are shown with their Stars and state, from the current one', async ({ page }) => {
    await openMap(page, clearCourses(11, 3));
    await expectMap(page, 12);
    await page.getByRole('link', { name: 'All Courses' }).click();
    await expect(page.getByRole('region', { name: /^Courses \d+ to \d+$/ })).toHaveCount(10);
    await expect(page.locator('a.cell')).toHaveCount(100);
    const current = page.getByRole('link', { name: 'Course 12, open, 6 of 54 Stars' });
    await expect(current).toBeFocused();
    await expect(current).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Course 11, cleared, 36 of 54 Stars' })).toHaveText(/36★$/);
    await expect(page.getByRole('link', { name: 'Finale Course 20, locked, 0 of 54 Stars' })).toContainText('Finale');
    // The states differ in more than their colours.
    await expect(page.locator('.cell[data-status=cleared] .done')).toHaveCount(11);
    await expect(page.locator('.cell[data-status=locked] .lock')).toHaveCount(88);

    await page.getByRole('link', { name: 'Finale Course 20, locked, 0 of 54 Stars' }).click();
    await expectMap(page, 20);
    await expect(page.getByRole('heading', { name: 'Finale Course 20' })).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Finale Course 20' })).toBeInViewport();
    await expect(course(page).locator('.needs')).toHaveText('Clear 7 more Levels in Course 19 to open this Course.');
  });

  test('going back leads to the Course that was shown, and to the link that was used', async ({ page }) => {
    await openMap(page, clearCourses(11, 3));
    await page.getByRole('button', { name: 'Course before this' }).click();
    await expectMap(page, 11);
    await page.getByRole('link', { name: 'All Courses' }).click();
    await expect(page.locator('a.cell')).toHaveCount(100);
    await page.locator('main').getByRole('link', { name: 'Back to the Map' }).click();
    await expectMap(page, 11);
    await expect(page.getByRole('link', { name: 'All Courses' })).toBeFocused();
    await expect(page.getByRole('link', { name: 'All Courses' })).toBeInViewport();

    // The browser's own button does the same.
    await page.getByRole('link', { name: 'All Courses' }).click();
    await expect(page.locator('a.cell')).toHaveCount(100);
    await page.goBack();
    await expectMap(page, 11);
    await expect(page.getByRole('link', { name: 'All Courses' })).toBeFocused();
  });

  test('they are one stop for the Tab key, and the arrow keys and a gamepad move between them', async ({ page, browserName, isMobile }) => {
    const press = await plugIn(page);
    await openMap(page, clearCourses(11, 3), 'courses');
    const cell = (number: number) => page.locator(`a.cell[href="#course/${number}"]`);
    const row = isMobile ? 5 : 10;
    await expect(cell(12)).toBeFocused();
    await expect(page.locator('a.cell[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press('ArrowRight');
    await expect(cell(13)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(cell(13 + row)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(cell(13)).toBeFocused();
    await page.keyboard.press('End');
    await expect(cell(100)).toBeFocused();
    await expect(cell(100)).toBeInViewport();
    await page.keyboard.press('Home');
    await expect(cell(1)).toBeFocused();
    if (!isMobile) {
      // Out of the grid in one step, and back to where it was left.
      const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
      await page.keyboard.press(tab);
      await expect(page.locator('a.cell:focus')).toHaveCount(0);
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
      await expect(cell(1)).toBeFocused();
    }
    await press(RIGHT!);
    await expect(cell(2)).toBeFocused();
    await press(DOWN!);
    await expect(cell(2 + row)).toBeFocused();
    await press(CONFIRM!);
    await expectMap(page, 2 + row);
  });

  test('the back button of a gamepad returns to the Course that was shown', async ({ page }) => {
    const press = await plugIn(page);
    await openMap(page, clearCourses(11, 3), 'course/7');
    await expectMap(page, 7);
    await page.getByRole('link', { name: 'All Courses' }).click();
    await expect(page.locator('a.cell')).toHaveCount(100);
    await press(BACK!);
    await expectMap(page, 7);
  });

  test('a slow phone opens them and moves through them quickly', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can slow down its processor');
    await openMap(page, clearCourses(60, 4));
    await expectMap(page, 61);
    await page.waitForLoadState('networkidle');
    // The first key or tap of a visit makes the sounds, which has nothing to do with the Courses.
    await page.keyboard.press('Shift');
    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const times = await page.evaluate(async () => {
      // oxlint-disable-next-line unicorn/consistent-function-scoping -- it has to be inside the page
      const drawn = async () => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
      };
      const opens: number[] = [];
      // The best of three, because other work on the computer can only make it slower.
      for (let time = 0; time < 3; time += 1) {
        if (time > 0) document.querySelector<HTMLElement>('a[data-back]')!.click();
        while (!document.querySelector('.all-courses')) await new Promise(requestAnimationFrame);
        await drawn();
        const start = performance.now();
        document.querySelector<HTMLElement>('.all-courses')!.click();
        while (!document.querySelector('.cell')) await new Promise(requestAnimationFrame);
        await drawn();
        opens.push(performance.now() - start);
      }
      const opened = performance.now();
      for (let step = 0; step < 10; step += 1) document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      await drawn();
      return { open: Math.min(...opens), step: (performance.now() - opened) / 10 };
    });
    test.info().annotations.push({ type: 'All Courses on a slow phone', description: `${Math.round(times.open)} ms to open, ${Math.round(times.step)} ms a step` });
    expect(times.open).toBeLessThan(1_000);
    expect(times.step).toBeLessThan(100);
  });
});
