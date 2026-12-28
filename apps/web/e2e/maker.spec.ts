import { expect, type Page, test } from '@playwright/test';
import { draw, keep, locate, openMaker, part, readKept, readOnly, selection, swallowAhead } from './maker.ts';

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

const objects = async (page: Page) => (await readKept(page))!.level.objects;
const spots = async (page: Page) => (await objects(page)).map(({ x, z, turn }) => [x, z, turn]);
const [undo, redo] = ['Undo', 'Redo'].map((name) => (page: Page) => page.getByRole('button', { name, exact: true })) as [(page: Page) => ReturnType<Page['getByRole']>, (page: Page) => ReturnType<Page['getByRole']>];

test.describe('with a mouse', () => {
  test.skip(({ isMobile }) => isMobile, 'A phone has no mouse');

  test('things are placed, moved, turned, copied and deleted, and every change can be undone and is kept', async ({ page }) => {
    await openMaker(page);
    await page.getByRole('button', { name: 'Bench', exact: true }).click();
    await page.mouse.click(...(await locate(page, 5.1, 4.9)));
    await expect.poll(() => spots(page)).toEqual([[0, -2.5, 0], [5, 5, 0]]);
    await page.getByRole('button', { name: 'Stop placing' }).click();
    await expect(selection(page)).toContainText('Bench, 5 m right, 5 m down');

    await page.mouse.move(...(await locate(page, 5, 4.6)));
    await page.mouse.down();
    await page.mouse.move(...(await locate(page, 1, 5)), { steps: 5 });
    await page.mouse.move(...(await locate(page, -3, 5.6)), { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => spots(page)).toEqual([[0, -2.5, 0], [-3, 6, 0]]);

    await selection(page).getByRole('button', { name: 'Turn' }).click();
    await expect.poll(() => spots(page)).toEqual([[0, -2.5, 0], [-3, 6, 45]]);
    await selection(page).getByRole('button', { name: 'Copy' }).click();
    await expect.poll(async () => (await spots(page)).length).toBe(3);
    await selection(page).getByRole('button', { name: 'Delete' }).click();
    await expect.poll(() => spots(page)).toEqual([[0, -2.5, 0], [-3, 6, 45]]);
    await expect(selection(page)).toBeHidden();

    // A whole drag is one step back.
    for (const expected of [3, 2, 2, 2, 1]) {
      // oxlint-disable-next-line no-await-in-loop -- one step after another
      await undo(page).click();
      // oxlint-disable-next-line no-await-in-loop
      await expect.poll(async () => (await spots(page)).length).toBe(expected);
    }
    await expect(undo(page)).toHaveAttribute('aria-disabled', 'true');
    await redo(page).click();
    await expect.poll(() => spots(page)).toEqual([[0, -2.5, 0], [5, 5, 0]]);
    await page.keyboard.press('Control+z');
    await expect.poll(() => spots(page)).toEqual([[0, -2.5, 0]]);
  });

  test('empty floor can be dragged and the wheel zooms', async ({ page }) => {
    await openMaker(page);
    const before = await locate(page, 0, -2.5);
    await page.mouse.move(...(await locate(page, -6, 6)));
    await page.mouse.down();
    await page.mouse.move(...(await locate(page, -2, 6)), { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => (await locate(page, 0, -2.5))[0]).toBeGreaterThan(before[0] + 20);
    const near = async () => (await locate(page, 5, 0))[0] - (await locate(page, -5, 0))[0];
    const width = await near();
    await page.mouse.wheel(0, -400);
    await expect.poll(near).toBeGreaterThan(width * 1.3);
    await page.getByRole('button', { name: 'Show all of it' }).click();
    await expect.poll(async () => Math.round((await locate(page, 0, -2.5))[0])).toBe(Math.round(before[0]));
    expect(await spots(page)).toEqual([[0, -2.5, 0]]);
  });
});

test.describe('by touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 760 } });
  test.skip(({ browserName }) => browserName === 'firefox', 'Firefox has no touch here');

  test('a tap places what has been chosen and selects what is there, and large buttons do the rest', async ({ page }) => {
    await openMaker(page);
    const tap = async (x: number, z: number) => page.touchscreen.tap(...(await locate(page, x, z)));
    await page.getByRole('button', { name: 'Car', exact: true }).tap();
    await tap(5, 5);
    await expect.poll(() => spots(page)).toEqual([[0, -2.5, 0], [5, 5, 0]]);
    await page.getByRole('button', { name: 'Stop placing' }).tap();
    await tap(-7, 7);
    await expect(selection(page)).toBeHidden();
    await tap(5, 5);
    await expect(selection(page)).toContainText('Car');

    for (const name of ['Turn', 'Copy', 'Delete']) {
      // oxlint-disable-next-line no-await-in-loop -- one after another
      const { width, height } = (await selection(page).getByRole('button', { name }).boundingBox())!;
      expect(Math.min(width, height), name).toBeGreaterThanOrEqual(44);
    }
    await selection(page).getByRole('button', { name: 'Turn' }).tap();
    await selection(page).getByRole('button', { name: 'Copy' }).tap();
    await expect.poll(async () => (await spots(page)).map(([, , turn]) => turn)).toEqual([0, 45, 45]);
    await selection(page).getByRole('button', { name: 'Delete' }).tap();
    await expect.poll(async () => (await spots(page)).length).toBe(2);
    await undo(page).tap();
    await expect.poll(async () => (await spots(page)).length).toBe(3);
  });

  test('one finger moves the view or what is selected, and two zoom', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium lets a test drag with fingers');
    await openMaker(page, draw({ objects: [{ kind: 'car', x: 5, z: 5, turn: 0 }], targets: ['car'] }));
    const client = await page.context().newCDPSession(page);
    const fingers = async (type: 'touchStart' | 'touchMove' | 'touchEnd', points: readonly (readonly [number, number])[]) => {
      await client.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    };
    const drag = async (from: readonly [number, number], to: readonly [number, number]) => {
      await fingers('touchStart', [from]);
      for (const share of [0.25, 0.5, 0.75, 1]) {
        // oxlint-disable-next-line no-await-in-loop -- a finger goes one way after another
        await fingers('touchMove', [[from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share]]);
      }
      await fingers('touchEnd', []);
    };

    // What isn't selected stays, and the view moves.
    const [x, y] = await locate(page, 5, 5);
    await drag([x, y], [x - 60, y]);
    await expect.poll(async () => (await locate(page, 5, 5))[0]).toBeLessThan(x - 40);
    expect(await spots(page)).toEqual([[5, 5, 0]]);
    await page.getByRole('button', { name: 'Show all of it' }).tap();
    await expect.poll(async () => Math.round((await locate(page, 5, 5))[0])).toBe(Math.round(x));

    await page.touchscreen.tap(x, y);
    await expect(selection(page)).toBeVisible();
    await drag(await locate(page, 5, 5), await locate(page, -4, 5));
    await expect.poll(async () => (await spots(page))[0]![0]).toBeLessThan(-3);

    const width = async () => (await locate(page, 5, 0))[0] - (await locate(page, -5, 0))[0];
    const before = await width();
    const [[left, along], [right]] = [await locate(page, -2, -3), await locate(page, 2, -3)];
    await fingers('touchStart', [[left, along], [right, along]]);
    await fingers('touchMove', [[left - 30, along], [right + 30, along]]);
    await fingers('touchMove', [[left - 60, along], [right + 60, along]]);
    await fingers('touchEnd', []);
    await expect.poll(width).toBeGreaterThan(before * 1.5);
  });
});

test('a Level is made from nothing, has a problem fixed, and is cleared', async ({ page }) => {
  await keep(page, []);
  await page.goto('/?details#my-levels');
  await expect(page.getByRole('heading', { name: 'No Levels yet' })).toBeVisible();
  await page.getByRole('button', { name: 'Make a Level' }).click();
  const worlds = page.getByRole('combobox', { name: 'World' });
  // Only those in which a Level has been cleared.
  await expect(worlds.getByRole('option')).toHaveText(['City', 'Beach']);
  await worlds.selectOption('Beach');
  await page.getByRole('radio', { name: /An empty floor/ }).check({ force: true });
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByTestId('floor')).toBeVisible({ timeout: 60_000 });

  // It can't be played yet, and is kept all the same.
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByText('The floor is empty. Add some things for the hole to swallow.')).toBeVisible();
  await page.getByRole('button', { name: /^Show me: The floor is empty/ }).click();
  await page.getByRole('button', { name: 'Crab', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  // Away from the middle, where the wall is going to be.
  for (let step = 0; step < 6; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one step after another
    await page.getByRole('button', { name: 'Move right' }).click();
  }
  await part(page, 'Check').click();
  await page.getByRole('button', { name: /^Show me: There is no Target/ }).click();
  await page.getByRole('checkbox', { name: 'Crab' }).check({ force: true });

  // A wall right where the hole starts, which the floor has no room for by itself.
  await part(page, 'Add').click();
  await page.getByRole('button', { name: 'Wall', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  await expect(selection(page)).toContainText('Wall');
  await page.getByRole('button', { name: 'Longer' }).click();
  await expect(selection(page)).toContainText('5 m long');
  await page.getByRole('button', { name: 'Shorter' }).click();
  await expect(selection(page)).toContainText('4 m long');
  for (let tries = 0; tries < 20; tries += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one step after another
    const { z } = (await readOnly(page)).walls[0]!;
    if (z === 0) break;
    // oxlint-disable-next-line no-await-in-loop
    await page.getByRole('button', { name: z > 0 ? 'Move up' : 'Move down' }).click();
  }
  await part(page, 'Check').click();
  await expect(page.getByText('A wall is where the hole starts, in the middle. Move it away.')).toBeVisible();
  await page.getByRole('button', { name: 'Deselect' }).click();
  await page.getByRole('button', { name: /^Show me: A wall/ }).click();
  await expect(selection(page)).toContainText('Wall');
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Nothing to fix. The Level is ready to play.').first()).toBeVisible();

  await part(page, 'Level').click();
  await page.getByRole('slider', { name: 'Time limit' }).fill('120');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('timer')).toHaveText('120', { timeout: 60_000 });
  await swallowAhead(page, 'ArrowRight');
  await page.getByRole('button', { name: 'Back to the Level maker' }).click();

  // Back at the same place, with time to spare.
  await expect(page.getByRole('slider', { name: 'Time limit' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('of 120 seconds left');
  await page.getByRole('button', { name: /^Change to \d+ seconds/ }).click();
  await expect.poll(async () => (await readOnly(page)).timeLimit).toBeLessThan(60);
  await undo(page).click();
  await expect.poll(async () => (await readOnly(page)).timeLimit).toBe(120);
});

test('a time limit that seems unfair can be left as it is', async ({ page }) => {
  await openMaker(page);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await swallowAhead(page);
  await page.getByRole('button', { name: 'Back to the Level maker' }).click();
  await page.getByRole('button', { name: 'Leave it at 60' }).click();
  await expect(page.getByRole('alert')).toBeHidden();
  expect((await readKept(page))!.level.timeLimit).toBe(60);
  // Trying it here is no clear.
  expect((await readKept(page))!.best).toBeNull();
});

test('a reload in the middle of an edit loses nothing', async ({ page }) => {
  await openMaker(page);
  await page.getByRole('button', { name: 'Bench', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  await selection(page).getByRole('button', { name: 'Turn' }).click();
  const before = await spots(page);
  expect(before).toHaveLength(2);
  await page.reload();
  await expect(page.getByTestId('floor')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText('2 of 150 things')).toBeVisible();
  expect(await spots(page)).toEqual(before);
});

test('a full Level takes nothing more, and says so', async ({ page }) => {
  await openMaker(page, draw({ size: 'large', objects: Array.from({ length: 149 }, (_, index) => ({ kind: 'traffic cone', x: (index % 15) * 2.5 - 17.5, z: Math.floor(index / 15) * 3 - 14, turn: 0 })) }));
  await expect(page.getByText('149 of 150 things')).toBeVisible();
  await page.getByRole('button', { name: 'Bench', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  await expect(page.getByText('The Level is full. 150 things is the most.').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Place it for me' })).toBeDisabled();
  expect(await objects(page)).toHaveLength(150);
});

test('when the browser stores nothing, the Level stays open and can be saved as a file', async ({ page }) => {
  await openMaker(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Full', 'QuotaExceededError');
    };
  });
  await page.getByRole('button', { name: 'Bench', exact: true }).click();
  await page.getByRole('button', { name: 'Place it for me' }).click();
  await expect(page.getByRole('alert')).toContainText('This browser isn’t storing your Levels');
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save as file' }).click();
  const chunks: Buffer[] = [];
  for await (const chunk of await (await waiting).createReadStream()) chunks.push(chunk as Buffer);
  const file = JSON.parse(Buffer.concat(chunks).toString()) as { playerLevel: { objects: { kind: string }[] } };
  expect(file.playerLevel.objects.map(({ kind }) => kind)).toEqual(['traffic cone', 'bench']);
  await expect(page.getByText('2 of 150 things')).toBeVisible();
});

test('a whole Level is made with only the keyboard', async ({ page, browserName, isMobile }) => {
  test.skip(isMobile, 'The same browser runs as a desktop one');
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  const focus = async (name: string | RegExp, role: 'button' | 'checkbox' | 'application' | 'slider' = 'button', back = false) => {
    const wanted = page.getByRole(role, { name, exact: typeof name === 'string' }).first();
    for (let press = 0; press < 90; press += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key after another
      if (await wanted.evaluate((element) => element === document.activeElement)) return;
      // oxlint-disable-next-line no-await-in-loop
      await page.keyboard.press(back ? tab.replace('Tab', 'Shift+Tab') : tab);
    }
    throw new Error(`The Tab key never got to ${String(name)}`);
  };
  const said = (words: string) => expect(page.getByRole('status').filter({ hasText: words }).first()).toBeAttached();

  await keep(page, []);
  await page.goto('/?details#my-levels');
  await focus('Make a Level');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  // The starter is chosen first, and the arrow keys go on to the empty floor.
  await page.getByRole('radio', { name: /starter/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /empty floor/ })).toBeChecked();
  await focus('Start');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('floor')).toBeVisible({ timeout: 60_000 });

  await focus('Traffic cone');
  await page.keyboard.press('Enter');
  await said('Traffic cone: tap the floor to place it.');
  await focus('The Level, from above', 'application', true);
  // Four steps to the right with Shift, and six up.
  await page.keyboard.press('Shift+ArrowRight');
  for (let step = 0; step < 5; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one key after another
    await page.keyboard.press('ArrowUp');
  }
  await said('Marker 2 m right, 2.5 m up');
  await page.keyboard.press('Enter');
  await said('Traffic cone added, 2 m right, 2.5 m up');
  await page.keyboard.press('Shift+ArrowLeft');
  await said('Traffic cone moved, 2.5 m up');
  await page.keyboard.press('r');
  await said('Traffic cone turned');
  await page.keyboard.press('Control+d');
  await said('Traffic cone added');
  await expect.poll(async () => (await readOnly(page)).objects.length).toBe(2);
  await page.keyboard.press('Delete');
  await said('Traffic cone deleted');
  await page.keyboard.press('Control+z');
  await said('Undone. Traffic cone added');
  await page.keyboard.press('Control+Shift+z');
  await said('Done again. Traffic cone deleted');
  expect((await readOnly(page)).objects).toEqual([{ kind: 'traffic cone', x: 0, z: -2.5, turn: 45 }]);
  await page.keyboard.press('Escape');

  await focus('List');
  await page.keyboard.press('Enter');
  await focus(/^Traffic cone, 2.5 m up/);
  await page.keyboard.press('Enter');
  await said('Traffic cone, 2.5 m up: selected');
  await focus('Move up', 'button', true);
  await page.keyboard.press('Enter');
  await said('Traffic cone moved, 3 m up');
  await focus('Move down');
  await page.keyboard.press('Enter');

  await focus('Level');
  await page.keyboard.press('Enter');
  await focus('Traffic cone', 'checkbox');
  await page.keyboard.press('Space');
  await said('Traffic cone is a Target');
  await said('Nothing to fix. The Level is ready to play.');
  await focus('Play', 'button', true);
  await page.keyboard.press('Enter');
  await swallowAhead(page);
  await focus('Back to the Level maker');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('floor')).toBeVisible();
});
