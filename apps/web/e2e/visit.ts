import { test as base } from '@playwright/test';
import { drawSmall, SHARE } from './drawn-small.ts';

/** Visits as an ordinary window does. Playwright's are private, and a private one in WebKit forgets files when it is reloaded. */
export const test = base.extend({
  context: async ({ playwright, browserName, launchOptions, baseURL, viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, serviceWorkers }, provide) => {
    const context = await playwright[browserName].launchPersistentContext('', {
      ...launchOptions,
      ...(baseURL && { baseURL }),
      ...(userAgent && { userAgent }),
      ...(deviceScaleFactor && { deviceScaleFactor }),
      // Firefox doesn't know this one.
      ...(isMobile && { isMobile }),
      viewport,
      hasTouch,
      ...(serviceWorkers && { serviceWorkers }),
    });
    await context.addInitScript(drawSmall, SHARE);
    await provide(context);
    await context.close();
  },
});
