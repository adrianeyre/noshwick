import { expect, type Page } from '@playwright/test';
import { markOf } from '../src/my-levels/entry.ts';
import { packLevel } from '../src/my-levels/link.ts';
import { SCREENS } from '../src/screens/address.ts';
import { clearCourse, clearCourses, COURSES } from './courses.ts';
import { crates, dragMouse, holdUntil, openLevel, packOf, swallowNearest, swapLevel, waitUntilDrawn } from './level.ts';
import { draw, ID, keep, openMaker, part, swallowAhead } from './maker.ts';
import { EMPTY, store } from './save.ts';

/** Something that the player can be looking at, and how to get there. */
export interface State {
  readonly name: string;
  readonly open: (page: Page) => Promise<void>;
  /** Whether a Level is being played, which has only the Pause button, and pauses by itself when the keyboard leaves the page. */
  readonly isPlaying?: boolean;
}

/** Progress with something to see on every screen. */
export const PLAYED = {
  ...EMPTY,
  levels: { ...clearCourse(1, 8), 'city/2': { stars: 1, score: 100 }, 'city/10': { stars: 3, score: 900 } },
  coins: 260,
  album: ['taxi', 'bench', 'cow'],
  achievements: ['first-bite', 'giant-appetite'],
  cosmetics: { owned: ['crumbs'], worn: { skin: null, trail: 'crumbs', rim: null } },
  days: ['2026-01-01'],
  endless: { city: { score: 1200, wave: 4 } },
};

const settled = (page: Page) => expect(page.locator('.message', { hasText: 'Loading…' })).toHaveCount(0);

async function openScreen(page: Page, id: string): Promise<void> {
  await store(page, PLAYED);
  await page.goto(`/#${id}`);
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await settled(page);
}

const FAR = [20, 20] as const;
/** Some open when the time is up, and without a graphics card the game runs far slower than the clock. */
const dialog = (page: Page, name: string) => expect(page.getByRole('dialog', { name })).toBeVisible({ timeout: 120_000 });

const pause = async (page: Page) => {
  await openLevel(page, crates([FAR]));
  await page.getByRole('button', { name: 'Pause' }).click();
  await dialog(page, 'Paused');
};

const openEndless = async (page: Page, timeLimit: number) => {
  await swapLevel(page, 'city/2', crates([FAR], { timeLimit }));
  await store(page, PLAYED);
  await page.goto('/#endless/city');
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('scene')).not.toHaveAttribute('data-models', 'loading');
};

/** The most that the interface of a Level shows at once, the other way round. A warning lasts for only some of the time. */
const openBusy = async (page: Page, isWarning: boolean) => {
  await page.addInitScript(() => localStorage.setItem('noshwick.settings', JSON.stringify({ leftHanded: true, relaxed: true, motion: 'reduced' })));
  const level = crates([FAR]);
  const { 'apple crate': crate } = level.objects;
  const targets = ['milk carton', 'bread loaf', 'school bag', 'checkout'];
  Object.assign(level, {
    targets,
    objects: { ...Object.fromEntries(targets.map((kind) => [kind, crate])), saucepan: crate },
    specialRules: [{ type: 'sorting' }],
    mechanics: isWarning ? [{ type: 'heat', kinds: ['saucepan'], first: 1, warning: 10, hot: 0.5, cool: 2, scale: 0.6, seconds: 1 }] : [],
    powerUps: ['radar', 'magnet'].map((type, index) => ({ type, x: 0, z: -1.5 - index, seconds: 60 })),
  });
  Object.assign(level.layout, { placements: [...targets.map((kind, index) => ({ kind, x: 20, z: 3 * index })), { kind: 'saucepan', x: 3, z: -2 }] });
  await openLevel(page, level);
  await holdUntil(page, 'ArrowUp', ({ z }) => z < -2.2);
  await expect(page.getByRole('list', { name: 'Working now' }).getByRole('listitem')).toHaveCount(2);
  if (isWarning) await expect(page.getByTestId('heating')).toBeVisible({ timeout: 60_000 });
};

/** Every screen, message and dialog outside play, and the interface during it. */
export const STATES: readonly State[] = [
  ...SCREENS.map((id): State => ({ name: `the ${id || 'map'} screen`, open: (page) => openScreen(page, id) })),
  {
    name: 'the Map at the first visit',
    open: async (page) => {
      await page.goto('/');
      await expect(page.getByRole('contentinfo')).toBeVisible();
    },
  },
  {
    name: 'the Map when it suggests installing the game',
    open: async (page) => {
      await openScreen(page, '');
      await page.evaluate(() => window.dispatchEvent(new Event('beforeinstallprompt')));
      await expect(page.getByRole('region', { name: 'Install Noshwick' })).toBeVisible();
    },
  },
  {
    name: 'the Map without a connection',
    open: async (page) => {
      await openScreen(page, '');
      // As a browser that is offline says it, without stopping what the test still has to load.
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'onLine', { value: false });
        window.dispatchEvent(new Event('offline'));
      });
      await expect(page.getByText('Not on this device, so it needs a connection.').first()).toBeVisible();
    },
  },
  { name: 'a locked Course', open: (page) => openScreen(page, 'course/5') },
  { name: 'a Finale Course', open: (page) => openScreen(page, 'course/10') },
  {
    name: 'the Map after every Level',
    open: async (page) => {
      await store(page, { ...PLAYED, levels: Object.assign({}, ...COURSES.map((number) => clearCourse(number))) });
      await page.goto('/#');
      await expect(page.getByRole('heading', { name: 'You have cleared every Level' })).toBeVisible();
    },
  },
  {
    name: 'the screen of 100 Courses',
    open: async (page) => {
      await store(page, { ...PLAYED, levels: clearCourses(11, 3) });
      await page.goto('/#courses');
      await expect(page.getByRole('link', { name: /^Finale Course 100,/ })).toBeAttached();
    },
  },
  ...['Version', 'Privacy Policy', 'Terms and Conditions', 'Cookie Policy', 'Accessibility'].map(
    (name): State => ({
      name: `what the footer says about: ${name}`,
      open: async (page) => {
        await openScreen(page, '');
        await page.getByRole('contentinfo').getByRole('button', { name }).click();
        await dialog(page, name === 'Version' ? 'Changelog' : name);
      },
    }),
  ),
  {
    name: 'the credits with every list and licence open',
    open: async (page) => {
      await openScreen(page, 'credits');
      await page.evaluate(() => document.querySelectorAll('details').forEach((each) => (each.open = true)));
      await expect(page.getByText(/three\.js authors/)).toBeVisible();
    },
  },
  {
    name: 'an object of the Album',
    open: async (page) => {
      await openScreen(page, 'album');
      await page.getByRole('button', { name: 'Bench' }).click();
      await dialog(page, 'Bench');
    },
  },
  {
    name: 'the question before buying',
    open: async (page) => {
      await openScreen(page, 'shop');
      await page.getByRole('button', { name: 'Halo' }).click();
      await page.getByRole('button', { name: 'Buy for 50 Coins' }).click();
      await dialog(page, 'Buy Halo?');
    },
  },
  {
    name: 'the question before buying an Outfit',
    open: async (page) => {
      await store(page, { ...PLAYED, coins: 500 });
      await page.goto('/#avatar');
      await page.getByRole('radio', { name: /^Astronaut/ }).press('Space');
      await page.getByRole('button', { name: /^Buy for/ }).click();
      await dialog(page, 'Buy Astronaut?');
    },
  },
  {
    name: 'the player’s own Levels',
    open: async (page) => {
      await keep(page, [{ name: 'A name as long as a private one can ever be'.slice(0, 40) }, { id: 'efgh5678', isUnfinished: true, level: draw({ targets: [] }) }]);
      await page.evaluate(() => localStorage.setItem('noshwick.my-level.damaged1', '{'));
      await page.goto('/#my-levels');
      await expect(page.locator('.my-level')).toHaveCount(2);
    },
  },
  {
    name: 'the start of a new Level',
    open: async (page) => {
      await openScreen(page, 'my-levels');
      await page.getByRole('button', { name: 'Make a Level' }).click();
      await dialog(page, 'Make a Level');
    },
  },
  {
    name: 'a private name',
    open: async (page) => {
      await keep(page, [{}]);
      await page.goto('/#my-levels');
      await page.getByRole('button', { name: 'Rename: Busy Street' }).click();
      await dialog(page, 'Rename this Level');
    },
  },
  {
    name: 'sharing a Level',
    open: async (page) => {
      await keep(page, [{ proven: markOf(draw()) }]);
      await page.goto('/#my-levels');
      await page.getByRole('button', { name: 'Share: Busy Street' }).click();
      await dialog(page, 'Share this Level');
      await expect(page.getByLabel('First word')).toBeVisible();
    },
  },
  {
    name: 'sharing a Level before it is cleared',
    open: async (page) => {
      await keep(page, [{}]);
      await page.goto('/#my-levels');
      await page.getByRole('button', { name: 'Share: Busy Street' }).click();
      await dialog(page, 'Share this Level');
    },
  },
  {
    name: 'a Level from a link',
    open: async (page) => {
      await page.goto(`/#shared/${packLevel(draw())}`);
      await expect(page.getByRole('heading', { name: 'A Level for you: Busy Street' })).toBeVisible({ timeout: 60_000 });
    },
  },
  {
    name: 'a link that is broken',
    open: async (page) => {
      await page.goto('/#shared/AQxx');
      await expect(page.getByRole('heading', { name: 'This Level can’t be opened' })).toBeVisible({ timeout: 60_000 });
    },
  },
  {
    name: 'the question before deleting a Level',
    open: async (page) => {
      await keep(page, [{}]);
      await page.goto('/#my-levels');
      await page.getByRole('button', { name: 'Delete: Busy Street' }).click();
      await dialog(page, 'Delete Busy Street?');
    },
  },
  {
    name: 'a Level of the player’s own that isn’t finished',
    open: async (page) => {
      await keep(page, [{ level: draw({ targets: [] }) }]);
      await page.goto(`/#my-levels/${ID}`);
      await expect(page.getByRole('heading', { name: 'This Level isn’t finished' })).toBeVisible({ timeout: 60_000 });
    },
  },
  {
    name: 'the Level maker with something to place',
    open: async (page) => {
      await openMaker(page);
      await page.getByRole('button', { name: 'Traffic cone', exact: true }).click();
    },
  },
  {
    name: 'the Level maker with a wall selected',
    open: async (page) => {
      await openMaker(page, draw({ walls: [{ x: 5, z: 5, length: 4, turn: 0 }] }));
      await part(page, 'List').click();
      await page.getByRole('button', { name: /^Wall/ }).click();
    },
  },
  {
    name: 'the settings of a Level in the Level maker',
    open: async (page) => {
      await openMaker(page);
      await part(page, 'Level').click();
    },
  },
  {
    name: 'the problems of a Level in the Level maker',
    open: async (page) => {
      await openMaker(page, draw({ targets: [], objects: [{ kind: 'bus', x: 12, z: 0, turn: 0 }], walls: [{ x: 0, z: 0, length: 4, turn: 0 }] }));
      await part(page, 'Check').click();
      await expect(page.getByRole('button', { name: /^Show me/ })).toHaveCount(3);
    },
  },
  {
    name: 'a fairer time limit in the Level maker',
    open: async (page) => {
      await openMaker(page);
      await page.getByRole('button', { name: 'Play', exact: true }).click();
      await swallowAhead(page);
      await page.getByRole('button', { name: 'Back to the Level maker' }).click();
      await expect(page.getByRole('alert')).toBeVisible();
    },
  },
  {
    name: 'the question before importing',
    open: async (page) => {
      await openScreen(page, 'settings');
      const saved = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export progress' }).click();
      const chosen = page.waitForEvent('filechooser');
      await page.getByRole('button', { name: 'Import progress' }).click();
      await (await chosen).setFiles(await (await saved).path());
      await dialog(page, 'Replace your progress?');
    },
  },
  {
    name: 'progress that can’t be read',
    open: async (page) => {
      await store(page, { version: 2, levels: 'lost' });
      await expect(page.getByRole('heading', { name: 'Your progress can’t be read' })).toBeVisible();
    },
  },
  {
    name: 'the question before starting again',
    open: async (page) => {
      await store(page, { version: 2, levels: 'lost' });
      await page.getByRole('button', { name: 'Start again' }).click();
      await dialog(page, 'Start again from the beginning?');
    },
  },
  {
    name: 'progress that can’t be kept',
    open: async (page) => {
      await page.addInitScript(() => Object.defineProperty(window, 'indexedDB', { value: undefined }));
      await page.goto('/#settings');
      await expect(page.getByRole('alert')).toContainText('isn’t letting the game save');
    },
  },
  {
    name: 'a file that can’t be imported',
    open: async (page) => {
      await openScreen(page, 'settings');
      const chosen = page.waitForEvent('filechooser');
      await page.getByRole('button', { name: 'Import progress' }).click();
      await (await chosen).setFiles({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
      await expect(page.getByText(/^This file can’t be used/)).toBeVisible();
    },
  },
  {
    name: 'something that went wrong',
    open: async (page) => {
      await page.route(/\/AlbumScreen-[^/]*\.js/, (route) => route.abort());
      await page.goto('/#album');
      await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
    },
  },
  {
    name: 'a locked Level',
    open: async (page) => {
      await page.goto('/#farmyard/2');
      await expect(page.getByRole('heading', { name: 'This Level is locked' })).toBeVisible();
    },
  },
  {
    name: 'a download that is going on',
    open: async (page) => {
      await page.route(/\.glb/, () => {});
      await page.goto('/#city/1');
      await expect(page.getByRole('progressbar')).toBeVisible();
    },
  },
  {
    name: 'a download that failed',
    open: async (page) => {
      await page.route(packOf('examples'), (route) => route.abort());
      await page.goto('/#examples/first-steps');
      await expect(page.getByRole('alert')).toContainText('could not be downloaded');
    },
  },
  {
    name: 'a Level before the first drag',
    isPlaying: true,
    open: async (page) => {
      // As many Targets as any Level has, and without the details that only tests see.
      const level = crates([FAR]);
      const { 'apple crate': crate } = level.objects;
      const targets = ['milk carton', 'bread loaf', 'school bag', 'checkout'];
      Object.assign(level, { targets, objects: Object.fromEntries(targets.map((kind) => [kind, crate])), specialRules: [{ type: 'sorting' }] });
      Object.assign(level.layout, { placements: targets.map((kind, index) => ({ kind, x: 20, z: 3 * index })) });
      await swapLevel(page, 'examples/first-steps', level);
      await page.goto('/#examples/first-steps');
      await expect(page.getByRole('timer')).toBeVisible();
      await expect(page.getByTestId('scene')).not.toHaveAttribute('data-models', 'loading');
    },
  },
  { name: 'Power-ups and Sorting with the left-handed layout and Relaxed Mode', isPlaying: true, open: (page) => openBusy(page, false) },
  { name: 'a warning with the left-handed layout and Relaxed Mode', isPlaying: true, open: (page) => openBusy(page, true) },
  {
    name: 'Endless in a locked World',
    open: async (page) => {
      await page.goto('/#endless/farmyard');
      await expect(page.getByRole('heading', { name: 'Endless in Farmyard is locked' })).toBeVisible();
    },
  },
  {
    name: 'Endless before the first drag',
    isPlaying: true,
    open: async (page) => {
      await openEndless(page, 90);
    },
  },
  {
    name: 'a run of Endless that is over',
    open: async (page) => {
      await openEndless(page, 2);
      await dragMouse(page, 20, 0);
      await dialog(page, 'Time’s up');
    },
  },
  { name: 'a paused Level', open: pause },
  {
    name: 'the settings of a paused Level',
    open: async (page) => {
      await pause(page);
      await page.getByRole('button', { name: 'Settings' }).click();
      await dialog(page, 'Settings');
    },
  },
  {
    name: 'a cleared Level',
    open: async (page) => {
      await openLevel(page, crates([[0, -2.5]]));
      await swallowNearest(page);
      await dialog(page, 'Level cleared');
    },
  },
  {
    name: 'a cleared Finale Course',
    open: async (page) => {
      const { 'city/10': _, ...levels } = clearCourse(10);
      await swapLevel(page, 'city/10', crates([[0, -2.5]]));
      await store(page, { ...PLAYED, levels: { ...clearCourse(9), ...levels } });
      await page.goto('/?details#city/10');
      await expect(page.getByRole('timer')).toBeVisible({ timeout: 60_000 });
      await waitUntilDrawn(page);
      await swallowNearest(page);
      await dialog(page, 'Level cleared');
      await expect(page.getByRole('region', { name: 'Finale Course 10 cleared' })).toBeVisible();
    },
  },
  {
    name: 'a failed Level',
    open: async (page) => {
      await openLevel(page, crates([FAR], { timeLimit: 1 }));
      await dragMouse(page, 20, 0);
      await dialog(page, 'Time’s up');
    },
  },
];
