import type { Browser } from '@playwright/test';

export const DESKTOP = { width: 1440, height: 900 };
export const PHONE = { width: 390, height: 844 };
export const SIDES = { Front: 0, Right: 270, Back: 180, Left: 90 };

export const base = process.env['BASE_URL'] ?? 'http://localhost:5280';

export interface Picture {
  readonly label: string;
  readonly data: string;
}

/** Photographs one of the viewers, which take what to show from their address. */
export async function photograph(browser: Browser, label: string, view: Record<string, string | number>, size = { width: 700, height: 700 }): Promise<Picture> {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 2 });
  const query = new URLSearchParams(Object.entries(view).map(([name, value]) => [name, String(value)]));
  await page.goto(`${base}/?${query}`);
  await page.locator('[data-ready=true]').waitFor({ timeout: 300_000 });
  await page.addStyleTag({ content: '.models-panel { display: none }' });
  // A few more frames, so that the picture isn't taken before the model is first drawn, however slow the computer is.
  await page.evaluate(async () => {
    // oxlint-disable-next-line no-await-in-loop -- each frame follows the one before
    for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
  });
  await page.waitForTimeout(500);
  const data = (await page.screenshot({ type: 'jpeg', quality: 92, timeout: 300_000 })).toString('base64');
  await page.close();
  return { label, data };
}

/** Lays pictures out in rows with their labels, and saves them as one. */
export async function saveSheet(browser: Browser, path: string, rows: readonly (readonly Picture[])[], height: number): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1600, height: 100 } });
  const figure = ({ label, data }: Picture) => `<figure><img src="data:image/jpeg;base64,${data}"><figcaption>${label}</figcaption></figure>`;
  await page.setContent(`<style>
    body { display: grid; gap: 12px; width: fit-content; margin: 0; padding: 12px; font: 600 18px system-ui, sans-serif; color: #17131f; background: #fff }
    div { display: flex; gap: 12px } figure { margin: 0 } img { display: block; height: ${height}px; border-radius: 12px } figcaption { padding: 6px 4px 0 }
  </style>${rows.map((row) => `<div>${row.map(figure).join('')}</div>`).join('')}`);
  await page.locator('body').screenshot({ path, type: 'jpeg', quality: 84 });
  await page.close();
  console.log(path);
}
