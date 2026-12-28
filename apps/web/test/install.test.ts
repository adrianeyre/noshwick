import { describe, expect, test, vi } from 'vitest';
import { findWay, Install, type InstallDevice, SUGGEST_AFTER } from '../src/install/install.ts';

const AGENTS = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
  chrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
  firefox: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0',
};
const device = (userAgent: string, touchPoints = 0, isInstalled = false): InstallDevice => ({ userAgent, touchPoints, isInstalled });

function open(contents: Record<string, string> = {}, on = device(AGENTS.chrome)) {
  const kept = new Map(Object.entries(contents));
  const memory = { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value), removeItem: () => {} };
  const browser = new EventTarget();
  const install = new Install(() => on, () => memory);
  install.listen(browser);
  const offer = () => {
    const prompt = vi.fn(async () => {});
    browser.dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt }));
    return prompt;
  };
  return { install, browser, offer, kept };
}

test.each([
  ['the Share menu on an iPhone', device(AGENTS.iphone, 5), 'share'],
  ['the Share menu on an iPad, which says that it is a Mac', device(AGENTS.mac, 5), 'share'],
  ['the Dock in Safari on a Mac', device(AGENTS.mac), 'dock'],
  ['not known in Chrome until it makes its offer', device(AGENTS.chrome), 'unknown'],
  ['not known in Firefox', device(AGENTS.firefox), 'unknown'],
  ['no longer needed once installed', device(AGENTS.iphone, 5, true), 'installed'],
])('the way to install is %s', (_, on, way) => {
  expect(findWay(on)).toBe(way);
});

describe('the suggestion', () => {
  test('waits for some progress and a way to install, and then stays for the visit', () => {
    const { install, offer } = open();
    expect(install.suggests(SUGGEST_AFTER)).toBe(false);
    offer();
    expect(install.getWay()).toBe('button');
    expect(install.suggests(SUGGEST_AFTER - 1)).toBe(false);
    expect(install.suggests(SUGGEST_AFTER)).toBe(true);
    expect(install.suggests(SUGGEST_AFTER)).toBe(true);
  });

  test('goes when it is dismissed, and never comes back', () => {
    const { install, offer, kept } = open();
    offer();
    install.suggests(SUGGEST_AFTER);
    install.dismiss();
    expect(install.suggests(SUGGEST_AFTER)).toBe(false);
    const later = open(Object.fromEntries(kept));
    later.offer();
    expect(later.install.suggests(30)).toBe(false);
  });

  test('does not come where it could not be remembered', () => {
    const install = new Install(() => device(AGENTS.iphone, 5), () => {
      throw new Error('blocked');
    });
    expect(install.suggests(SUGGEST_AFTER)).toBe(false);
  });

  test('opens the browser’s own question, and ends once the game is installed', async () => {
    const { install, browser, offer } = open();
    const prompt = offer();
    install.suggests(SUGGEST_AFTER);
    await install.ask();
    expect(prompt).toHaveBeenCalledOnce();
    expect(install.suggests(SUGGEST_AFTER)).toBe(false);
    browser.dispatchEvent(new Event('appinstalled'));
    expect(install.getWay()).toBe('installed');
  });
});
