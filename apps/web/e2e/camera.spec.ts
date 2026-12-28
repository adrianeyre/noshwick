import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { crates, dragMouse, openLevel, readDetails } from './level.ts';

const PORTRAIT = { width: 390, height: 844 };
const LANDSCAPE = { width: 844, height: 390 };
/** The first crate is enough for every Tier. */
const GROWING = crates([[0, -3], [20, 20]], {
  tierMass: [0.25, 0.25, 0.25, 0.25, 0.25],
  towers: [[-5, -9], [6, -8], [0, 4.5], [-12, 3], [12, 5]],
});

/** Checks that the opening is on the screen with room around it, and that nothing covers it. */
async function expectHoleClear(page: Page): Promise<void> {
  // The camera takes a moment to settle.
  await expect(async () => {
    const { screen } = await readDetails(page);
    const { width, height } = page.viewportSize()!;
    const across = screen.right - screen.left;
    expect(screen.left).toBeGreaterThan(across / 2);
    expect(width - screen.right).toBeGreaterThan(across / 2);
    expect(height - screen.bottom).toBeGreaterThan(across / 2);
    const covering = await page.evaluate(({ left, top, right, bottom }) => {
      const panels = document.querySelectorAll('.hud > *, .lower > *, .intro > div');
      return [...panels].flatMap((panel) => {
        const box = panel.getBoundingClientRect();
        const apart = box.right <= left || box.left >= right || box.bottom <= top || box.top >= bottom;
        return apart ? [] : [panel.className];
      });
    }, screen);
    expect(covering).toEqual([]);
  }).toPass();
}

async function attachScreenshot(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  const path = testInfo.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await testInfo.attach(name, { path, contentType: 'image/png' });
}

test('the hole and its surroundings are clear at the first and last Tier, in both orientations', async ({ page }, testInfo) => {
  await page.setViewportSize(PORTRAIT);
  await openLevel(page, GROWING);
  await expectHoleClear(page);
  await attachScreenshot(page, testInfo, 'first-tier-portrait');
  await page.setViewportSize(LANDSCAPE);
  await expectHoleClear(page);
  await attachScreenshot(page, testInfo, 'first-tier-landscape');

  await dragMouse(page, 0, -75);
  await expect(page.getByText('Tier 6 of 6')).toBeVisible();
  await expect(async () => expect((await readDetails(page)).width).toBeGreaterThan(8.9)).toPass();
  await expectHoleClear(page);
  await attachScreenshot(page, testInfo, 'last-tier-landscape');
  // Rotating the phone in the middle of a Level.
  await page.setViewportSize(PORTRAIT);
  await expectHoleClear(page);
  await attachScreenshot(page, testInfo, 'last-tier-portrait');
});

test('the player cannot turn or zoom the camera', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has no mouse wheel or right button');
  await openLevel(page, GROWING);
  // The draw calls change by themselves when the Avatar arrives.
  const look = async () => ({ ...(await readDetails(page)), drawCalls: 0 });
  const before = await look();

  await page.mouse.move(300, 400);
  await page.mouse.wheel(0, -500);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(400, 300, { steps: 4 });
  await page.mouse.up({ button: 'right' });
  await page.waitForTimeout(600);

  expect(await look()).toEqual(before);
});
