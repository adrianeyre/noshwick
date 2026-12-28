import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { STATES } from './states.ts';
import { test } from './drawn-small.ts';

/** The narrowest phone that the game is for, upright and on its side. */
const PHONE = { width: 360, height: 740 };
const SIDEWAYS = { width: 740, height: 360 };
/** CSS pixels. */
const SMALLEST_TEXT = 14;

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.addInitScript(() => localStorage.setItem('noshwick.quality', 'low'));
});

/** Everything that can't be read or reached at the size that the page has now. */
function findLost(page: Page, smallest: number): Promise<string[]> {
  return page.evaluate((least) => {
    const problems: string[] = [];
    // The pictures of the game are left out below, as the 3D ones are: the words beside them say the same, and pictures.spec.ts checks that they are only pictures.
    const root = document.querySelector('dialog[open]:last-of-type') ?? document.body;
    const sideways = [document.documentElement, ...document.querySelectorAll('dialog[open]')];
    for (const each of sideways) if (each.scrollWidth > each.clientWidth) problems.push(`${each.tagName} scrolls sideways by ${each.scrollWidth - each.clientWidth}`);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const words = node.textContent!.trim();
      const parent = node.parentElement!;
      if (words === '' || parent.closest('.visually-hidden, .details, option, script, style, .stage-picture, .download-stage') || parent.getClientRects().length === 0 || !parent.checkVisibility()) continue;
      const size = Number.parseFloat(getComputedStyle(parent).fontSize);
      if (size < least) problems.push(`"${words}" is ${size}px`);
      const range = document.createRange();
      range.selectNodeContents(node);
      const { left, right } = range.getBoundingClientRect();
      if (left < -1 || right > window.innerWidth + 1) problems.push(`"${words}" leaves the screen, from ${Math.round(left)} to ${Math.round(right)}`);
      for (let box: HTMLElement | null = parent; box; box = box.parentElement) {
        const { overflowX, overflowY } = getComputedStyle(box);
        const edge = box.getBoundingClientRect();
        if (overflowX !== 'visible' && overflowX !== 'auto' && box !== document.documentElement && box !== document.body && (left < edge.left - 1 || right > edge.right + 1)) problems.push(`"${words}" is cut off at the side`);
        if (overflowY === 'hidden' && box.scrollHeight > box.clientHeight + 1) problems.push(`"${words}" is cut off below`);
      }
    }
    // What stays in place while the page scrolls can't be reached beyond the edge.
    for (const fixed of document.querySelectorAll('.hud, .intro > div, dialog[open]')) {
      const { top, bottom } = fixed.getBoundingClientRect();
      if (top < -1 || bottom > window.innerHeight + 1) problems.push(`${fixed.className || fixed.tagName} is from ${Math.round(top)} to ${Math.round(bottom)}, of ${window.innerHeight}`);
    }
    // Drags pass through these, so they can't be scrolled to either.
    for (const each of document.querySelectorAll('.hud li, .hud dl, .hud .combo, .hud .notices > *')) {
      const { left, top, right, bottom, width } = each.getBoundingClientRect();
      if (width > 0 && (left < -1 || top < -1 || right > window.innerWidth + 1 || bottom > window.innerHeight + 1)) problems.push(`"${each.textContent}" is outside the screen, from ${Math.round(left)}, ${Math.round(top)} to ${Math.round(right)}, ${Math.round(bottom)}`);
    }
    // The hole is in the middle, a little above it when the phone is upright. Only the start of a Level may cover it.
    const hole = /on screen from (-?\d+), (-?\d+) to (-?\d+), (-?\d+)/.exec(document.querySelector('.details')?.textContent ?? '')?.slice(1).map(Number);
    if (hole && !document.querySelector('.intro, dialog[open]')) {
      const [x, y] = [(hole[0]! + hole[2]!) / 2, (hole[1]! + hole[3]!) / 2];
      for (const each of document.querySelectorAll('.hud > *, .hud li, .hud dl, .hud .combo, .hud .notices > *')) {
        const box = each.getBoundingClientRect();
        if (box.left < x && x < box.right && box.top < y && y < box.bottom) problems.push(`"${each.textContent}" covers the hole`);
      }
    }
    const [hud, intro] = [document.querySelector('.hud'), document.querySelector('.intro > div')].map((each) => each?.getBoundingClientRect());
    if (hud && intro && hud.bottom > intro.top && hud.left < intro.right && intro.left < hud.right) problems.push('the start of the Level lies over the information at the top');
    return [...new Set(problems)];
  }, smallest);
}

/** The screens that players see most, each with a layout of its own. */
const CHECKED = new Set(['the map screen', 'the avatar screen', 'the shop screen', 'the settings screen', 'the screen of 100 Courses', 'a paused Level', 'a cleared Level', 'a failed Level']);
const WITH_KEYS = new Set(['the map screen', 'the settings screen', 'a paused Level']);

for (const { name, open } of STATES.filter((state) => CHECKED.has(state.name))) {
  test(`${name} passes the automated checks, and can be read on a phone and enlarged to 200%`, async ({ page }) => {
    await open(page);
    // The 3D pictures have a text alternative, and nothing in them that the checks could read.
    const { violations } = await new AxeBuilder({ page }).exclude('canvas').analyze();
    expect(violations.map(({ id, help, nodes }) => ({ id, help, where: nodes.map(({ html }) => html.slice(0, 160)) }))).toEqual([]);

    /* oxlint-disable no-await-in-loop -- one page can have only one size at a time */
    for (const size of [PHONE, SIDEWAYS]) {
      await page.setViewportSize(size);
      // Again until the game has drawn at the new size, because only then do the details say where the hole is.
      await page.waitForTimeout(300);
      await expect.poll(() => findLost(page, SMALLEST_TEXT), `${size.width} pixels wide`).toEqual([]);
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
      await expect.poll(() => findLost(page, SMALLEST_TEXT * 2), `${size.width} pixels wide at 200%`).toEqual([]);
      await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    }
    /* oxlint-enable no-await-in-loop */
  });
}

/** Whether an element shows that it has the focus, and can be seen where it is. */
function describeFocus(page: Page): Promise<{ readonly name: string; readonly problem: string | null; readonly index: number }> {
  return page.evaluate(() => {
    const focused = document.activeElement as HTMLElement;
    const root = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
    const all = [...root.querySelectorAll('a[href], button:not(:disabled), select:not(:disabled), input:not(:disabled), summary, [tabindex="0"]')];
    const name = `${focused.tagName} ${focused.getAttribute('aria-label') ?? focused.textContent.slice(0, 40)}`;
    const index = all.indexOf(focused);
    if (index < 0) return { name, problem: null, index };
    // A choice shows the focus on its label, and hides the real button.
    const shown = focused.closest<HTMLElement>('.choice') ?? focused;
    const { outlineStyle, outlineWidth } = getComputedStyle(shown);
    if (outlineStyle === 'none' || Number.parseFloat(outlineWidth) < 2) return { name, problem: 'shows no focus', index };
    const { left, top, width, height } = shown.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];
    const above = document.elementFromPoint(x, y);
    const isClear = above !== null && (shown.contains(above) || above.contains(shown) || above.closest('label')?.contains(shown) === true);
    return { name, problem: isClear ? null : `is hidden at ${Math.round(x)}, ${Math.round(y)} by ${above?.className ?? 'the edge of the screen'}`, index };
  });
}

for (const { name, open } of STATES.filter((state) => WITH_KEYS.has(state.name))) {
  test(`${name} can be used with only the keyboard`, async ({ page, browserName, isMobile }) => {
    test.skip(isMobile, 'The same browser runs as a desktop one');
    await open(page);
    const count = await page.evaluate(() => {
      const root = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
      const radios = new Set([...root.querySelectorAll<HTMLInputElement>('input[type=radio]')].map((each) => each.name));
      const others = [...root.querySelectorAll('a[href], button:not(:disabled), select:not(:disabled), input:not(:disabled, [type=radio]), summary, [tabindex="0"]')];
      // The button that skips what the Avatar does goes away by itself, perhaps before the Tab key gets there.
      return radios.size + others.filter((each) => each.getClientRects().length > 0 && !each.closest('.visually-hidden, .skip') && each.getAttribute('tabindex') !== '-1').length;
    });
    // Safari leaves out links unless this key is held, or a setting is changed.
    const next = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
    const reached = new Set<number>();
    const problems = new Set<string>();
    /* oxlint-disable no-await-in-loop -- each key press moves on from the last */
    for (let press = 0; press < count + 4; press += 1) {
      // First, because the focus isn't shown where a click has put it.
      await page.keyboard.press(next);
      let focus = await describeFocus(page);
      // WebKit moves the focus first and scrolls to it a little later.
      for (let wait = 0; focus.problem && wait < 20; wait += 1) {
        await page.waitForTimeout(100);
        focus = await describeFocus(page);
      }
      const { name: what, problem, index } = focus;
      if (index >= 0) reached.add(index);
      if (problem) problems.add(`${what} ${problem}`);
    }
    /* oxlint-enable no-await-in-loop */
    expect([...problems]).toEqual([]);
    expect(reached.size).toBeGreaterThanOrEqual(count);
  });
}
