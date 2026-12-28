import { expect, test, type Page } from '@playwright/test';
import { crates, dragMouse, openLevel, readDetails, waitUntilDrawn } from './level.ts';

/** Counts what each WebGL context keeps in graphics memory. */
async function watchGraphicsMemory(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const contexts: { gl: WebGL2RenderingContext; kept: Record<string, number> }[] = [];
    Object.assign(window, { contexts });
    const original = HTMLCanvasElement.prototype.getContext as (...options: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function getContext(this: HTMLCanvasElement, ...options: unknown[]) {
      const gl = original.apply(this, options) as WebGL2RenderingContext | null;
      if (options[0] !== 'webgl2' || !gl || contexts.some((each) => each.gl === gl)) return gl;
      const kept: Record<string, number> = {};
      for (const kind of ['Buffer', 'Texture', 'Program', 'Framebuffer', 'Renderbuffer', 'VertexArray']) {
        kept[kind] = 0;
        const methods = gl as unknown as Record<string, (...values: unknown[]) => unknown>;
        const create = methods[`create${kind}`]!.bind(gl);
        const remove = methods[`delete${kind}`]!.bind(gl);
        methods[`create${kind}`] = () => {
          kept[kind]! += 1;
          return create();
        };
        methods[`delete${kind}`] = (item) => {
          if (item) kept[kind]! -= 1;
          return remove(item);
        };
      }
      contexts.push({ gl, kept });
      return gl;
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
}

/** What is still kept by contexts that the browser hasn't released, which would free all of theirs at once. */
function readGraphicsMemory(page: Page) {
  return page.evaluate(() => {
    const { contexts } = window as unknown as { contexts: { gl: WebGL2RenderingContext; kept: Record<string, number> }[] };
    return { opened: contexts.length, kept: contexts.filter(({ gl }) => !gl.isContextLost()).map(({ kept }) => ({ ...kept })) };
  });
}

test('a Level draws without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await openLevel(page, crates([[0, -4], [3, -4], [-3, -4], [2, 3]]));

  await expect(page.getByTestId('scene')).toHaveAttribute('data-avatar', 'drawn', { timeout: 30_000 });
  // Four crates are drawn together: the same few calls as one crate would need. The Avatar takes a few of its own.
  await expect(async () => expect((await readDetails(page)).drawCalls).toBeLessThan(24)).toPass();
  // A blank canvas would compress to almost nothing.
  expect((await page.getByTestId('scene').screenshot()).length).toBeGreaterThan(15_000);
  expect(errors).toEqual([]);
});

test('leaving a Level frees its graphics memory, ten times over', async ({ page }) => {
  test.setTimeout(600_000);
  await watchGraphicsMemory(page);
  await page.goto('/?details&unlocked');

  for (let visit = 1; visit <= 10; visit += 1) {
    /* oxlint-disable no-await-in-loop */
    await page.getByRole('link', { name: 'First steps' }).click();
    await waitUntilDrawn(page);
    // The Map draws the Avatar, and frees that memory when the Level opens.
    await expect.poll(async () => (await readGraphicsMemory(page)).kept).toHaveLength(1);
    const { opened, kept } = await readGraphicsMemory(page);
    expect(opened).toBeGreaterThanOrEqual(visit);
    expect(kept[0]!['Texture']).toBeGreaterThan(0);

    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('link', { name: 'Leave Level' }).click();
    await page.getByRole('link', { name: 'Album' }).click();
    // Nothing is drawn there.
    await expect.poll(async () => (await readGraphicsMemory(page)).kept).toEqual([]);
    await page.getByRole('link', { name: 'Map' }).click();
    /* oxlint-enable no-await-in-loop */
  }
});

test('starting again keeps using the same graphics memory', async ({ page }) => {
  test.slow();
  await watchGraphicsMemory(page);
  await openLevel(page, crates([[0, -4], [10, 10]]));
  await expect(page.getByTestId('scene')).toHaveAttribute('data-avatar', 'drawn', { timeout: 60_000 });
  await dragMouse(page, 30, 0);
  await expect(page.getByText('Swallow these')).toBeHidden();
  const before = await readGraphicsMemory(page);

  for (let time = 0; time < 4; time += 1) {
    // oxlint-disable-next-line no-await-in-loop
    await page.getByRole('button', { name: 'Pause' }).click();
    // oxlint-disable-next-line no-await-in-loop
    await page.getByRole('button', { name: 'Start again' }).click();
  }

  await expect(page.getByText('Swallow these')).toBeVisible();
  expect(await readGraphicsMemory(page)).toEqual(before);
});
